import { describe, expect, it } from "vitest";
import {
  initiativeVerdict,
  loadInitiativeMuted,
  saveInitiativeMuted,
  type InitiativeGateState,
} from "@/avatar/initiativeGate";

/**
 * HER INITIATIVE — THE MEASURED GATE (owner order 2026-12-08:
 * "if she has a suggestion or wants to say something, she
 * can"): she may speak a suggestion up through her seat, at a
 * measured rate — never two in a row unprompted, never while
 * he is recording or she is already speaking, never over a
 * god standing at the front, and never while he has hushed
 * her initiative. Her ANSWERS are never gated. These pins
 * hold the verdict matrix and the standing silence.
 */

const CLEAR: InitiativeGateState = {
  muted: false,
  spentSinceHisLine: false,
  earBusy: false,
  seatBusy: false,
  frontOccupied: false,
};

describe("her initiative — the gate's verdicts", () => {
  it("a clear stage lets her speak up", () => {
    expect(initiativeVerdict(CLEAR)).toEqual({ speak: true });
  });

  it("his hush holds every suggestion — and only suggestions", () => {
    expect(initiativeVerdict({ ...CLEAR, muted: true })).toEqual({
      speak: false,
      reason: "muted",
    });
  });

  it("never two in a row unprompted: one since his last line spends it", () => {
    expect(initiativeVerdict({ ...CLEAR, spentSinceHisLine: true })).toEqual({
      speak: false,
      reason: "already-spoke",
    });
  });

  it("never while he is recording or his words are on their way", () => {
    expect(initiativeVerdict({ ...CLEAR, earBusy: true })).toEqual({
      speak: false,
      reason: "ear-busy",
    });
  });

  it("never over her own voice: speaking or thinking holds the line", () => {
    expect(initiativeVerdict({ ...CLEAR, seatBusy: true })).toEqual({
      speak: false,
      reason: "seat-busy",
    });
  });

  it("never over a god standing at the front of the seat", () => {
    expect(initiativeVerdict({ ...CLEAR, frontOccupied: true })).toEqual({
      speak: false,
      reason: "front-occupied",
    });
  });

  it("the hush outranks the rest — one plain reason, checked in order", () => {
    expect(
      initiativeVerdict({
        muted: true,
        spentSinceHisLine: true,
        earBusy: true,
        seatBusy: true,
        frontOccupied: true,
      }),
    ).toEqual({ speak: false, reason: "muted" });
  });
});

describe("her initiative — the standing silence persists", () => {
  function fakeStorage() {
    const map = new Map<string, string>();
    return {
      getItem: (k: string) => map.get(k) ?? null,
      setItem: (k: string, v: string) => void map.set(k, v),
    };
  }

  it("defaults to unmuted — she may speak up until he says otherwise", () => {
    expect(loadInitiativeMuted(fakeStorage())).toBe(false);
    expect(loadInitiativeMuted(null)).toBe(false);
  });

  it("a hush he sets stands across sessions", () => {
    const storage = fakeStorage();
    saveInitiativeMuted(storage, true);
    expect(loadInitiativeMuted(storage)).toBe(true);
    saveInitiativeMuted(storage, false);
    expect(loadInitiativeMuted(storage)).toBe(false);
  });

  it("a store that will not answer reads as unmuted, never an error", () => {
    const broken = {
      getItem: () => {
        throw new Error("no store");
      },
      setItem: () => undefined,
    };
    expect(loadInitiativeMuted(broken)).toBe(false);
  });
});
