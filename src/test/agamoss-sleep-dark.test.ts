import { describe, expect, it } from "vitest";
import {
  matchAgamossGoingDark,
  matchAgamossSleep,
  voiceMayCommand,
} from "@/avatar/cameras/agamoss";
import {
  appearancePurgeFor,
  defaultPresenceState,
  emptyPresenceFile,
  enterDarkState,
  exitDarkState,
  purgeAppearanceHistory,
  sanitizePresenceState,
  sleepPatrolState,
  type CameraPresenceFile,
  type RecordingInfo,
  type WakeSnapshot,
} from "@/avatar/cameras/cameraPresence";

/**
 * SLEEP AND GOING DARK (owner orders 2026-12-04) — the pins:
 * "Agamoss sleep" ends the session (the runtime's half) and
 * arms the regular patrol watch (the record's half, pinned
 * here); "Agamoss going dark" — the EXACT phrase — sets the
 * dark state (not attending him, follow wiped, patrol full);
 * the word "dark" in any other sentence does NOTHING; and
 * the voice gate the runtime wraps around both orders is the
 * Captain's matched voice alone.
 */

describe("the sleep order — the exact phrase", () => {
  it("matches the full phrase, his name's spellings forgiven", () => {
    expect(matchAgamossSleep("Agamoss sleep")).toBe(true);
    expect(matchAgamossSleep("agamoss sleep")).toBe(true);
    expect(matchAgamossSleep("Agamoss sleep now")).toBe(true);
    expect(matchAgamossSleep("Agamos sleep")).toBe(true);
  });

  it("nothing looser is the order", () => {
    expect(matchAgamossSleep("sleep")).toBe(false);
    expect(matchAgamossSleep("Agamoss go to sleep")).toBe(false);
    expect(matchAgamossSleep("Agamoss wake up")).toBe(false);
    expect(matchAgamossSleep("I am sleepy")).toBe(false);
  });

  it("sleep's record half: the regular watch is armed, by his word", () => {
    const rested = sleepPatrolState(defaultPresenceState(), 5_000);
    expect(rested.patrol.active).toBe(true);
    expect(rested.patrol.startedAt).toBe(5_000);
    expect(rested.patrol.autonomous).toBe(false);
    // An already-running patrol keeps its own start.
    const running = { ...defaultPresenceState(), patrol: { active: true, startedAt: 111, sweepMs: 6000, autonomous: true } };
    expect(sleepPatrolState(running, 9_999).patrol.startedAt).toBe(111);
  });
});

describe("the going-dark order — the exact phrase, never the word", () => {
  it("matches the full phrase, whole and in order", () => {
    expect(matchAgamossGoingDark("Agamoss going dark")).toBe(true);
    expect(matchAgamossGoingDark("Agamoss going dark now")).toBe(true);
    expect(matchAgamossGoingDark("agamoss going dark")).toBe(true);
  });

  it("dark-containing lines that are not the order do NOTHING", () => {
    expect(matchAgamossGoingDark("I like dark chocolate")).toBe(false);
    expect(matchAgamossGoingDark("I like dark chocolate, Agamoss")).toBe(false);
    expect(matchAgamossGoingDark("it's getting dark outside")).toBe(false);
    expect(matchAgamossGoingDark("the dark is nice tonight")).toBe(false);
  });

  it("near misses are not the order either", () => {
    expect(matchAgamossGoingDark("going dark")).toBe(false);
    expect(matchAgamossGoingDark("Agamoss dark")).toBe(false);
    expect(matchAgamossGoingDark("Agamoss is going dark")).toBe(false);
    expect(matchAgamossGoingDark("dark")).toBe(false);
  });
});

