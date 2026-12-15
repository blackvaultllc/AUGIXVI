import { describe, expect, it } from "vitest";
import {
  HACK_CLASSES,
  hackClassLiveWords,
  layerWords,
} from "@/avatar/grid/hackClasses";
import {
  hackNewsView,
  parseHackNewsFile,
} from "@/avatar/grid/hackNews";
import { GRID_SOURCES } from "@/avatar/grid/freshness";
import { AUTONOMOUS_AGENTS } from "@/avatar/grid/agents";

/**
 * THE DEFENSE MASTER RECORD (owner order 2026-12-15): the
 * algorithm panels stand on the house's own Hexo record —
 * 23 boxes, both cure layers, live legs named honestly — and
 * Akụkọ's news round parses without ever inventing a headline.
 */
describe("the Hexo index — 23 boxes, both layers, nothing invented", () => {
  it("carries exactly HB-01..HB-23 in order", () => {
    expect(HACK_CLASSES.length).toBe(23);
    HACK_CLASSES.forEach((c, i) => {
      expect(c.box).toBe(`HB-${String(i + 1).padStart(2, "0")}`);
    });
  });

  it("splits the layers as the sweep filed them: 11 default, 12 theorized", () => {
    expect(HACK_CLASSES.filter((c) => c.layer === 1).length).toBe(11);
    expect(HACK_CLASSES.filter((c) => c.layer === 2).length).toBe(12);
    expect(layerWords(2)).toContain("THEORY");
    expect(layerWords(1)).toContain("DEFAULT WAY");
  });

  it("every class carries its full record — nature, cure, watch, algorithm, math", () => {
    for (const c of HACK_CLASSES) {
      expect(c.name.length).toBeGreaterThan(3);
      expect(c.short.length).toBeLessThanOrEqual(31);
      expect(c.cureName.length).toBeGreaterThan(3);
      expect(c.trueNature.length).toBeGreaterThan(20);
      expect(c.cure.length).toBeGreaterThan(40);
      expect(c.watch.length).toBeGreaterThan(20);
      expect(c.algorithm.length).toBeGreaterThanOrEqual(2);
      expect(c.math.length).toBeGreaterThan(20);
      expect(c.actors.length).toBeGreaterThan(10);
    }
  });

  it("every live leg a class names is a real grid source", () => {
    const ids = new Set(GRID_SOURCES.map((s) => s.id));
    for (const c of HACK_CLASSES) {
      for (const id of c.sourceIds) expect(ids.has(id)).toBe(true);
    }
  });

  it("a class with no live leg reads as its true state — never dressed as a reading", () => {
    const noLeg = HACK_CLASSES.find((c) => c.sourceIds.length === 0)!;
    expect(hackClassLiveWords(noLeg, new Map())).toContain("NO LIVE LEG");
    const legged = HACK_CLASSES.find((c) => c.box === "HB-01")!;
    const words = hackClassLiveWords(
      legged,
      new Map([
        ["honey-1", "fresh"],
        ["gate-log", "stale"],
      ]),
    );
    expect(words).toContain("honey-1: FRESH");
    expect(words).toContain("gate-log: STALE");
  });
});

describe("Akụkọ's round — parsed honestly, never padded", () => {
  const file = {
    producer: "hack-news",
    agent: "Akụkọ",
    ranAt: "2026-12-15T13:00:00.000Z",
    summary: "1 of 2 sources answered",
    sources: [
      {
        id: "cisa",
        name: "CISA Advisories",
        standing: "GOVERNMENT",
        state: "ok",
        reason: null,
        items: [{ title: "Advisory AA26-001", link: "https://www.cisa.gov/x", at: "2026-12-15T10:00:00.000Z", fresh: true }],
      },
      {
        id: "bleepingcomputer",
        name: "BleepingComputer",
        standing: "TOP TRADE",
        state: "unavailable",
        reason: "the feed answered HTTP 403 to the core's request",
        items: [],
      },
    ],
  };

  it("round-trips a filed round and counts it", () => {
    const parsed = parseHackNewsFile(file);
    expect(parsed).not.toBeNull();
    const view = hackNewsView(parsed);
    expect(view.okCount).toBe(1);
    expect(view.totalCount).toBe(2);
    expect(view.headlineCount).toBe(1);
  });

  it("garbage reads as no file — never as invented news", () => {
    expect(parseHackNewsFile(null)).toBeNull();
    expect(parseHackNewsFile("news")).toBeNull();
    expect(parseHackNewsFile({ ranAt: 42, sources: [] })).toBeNull();
    expect(hackNewsView(null).headlineCount).toBe(0);
  });

  it("an item with no title is dropped; a bad state reads unavailable", () => {
    const parsed = parseHackNewsFile({
      ranAt: "2026-12-15T13:00:00.000Z",
      sources: [
        { id: "x", name: "X", state: "weird", items: [{ title: "" }, { title: "Real", link: "", at: null, fresh: false }] },
      ],
    });
    expect(parsed?.sources[0]?.state).toBe("unavailable");
    expect(parsed?.sources[0]?.items.length).toBe(1);
  });

  it("the hack-news source stands in the registry, judged on the morning cadence", () => {
    const decl = GRID_SOURCES.find((s) => s.id === "hack-news");
    expect(decl).toBeDefined();
    expect(decl?.expectedEveryS).toBe(6 * 3600);
    expect(decl?.deadAfterS).toBe(30 * 3600);
  });

  it("Akụkọ stands on the roster — name, Knowledge department, AI AGENT mark", () => {
    const agent = AUTONOMOUS_AGENTS.find((a) => a.id === "akuko-hacknews");
    expect(agent?.name).toBe("Akụkọ");
    expect(agent?.department).toBe("knowledge");
    expect(agent?.mark).toBe("AI AGENT");
    expect(agent?.sourceIds).toContain("hack-news");
  });
});
