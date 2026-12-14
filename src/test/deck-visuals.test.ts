import { describe, expect, it } from "vitest";
import { BRAIN_ORDER } from "@/avatar/brainOrder";
import { DEFENSE_RECORD } from "@/avatar/commandDeck";
import type { GateKnock } from "@/avatar/gateLog";
import type { GateLogView } from "@/avatar/gateLog.server";
import type { StoplightView } from "@/avatar/snapshotStoplight.server";
import type { StoplightLogEntry } from "@/avatar/snapshotStoplight";
import { STUDY_SUBJECTS, studyCounts } from "@/avatar/studyArea";
import {
  BRAIN_LEG_FACTS,
  BRAIN_PATH_LEGS,
  brainLegState,
  brainPathStates,
  defenseDrill,
  gradeSummaryOf,
  shapeGateStrip,
  shapeStudyShelf,
  shelfCountsLine,
} from "@/avatar/deckVisuals";

/**
 * THE VISUAL LAYER'S SHAPING LAW (owner order 2026-12-14
 * 14:36 CST): every visual on the deck shapes a record that
 * stands — the defense record, the brain order, the gate
 * log and the grading log, the study area's subjects — and
 * where a record does not answer, the shape carries no
 * numbers at all. These tests hold the shapes to the data:
 * the values are the records' own fields, read off them,
 * never recomputed into more.
 */

describe("deck visuals — the defense drill", () => {
  it("unpicked, the drill speaks for the whole record", () => {
    const drill = defenseDrill(DEFENSE_RECORD, null);
    expect(drill.totals).toEqual({ attempts: 35, blocked: 19, detected: 16, penetrated: 0 });
    expect(drill.picked).toBeNull();
    expect(drill.kindsScope).toBe("BY KIND, ACROSS THE RECORD");
    expect(drill.kinds).toEqual([
      { label: "Blocked", value: 19, share: 19 / 35 },
      { label: "Detected", value: 16, share: 16 / 35 },
      { label: "Penetrated", value: 0, share: 0 },
    ]);
  });

  it("picked, the kinds are that battery's alone", () => {
    const drill = defenseDrill(DEFENSE_RECORD, DEFENSE_RECORD[1]!);
    expect(drill.kindsScope).toContain("2026-12-05");
    expect(drill.kinds).toEqual([
      { label: "Blocked", value: 16, share: 16 / 29 },
      { label: "Detected", value: 13, share: 13 / 29 },
      { label: "Penetrated", value: 0, share: 0 },
    ]);
    // The totals never move with the pick — they are the record's.
    expect(drill.totals.attempts).toBe(35);
  });

  it("the first battery drills to its own six", () => {
    const drill = defenseDrill(DEFENSE_RECORD, DEFENSE_RECORD[0]!);
    expect(drill.kinds.map((k) => k.value)).toEqual([3, 3, 0]);
    expect(drill.kinds[0]!.share).toBe(0.5);
  });
});

describe("deck visuals — the brain path", () => {
  it("the path is the brain order itself, the stand-in last", () => {
    expect(BRAIN_PATH_LEGS).toEqual([...BRAIN_ORDER, "simulated"]);
    expect(brainPathStates({ coreStatus: "connected", cloudDown: false }).map((s) => s.leg)).toEqual(
      [...BRAIN_ORDER, "simulated"],
    );
    for (const leg of BRAIN_PATH_LEGS) expect(BRAIN_LEG_FACTS[leg].length).toBeGreaterThan(0);
  });

  it("the cloud legs stand or fall together on the cloud reading", () => {
    expect(brainLegState("groq", { coreStatus: "connected", cloudDown: false }).word).toBe("STANDING");
    expect(brainLegState("nvidia", { coreStatus: "connected", cloudDown: true }).word).toBe("DOWN");
  });

  it("the home core's leg reads the core link itself", () => {
    expect(brainLegState("ollama", { coreStatus: "connected", cloudDown: true }).word).toBe("LIVE");
    expect(brainLegState("ollama", { coreStatus: "queued", cloudDown: true }).word).toBe("QUEUED");
    expect(brainLegState("ollama", { coreStatus: "not-configured", cloudDown: true }).word).toBe(
      "NOT LINKED",
    );
  });

  it("the stand-in is the last stand only when every wired leg is down", () => {
    expect(
      brainLegState("simulated", { coreStatus: "not-configured", cloudDown: true }).word,
    ).toBe("THE LAST STAND");
    expect(brainLegState("simulated", { coreStatus: "connected", cloudDown: true }).word).toBe(
      "STANDING BY",
    );
    expect(
      brainLegState("simulated", { coreStatus: "not-configured", cloudDown: false }).word,
    ).toBe("STANDING BY");
  });
});

function knock(ts: string, ip: string, path: string): GateKnock {
  return { ts, ip, method: "GET", path, userAgent: "probe/1.0" };
}

function grade(at: number, g: StoplightLogEntry["grade"], account = "agent@example"): StoplightLogEntry {
  return { account, at, grade: g, reason: "the record's reason", snapshotId: `snap-${at}`, referenceIds: [] };
}

const READY_STOPLIGHT: StoplightView = {
  authorized: true,
  storageAvailable: true,
  entries: [grade(1000, "green"), grade(2000, "red"), grade(3000, "green")],
};