describe("the dark state — not attending him, patrol at full", () => {
  it("falls: dark active, the follow wiped clean, the patrol armed by his word", () => {
    const before = {
      ...defaultPresenceState(),
      follow: {
        active: true,
        startedAt: 100,
        basis: "person" as const,
        lastCentroid: { x: 0.4, y: 0.6 },
        lastPersonAt: 900,
      },
    };
    const dark = enterDarkState(before, 2_000, true);
    expect(dark.dark).toEqual({ active: true, sinceAt: 2_000 });
    expect(dark.follow.active).toBe(false);
    expect(dark.follow.lastCentroid).toBeNull();
    expect(dark.follow.lastPersonAt).toBeNull();
    expect(dark.follow.basis).toBeNull();
    expect(dark.patrol.active).toBe(true);
    expect(dark.patrol.autonomous).toBe(false);
  });

  it("when a gate holds the patrol arm, the dark still falls — follow wiped, patrol untouched", () => {
    const dark = enterDarkState(defaultPresenceState(), 2_000, false);
    expect(dark.dark.active).toBe(true);
    expect(dark.patrol.active).toBe(false);
  });

  it("lifts only through exitDarkState — the wake's road", () => {
    const dark = enterDarkState(defaultPresenceState(), 2_000, true);
    const lifted = exitDarkState(dark);
    expect(lifted.dark).toEqual({ active: false, sinceAt: null });
  });

  it("round-trips through the sanitizer; garbage reads as no dark", () => {
    const dark = enterDarkState(defaultPresenceState(), 2_000, true);
    expect(sanitizePresenceState(JSON.parse(JSON.stringify(dark))).dark).toEqual({
      active: true,
      sinceAt: 2_000,
    });
    expect(sanitizePresenceState({ dark: "yes" }).dark).toEqual({ active: false, sinceAt: null });
    expect(sanitizePresenceState({}).dark).toEqual({ active: false, sinceAt: null });
  });
});

describe("the appearance purge — his history at that camera, and only his", () => {
  const recording = (id: string, cameraId: string): RecordingInfo => ({
    id,
    cameraId,
    cameraName: "Cam",
    file: `${id}.mp4`,
    startedAt: 1,
    stoppedAt: 2,
    bytes: 10,
  });
  const snapshot = (id: string, cameraId: string, attributed: boolean): WakeSnapshot => ({
    id,
    at: 1,
    cameraId,
    cameraName: "Cam",
    file: `${id}.jpg`,
    speaker: attributed ? "captain" : "another",
    attributed,
    note: "",
  });

  function fileWithHistory(): CameraPresenceFile {
    return {
      ...emptyPresenceFile(),
      recordings: [recording("r1", "bedroom"), recording("r2", "bedroom"), recording("r3", "front")],
      wakeSnapshots: [
        snapshot("s1", "bedroom", true),
        snapshot("s2", "bedroom", false),
        snapshot("s3", "front", true),
      ],
    };
  }

  it("plans exactly the hearing camera's recordings and his attributed snapshots", () => {
    const plan = appearancePurgeFor(fileWithHistory(), "bedroom");
    expect(plan.recordingFiles).toEqual(["r1.mp4", "r2.mp4"]);
    expect(plan.snapshotFiles).toEqual(["s1.jpg"]);
    expect(plan.recordingsRemoved).toBe(2);
    expect(plan.snapshotsRemoved).toBe(1);
  });

  it("purges exactly the plan — the stranger's snapshot and the other camera stand", () => {
    const purged = purgeAppearanceHistory(fileWithHistory(), "bedroom");
    expect(purged.recordings.map((r) => r.id)).toEqual(["r3"]);
    expect(purged.wakeSnapshots.map((s) => s.id)).toEqual(["s2", "s3"]);
  });
});

describe("the voice gate — a non-Captain voice triggers none of it", () => {
  it("the matchers may match, but the gate the runtime wraps them in refuses", () => {
    // handleHeard reaches the sleep/dark matchers only inside
    // the Captain branch, behind this exact gate.
    expect(voiceMayCommand("captain")).toBe(true);
    expect(voiceMayCommand("another")).toBe(false);
    expect(voiceMayCommand(null)).toBe(false);
  });
});
