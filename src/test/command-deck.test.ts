import { describe, expect, it } from "vitest";
import {
  COMMAND_ROSTER,
  DEFENSE_RECORD,
  NOT_LINKED,
  buildCommandPanels,
  defenseRecordLine,
  type CommandDeckFacts,
} from "@/avatar/commandDeck";

/**
 * THE COMMAND DECK LAW (owner order 2026-12-07): the Office
 * HUD board runs on real data only — counted from the
 * Captain's Deck pipe and the inbox, or carried as the dated
 * defense record. A source that does not answer reads NOT
 * LINKED; nothing is seeded, simulated, or invented.
 */

const FACTS: CommandDeckFacts = {
  available: true,
  generatedAt: "2026-12-07T12:00:00.000Z",
  gate: {
    total: 41,
    last24h: 5,
    uniqueIps: 9,
    probePaths: 12,
    recent: [
      { ts: "2026-12-07T11:00:00.000Z", method: "GET", path: "/.env", ip: "203.0.113.9" },
    ],
  },
  strikes: { addresses: 3, totalStrikes: 7, restricted: 1 },
  sector: { logEntries: 20, events: 6, judgments: 2, latestTs: "2026-12-07T10:00:00.000Z" },
  ollama: { version: "0.13.0", models: 4 },
  hardware: { ramUsedPct: 38, cpuTempC: 45, diskUsedPct: 61, loadedModels: ["llava:7b"] },
  juggernaut: { active: false, activatedAt: null },
  overwatch: {
    cameras: "Sector Watch reporting — 6 events, 2 judgments on record.",
    machines: "The home core answers — Ollama 0.13.0, 4 models on the core.",
    phone: "No report on record.",
    drones: "No report on record — the Sentinel and AUGIBOT lines report nothing to the Deck yet.",
  },
};

const INBOX = { deities: 3, contracts: 1, agents: 5, unread: 2 };

describe("command deck — the defense record, as recorded", () => {
  it("carries the two dated evaluations with their exact counts", () => {
    expect(DEFENSE_RECORD).toHaveLength(2);
    expect(DEFENSE_RECORD[0]).toMatchObject({
      date: "2026-12-04",
      attempts: 6,
      blocked: 3,
      detected: 3,
      penetrated: 0,
    });
    expect(DEFENSE_RECORD[1]).toMatchObject({
      date: "2026-12-05",
      attempts: 29,
      blocked: 16,
      detected: 13,
      penetrated: 0,
    });
  });

  it("states each entry in one plain line, penetrated count included", () => {
    expect(defenseRecordLine(DEFENSE_RECORD[1]!)).toContain("29 attempts");
    expect(defenseRecordLine(DEFENSE_RECORD[1]!)).toContain("0 penetrated");
  });
});

describe("command deck — the roster", () => {
  it("seats Osiris first, at the center", () => {
    expect(COMMAND_ROSTER[0]?.name).toBe("Osiris");
    expect(COMMAND_ROSTER.map((entry) => entry.name)).toEqual([
      "Osiris",
      "Agamoss",
      "Montu",
      "Augie",
      "Nighthawk",
    ]);
  });
});