describe("deck visuals — the gate strip", () => {
  it("no verified view, no numbers — the shape is sealed", () => {
    expect(shapeGateStrip(null, null).kind).toBe("sealed");
    const denied: GateLogView = {
      configured: true,
      authorized: false,
      available: false,
      entries: [],
      total: 0,
    };
    expect(shapeGateStrip(denied, null).kind).toBe("sealed");
  });

  it("a copy with no local log reads unavailable, and an empty log reads empty", () => {
    const unavailable: GateLogView = {
      configured: true,
      authorized: true,
      available: false,
      entries: [],
      total: 0,
    };
    expect(shapeGateStrip(unavailable, null).kind).toBe("unavailable");
    const empty: GateLogView = { ...unavailable, available: true };
    expect(shapeGateStrip(empty, null).kind).toBe("empty");
  });

  it("ready: the newest knocks as cells in time order, the counts the log's own", () => {
    const entries = [
      knock("2026-12-14T01:00:00Z", "10.0.0.1", "/.env"),
      knock("2026-12-14T02:00:00Z", "10.0.0.2", "/.git/config"),
      knock("2026-12-14T03:00:00Z", "10.0.0.1", "/.env"),
    ];
    const view: GateLogView = {
      configured: true,
      authorized: true,
      available: true,
      entries,
      total: 41,
    };
    const shape = shapeGateStrip(view, READY_STOPLIGHT);
    expect(shape.kind).toBe("ready");
    if (shape.kind !== "ready") return;
    expect(shape.total).toBe(41);
    expect(shape.distinctIps).toBe(2);
    expect(shape.distinctPaths).toBe(2);
    expect(shape.cells.map((c) => c.ts)).toEqual([
      "2026-12-14T01:00:00Z",
      "2026-12-14T02:00:00Z",
      "2026-12-14T03:00:00Z",
    ]);
    expect(shape.cells[0]!.detail).toContain("GET /.env");
    expect(shape.cells[0]!.detail).toContain("10.0.0.1");
  });

  it("the strip caps its cells at the limit and keeps the newest", () => {
    const entries = Array.from({ length: 30 }, (_, i) =>
      knock(`2026-12-14T${String(i).padStart(2, "0")}:00:00Z`, "10.0.0.1", "/.env"),
    );
    const view: GateLogView = {
      configured: true,
      authorized: true,
      available: true,
      entries,
      total: 30,
    };
    const shape = shapeGateStrip(view, null);
    if (shape.kind !== "ready") throw new Error("expected ready");
    expect(shape.cells).toHaveLength(24);
    expect(shape.cells[0]!.ts).toBe("2026-12-14T06:00:00Z");
  });

  it("the grades count themselves, and the latest of each stands", () => {
    const summary = gradeSummaryOf(READY_STOPLIGHT);
    expect(summary.available).toBe(true);
    expect(summary.counts).toEqual({ green: 2, yellow: 0, red: 1, ungraded: 0 });
    expect(summary.latest.green?.at).toBe(3000);
    expect(summary.latest.red?.at).toBe(2000);
    expect(summary.latest.yellow).toBeUndefined();
  });

  it("a grading log that does not answer carries no grades", () => {
    expect(gradeSummaryOf(null).available).toBe(false);
    expect(
      gradeSummaryOf({ authorized: false, storageAvailable: false, entries: [] }).available,
    ).toBe(false);
    expect(
      gradeSummaryOf({ authorized: true, storageAvailable: false, entries: [] }).available,
    ).toBe(false);
  });
});

describe("deck visuals — the study shelf", () => {
  it("every subject stands as a block, its segments summing to its entries", () => {
    const shelf = shapeStudyShelf(STUDY_SUBJECTS);
    expect(shelf).toHaveLength(STUDY_SUBJECTS.length);
    for (const block of shelf) {
      const source = STUDY_SUBJECTS.find((s) => s.id === block.id)!;
      expect(block.total).toBe(source.entries.length);
      expect(block.segments.reduce((acc, seg) => acc + seg.count, 0)).toBe(block.total);
      const shareSum = block.segments.reduce((acc, seg) => acc + seg.share, 0);
      expect(Math.abs(shareSum - 1)).toBeLessThan(0.001);
    }
  });

  it("the shelf's sums are the study area's own counts", () => {
    const shelf = shapeStudyShelf(STUDY_SUBJECTS);
    const counts = studyCounts();
    const sum = (key: "proven" | "theory" | "held" | "traditional" | "reported" | "not-settled") =>
      shelf.reduce((acc, block) => acc + block.counts[key], 0);
    expect(sum("proven")).toBe(counts.proven);
    expect(sum("theory")).toBe(counts.theory);
    expect(sum("held")).toBe(counts.held);
    expect(sum("traditional")).toBe(counts.traditional);
    expect(sum("reported")).toBe(counts.reported);
    expect(sum("not-settled")).toBe(counts.notSettled);
  });

  it("the defense history block carries its labels as the record carries them", () => {
    const shelf = shapeStudyShelf(STUDY_SUBJECTS);
    const history = shelf.find((block) => block.id === "defense-history")!;
    expect(history.counts.proven).toBe(23);
    expect(history.counts.reported).toBe(30);
    expect(history.counts["not-settled"]).toBe(7);
    expect(shelfCountsLine(history)).toContain("60 entries");
  });
});
