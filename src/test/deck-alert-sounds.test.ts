import { describe, expect, it } from "vitest";
import {
  DECK_ALERT_SOUNDS,
  DeckAlertTracker,
  gateKnockId,
  stoplightEntryId,
} from "@/avatar/deckAlertSounds";

/**
 * SOUND FOR THE COMMAND (owner order 2026-12-14 ~16:25
 * CST): "If the radar picks up anything, I need sound
 * effects in my construct area... I need to hear these
 * alerts." Three classes, three distinct synthesized
 * tones, real events only, one sound per new event —
 * these tests pin the mapping, the dedupe, and the
 * silent first-read baseline.
 */

describe("the deck's alert sounds (owner order 2026-12-14 ~16:25 CST)", () => {
  it("three classes, three distinct sounds — told apart by ear", () => {
    const classes = Object.keys(DECK_ALERT_SOUNDS).sort();
    expect(classes).toEqual(["gate", "notification", "radar"]);
    const shapes = new Set(
      Object.values(DECK_ALERT_SOUNDS).map((s) => JSON.stringify(s.tones)),
    );
    expect(shapes.size).toBe(3);
    // None of them harsh: every sound is short, and no
    // tone rides above the speech band's top.
    for (const spec of Object.values(DECK_ALERT_SOUNDS)) {
      const span = Math.max(...spec.tones.map((t) => t.at + t.dur));
      expect(span).toBeLessThanOrEqual(0.6);
      for (const tone of spec.tones) {
        expect(Math.max(tone.from, tone.to)).toBeLessThanOrEqual(1200);
      }
    }
  });

  it("the first read of a class is a SILENT baseline — standing events never chirp on arrival at the page", () => {
    const tracker = new DeckAlertTracker();
    expect(tracker.observe("radar", ["a", "b"])).toEqual([]);
    expect(tracker.observe("gate", ["k1"])).toEqual([]);
    expect(tracker.observe("notification", ["n1"])).toEqual([]);
  });

  it("one sound per NEW event, deduplicated by id — the same event never sounds twice", () => {
    const tracker = new DeckAlertTracker();
    tracker.observe("radar", ["a"]);
    expect(tracker.observe("radar", ["a", "b"])).toEqual(["b"]);
    expect(tracker.observe("radar", ["a", "b"])).toEqual([]);
    expect(tracker.observe("radar", ["b", "c", "c"])).toEqual(["c"]);
  });

  it("the classes keep separate books — a gate knock is not a radar contact", () => {
    const tracker = new DeckAlertTracker();
    tracker.observe("radar", ["x"]);
    expect(tracker.observe("gate", ["x"])).toEqual([]);
    expect(tracker.observe("notification", ["x"])).toEqual([]);
    expect(tracker.observe("gate", ["x", "y"])).toEqual(["y"]);
  });

  it("event ids are built from the records' own fields, so the same event reads the same id twice", () => {
    const knock = { ts: "2026-12-14T22:00:00Z", method: "POST", path: "/gate", ip: "1.2.3.4" };
    expect(gateKnockId(knock)).toBe(gateKnockId({ ...knock }));
    expect(gateKnockId(knock)).not.toBe(gateKnockId({ ...knock, path: "/other" }));
    const entry = { at: 1765756800000, account: "a@b.c", snapshotId: "s1" };
    expect(stoplightEntryId(entry)).toBe(stoplightEntryId({ ...entry }));
    expect(stoplightEntryId(entry)).not.toBe(stoplightEntryId({ ...entry, snapshotId: "s2" }));
  });
});