describe("command deck — panels from real facts", () => {
  it("tiles carry the counted figures and the inbox's unread", () => {
    const panels = buildCommandPanels(FACTS, INBOX);
    const byLabel = new Map(panels.tiles.map((t) => [t.label, t]));
    expect(byLabel.get("Gate Attempts")?.value).toBe("41");
    expect(byLabel.get("Last 24 Hours")?.value).toBe("5");
    expect(byLabel.get("Probe Paths")?.value).toBe("12");
    expect(byLabel.get("Door Strikes")?.value).toBe("7");
    expect(byLabel.get("Unread Messages")?.value).toBe("2");
    expect(byLabel.get("Juggernaut")?.value).toBe("Standing by");
    for (const tile of panels.tiles) expect(tile.linked).toBe(true);
  });

  it("gauges carry the home core's real meters with true percents", () => {
    const panels = buildCommandPanels(FACTS, INBOX);
    const byLabel = new Map(panels.gauges.map((g) => [g.label, g]));
    expect(byLabel.get("RAM in use")).toMatchObject({ text: "38%", pct: 38 });
    expect(byLabel.get("CPU temperature")).toMatchObject({ text: "45°C", pct: null });
    expect(byLabel.get("Disk in use")).toMatchObject({ text: "61%", pct: 61 });
    expect(byLabel.get("Models loaded now")?.text).toBe("llava:7b");
    expect(byLabel.get("Home brain")?.text).toContain("Ollama 0.13.0");
  });

  it("bars scale to the largest real count and invent nothing", () => {
    const panels = buildCommandPanels(FACTS, INBOX);
    expect(panels.bars).not.toBeNull();
    const attempts = panels.bars?.find((b) => b.label === "Gate attempts");
    expect(attempts).toMatchObject({ value: 41, share: 1 });
    const judgments = panels.bars?.find((b) => b.label === "Sector judgments");
    expect(judgments?.value).toBe(2);
    expect(judgments?.share).toBeCloseTo(2 / 41);
  });

  it("the event log is the gate's own recent lines", () => {
    const panels = buildCommandPanels(FACTS, INBOX);
    expect(panels.eventLogLinked).toBe(true);
    expect(panels.eventLog).toEqual(["2026-12-07T11:00:00.000Z — GET /.env — 203.0.113.9"]);
  });

  it("the Agamoss panel carries the record and the honest SIS row", () => {
    const panels = buildCommandPanels(FACTS, INBOX);
    const sis = panels.agamoss.find((row) => row.label === "SIS serpent reports");
    expect(sis).toMatchObject({ text: NOT_LINKED, linked: false });
    const record = panels.agamoss.find((row) => row.label === "Defense record 2026-12-05");
    expect(record?.text).toContain("Pressure Test");
    expect(record?.linked).toBe(true);
  });

  it("the inbox panel counts by the house's tabs", () => {
    const panels = buildCommandPanels(FACTS, INBOX);
    expect(panels.inbox).toEqual([
      { label: "Deities", count: 3 },
      { label: "Contracts", count: 1 },
      { label: "Agents", count: 5 },
    ]);
    expect(panels.inboxUnread).toBe(2);
  });
});

describe("command deck — nothing answers, nothing is invented", () => {
  it("null facts shape every fed panel to NOT LINKED", () => {
    const panels = buildCommandPanels(null, null);
    for (const tile of panels.tiles) {
      expect(tile.value).toBe(NOT_LINKED);
      expect(tile.linked).toBe(false);
    }
    for (const gaugeRow of panels.gauges) {
      expect(gaugeRow.text).toBe(NOT_LINKED);
      expect(gaugeRow.pct).toBeNull();
    }
    expect(panels.bars).toBeNull();
    expect(panels.eventLog).toEqual([]);
    expect(panels.eventLogLinked).toBe(false);
    expect(panels.inbox).toBeNull();
    expect(panels.inboxUnread).toBeNull();
    for (const row of panels.sentinel) expect(row.text).toBe(NOT_LINKED);
  });

  it("a missing meter reads 'no reading' — never a guessed number", () => {
    const panels = buildCommandPanels(
      { ...FACTS, hardware: { ramUsedPct: null, cpuTempC: null, diskUsedPct: null, loadedModels: [] } },
      INBOX,
    );
    const byLabel = new Map(panels.gauges.map((g) => [g.label, g]));
    expect(byLabel.get("RAM in use")).toMatchObject({ text: "no reading", pct: null, linked: true });
    expect(byLabel.get("Models loaded now")?.text).toBe("none loaded");
  });

  it("an off-core copy drops only the sources it cannot reach", () => {
    const panels = buildCommandPanels(
      { ...FACTS, gate: null, strikes: null, sector: null, hardware: null, ollama: null, juggernaut: null },
      null,
    );
    expect(panels.bars).toBeNull();
    expect(panels.tiles.find((t) => t.label === "Gate Attempts")?.value).toBe(NOT_LINKED);
    // The dated defense record still stands — it is a record, not a feed.
    const record = panels.agamoss.find((row) => row.label === "Defense record 2026-12-04");
    expect(record?.linked).toBe(true);
  });
});
