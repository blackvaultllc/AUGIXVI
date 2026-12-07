import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import {
  buildDefensePicture,
  buildIc3Package,
  emptyJuggernautFile,
  parseGateLog,
  parseJuggernautFile,
  serializeJuggernautFile,
  summarizeGateLog,
  summarizeSectorWatch,
  summarizeStrikes,
} from "@/avatar/captainDeck";

/**
 * THE CAPTAIN'S DECK LAW (owner order 2026-12-06 ~18:30 CST):
 * live statistics from real records only — counted, never
 * seeded or simulated — and Juggernaut's activation prepares
 * the IC3 package for his review; it never files it.
 */

const NOW = new Date("2026-12-06T18:30:00.000Z");

const GATE_TEXT = [
  JSON.stringify({ ts: "2026-11-21T10:04:58.554Z", ip: "127.0.0.1", method: "GET", path: "/.env", userAgent: "gate-proof-probe/1.0" }),
  JSON.stringify({ ts: "2026-12-06T18:00:00.000Z", ip: "203.0.113.9", method: "GET", path: "/wp-admin", userAgent: "scanner" }),
  JSON.stringify({ ts: "2026-12-06T17:00:00.000Z", ip: "203.0.113.9", method: "GET", path: "/avatar", userAgent: "browser" }),
  "a torn line that is not json",
  "",
].join("\n");

describe("captain's deck — the gate log, counted honestly", () => {
  it("parses JSONL and skips torn lines without inventing any", () => {
    const attempts = parseGateLog(GATE_TEXT);
    expect(attempts).toHaveLength(3);
    expect(attempts[0]?.path).toBe("/.env");
  });

  it("summarizes totals, the last day, distinct addresses, and probe paths", () => {
    const summary = summarizeGateLog(parseGateLog(GATE_TEXT), NOW);
    expect(summary.total).toBe(3);
    expect(summary.last24h).toBe(2);
    expect(summary.uniqueIps).toBe(2);
    expect(summary.probePaths).toBe(2);
    expect(summary.recent[0]?.path).toBe("/avatar");
  });

  it("an empty log counts to zero — nothing is seeded", () => {
    const summary = summarizeGateLog(parseGateLog(""), NOW);
    expect(summary.total).toBe(0);
    expect(summary.recent).toEqual([]);
  });
});

describe("captain's deck — sector watch and door strikes", () => {
  it("counts what stands in the sector record", () => {
    const summary = summarizeSectorWatch({
      log: [{ ts: "2026-12-01T00:00:00Z" }, { ts: "2026-12-05T00:00:00Z" }],
      events: [{ at: "2026-12-06T00:00:00Z" }],
      judgments: [{}, {}, {}],
    });
    expect(summary).toEqual({
      logEntries: 2,
      events: 1,
      judgments: 3,
      latestTs: "2026-12-06T00:00:00Z",
    });
  });

  it("a non-record reads as unavailable, never as zeros dressed as fact", () => {
    expect(summarizeSectorWatch(null)).toBeNull();
    expect(summarizeSectorWatch("nope")).toBeNull();
  });

  it("counts strikes and restrictions from the registry record", () => {
    const summary = summarizeStrikes({
      "10.0.0.1": { strikes: 2, restrictedAt: null },
      "10.0.0.2": { strikes: 3, restrictedAt: "2026-12-01T00:00:00Z" },
    });
    expect(summary).toEqual({ addresses: 2, totalStrikes: 5, restricted: 1 });
    expect(summarizeStrikes(null)).toBeNull();
  });
});

describe("captain's deck — Juggernaut's record and packages", () => {
  it("the record round-trips, and a malformed file reads as the empty record", () => {
    const file = {
      active: true,
      activatedAt: "2026-12-06T18:30:00.000Z",
      activations: [{ at: "2026-12-06T18:30:00.000Z", picture: "P", ic3Package: "I" }],
    };
    expect(parseJuggernautFile(serializeJuggernautFile(file))).toEqual(file);
    expect(parseJuggernautFile("{torn")).toEqual(emptyJuggernautFile());
  });

  it("the defense picture states the real counts and names unavailable sources plainly", () => {
    const picture = buildDefensePicture({
      at: NOW.toISOString(),
      gate: summarizeGateLog(parseGateLog(GATE_TEXT), NOW),
      strikes: null,
      sector: null,
      ollama: { version: "0.40.16", models: 17 },
    });
    expect(picture).toContain("3 recorded attempts");
    expect(picture).toContain("Door strikes: unavailable on this copy.");
    expect(picture).toContain("Sector watch: unavailable on this copy.");
    expect(picture).toContain("Ollama 0.40.16, 17 models");
  });

  it("the IC3 package is prepared for review — it states, on its face, that nothing was filed", () => {
    const attempts = parseGateLog(GATE_TEXT);
    const pack = buildIc3Package(
      {
        at: NOW.toISOString(),
        gate: summarizeGateLog(attempts, NOW),
        strikes: null,
        sector: null,
        ollama: null,
      },
      attempts,
    );
    expect(pack).toContain("PREPARED FOR THE OPERATOR'S REVIEW — NOT FILED");
    expect(pack).toContain("nothing was sent");
    expect(pack).toContain("GET /.env from 127.0.0.1");
  });
});

describe("captain's deck — the surface law", () => {
  const officeSource = readFileSync(resolve(process.cwd(), "src/avatar/CaptainsOffice.tsx"), "utf8");
  const stageSource = readFileSync(resolve(process.cwd(), "src/avatar/AvatarStage.tsx"), "utf8");
  const deckServerSource = readFileSync(
    resolve(process.cwd(), "src/avatar/captainDeck.server.ts"),
    "utf8",
  );

  it("the deck's door stands in the Captain's Office, beside the Case Room", () => {
    expect(officeSource).toContain("CaptainDeckView");
    expect(officeSource).toContain("Captain&apos;s Deck");
    expect(officeSource).toContain("Case Room");
  });

  it("the deck has no door on the stage itself", () => {
    expect(stageSource).not.toContain("CaptainDeckView");
    expect(stageSource).not.toContain("office-captain-deck");
  });

  it("every deck endpoint re-verifies the operator session — the owner wall", () => {
    expect(deckServerSource).toContain("verifySupabaseOperatorSession");
    expect(deckServerSource).toContain("getCaptainDeck");
    expect(deckServerSource).toContain("setJuggernaut");
  });
});
