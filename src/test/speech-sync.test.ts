import { describe, expect, it } from "vitest";
import {
  SPEAKING_CLIP_OPENNESS,
  SPEAKING_CLIP_FPS,
} from "@/avatar/speakingClipProfile";
import {
  SPEECH_SYNC_CLOSED_OPENNESS,
  SPEECH_SYNC_MAX_RATE,
  SPEECH_SYNC_MIN_RATE,
  SPEECH_SYNC_RESEAT_DRIFT,
  SPEECH_SYNC_SILENCE_FLOOR,
  envelopeLevelAt,
  nearestClosedClipTime,
  planSpeechSync,
  speechSyncEnergy,
  speechSyncRate,
} from "@/avatar/speechSync";

/**
 * THE SPEECH SYNC (owner verdict 2026-12-11 ~06:59 CST —
 * the talking face "opens great, just needs to sync more
 * when he is talking"): the speaking clip no longer
 * free-runs its ten-second loop under a line. These tests
 * pin the drive's three laws against the clip's own
 * measured mouth profile: silence parks the clip on a
 * closed-mouth frame; speech paces it by the envelope's
 * energy; the phase it integrates never drifts off the
 * audio element's clock.
 */

describe("the speaking clip's measured profile", () => {
  it("stands at the shipped clip's own shape — 250 frames at 25fps, resting-closed at its head", () => {
    expect(SPEAKING_CLIP_OPENNESS).toHaveLength(250);
    expect(SPEAKING_CLIP_FPS).toBe(25);
    // The clip's first and last frames stand in its resting
    // pose (the 7e2bdb9 frame audit): measured openness ~0.
    expect(SPEAKING_CLIP_OPENNESS[0]).toBeLessThanOrEqual(SPEECH_SYNC_CLOSED_OPENNESS);
    for (const value of SPEAKING_CLIP_OPENNESS) {
      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThanOrEqual(1);
    }
    // THE SHADOW FIGURE (owner orders 2026-12-14 16:09
    // and ~16:29 CST): the seat's speaking sheets are the
    // ONE measured frame of the shadow presence, repeated —
    // the figure stands STEADY while it speaks (no shake),
    // and the voice's motion lives in the red mouth LINE,
    // not in sheet frames. The profile is therefore the
    // frame's own measured openness at every index:
    // resting-closed (0.03 ≤ the closed threshold), never
    // opening — the old clip's wide frames retired with
    // the old figure.
    expect(Math.max(...SPEAKING_CLIP_OPENNESS)).toBeCloseTo(0.03, 5);
    expect(Math.min(...SPEAKING_CLIP_OPENNESS)).toBeCloseTo(0.03, 5);
  });
});

describe("the envelope read", () => {
  it("reads the bucket at the element's own time, and zero past the line's end", () => {
    const envelope = new Float32Array(100); // two seconds of buckets
    envelope[25] = 0.4; // the bucket at 0.5s
    expect(envelopeLevelAt(envelope, 0.5)).toBeCloseTo(0.4);
    expect(envelopeLevelAt(envelope, 0.51)).toBeCloseTo(0.4);
    expect(envelopeLevelAt(envelope, 0.49)).toBe(0);
    expect(envelopeLevelAt(envelope, 5)).toBe(0);
    expect(envelopeLevelAt(envelope, -1)).toBe(0);
  });

  it("shapes energy by the standing law — the floor is silence, ordinary speech rides the middle, peaks reach full", () => {
    expect(speechSyncEnergy(0)).toBe(0);
    expect(speechSyncEnergy(SPEECH_SYNC_SILENCE_FLOOR)).toBe(0);
    const ordinary = speechSyncEnergy(0.18); // the measured neural band
    expect(ordinary).toBeGreaterThan(0.2);
    expect(ordinary).toBeLessThan(0.6);
    expect(speechSyncEnergy(0.56)).toBe(1);
    expect(speechSyncEnergy(0.9)).toBe(1);
  });

  it("maps energy to the clip's pace — unhurried at rest, faster at emphasis, always inside the bounds", () => {
    expect(speechSyncRate(0)).toBe(SPEECH_SYNC_MIN_RATE);
    expect(speechSyncRate(1)).toBe(SPEECH_SYNC_MAX_RATE);
    expect(speechSyncRate(0.5)).toBeGreaterThan(SPEECH_SYNC_MIN_RATE);
    expect(speechSyncRate(0.5)).toBeLessThan(SPEECH_SYNC_MAX_RATE);
  });
});

describe("the closed-mouth hold", () => {
  it("finds a genuinely closed frame near any standing phase", () => {
    for (const phase of [0, 1.3, 3.7, 5.0, 7.25, 9.9]) {
      const at = nearestClosedClipTime(phase);
      const frame = Math.round(at * SPEAKING_CLIP_FPS);
      expect(SPEAKING_CLIP_OPENNESS[frame]).toBeLessThanOrEqual(
        SPEECH_SYNC_CLOSED_OPENNESS,
      );
    }
  });

  it("silence parks the phase on the closed frame — the mouth does not move while no sound leaves the device", () => {
    const plan = planSpeechSync({ level: 0, clipTime: 5.0, dt: 0.016, phase: 5.0 });
    expect(plan.holdAt).not.toBeNull();
    expect(plan.phase).toBe(plan.holdAt);
    const frame = Math.round(plan.holdAt! * SPEAKING_CLIP_FPS);
    expect(SPEAKING_CLIP_OPENNESS[frame]).toBeLessThanOrEqual(
      SPEECH_SYNC_CLOSED_OPENNESS,
    );
    // Held again next frame, the park does not wander.
    const again = planSpeechSync({
      level: 0.02,
      clipTime: plan.holdAt!,
      dt: 0.016,
      phase: plan.phase,
    });
    expect(again.holdAt).toBe(plan.holdAt);
  });
});

describe("the paced play", () => {
  it("speech advances the phase at the energy's pace — calm unhurried, emphatic faster", () => {
    const calm = planSpeechSync({ level: 0.1, clipTime: 2.0, dt: 0.5, phase: 2.0 });
    const emphatic = planSpeechSync({ level: 0.5, clipTime: 2.0, dt: 0.5, phase: 2.0 });
    expect(calm.holdAt).toBeNull();
    expect(emphatic.holdAt).toBeNull();
    const calmAdvance = calm.phase - 2.0;
    const emphaticAdvance = emphatic.phase - 2.0;
    expect(calmAdvance).toBeGreaterThan(0);
    expect(emphaticAdvance).toBeGreaterThan(calmAdvance);
    expect(calm.rate).toBeGreaterThanOrEqual(SPEECH_SYNC_MIN_RATE);
    expect(emphatic.rate).toBeLessThanOrEqual(2.2);
  });

  it("inside the drift bound the element is steered by rate alone — no seek", () => {
    const plan = planSpeechSync({ level: 0.3, clipTime: 2.05, dt: 0.016, phase: 2.0 });
    expect(plan.seekTo).toBeNull();
    expect(plan.rate).toBeGreaterThan(0);
  });

  it("drift past the bound earns one hard re-seat to the phase — the clip never wanders off the line", () => {
    const plan = planSpeechSync({
      level: 0.3,
      clipTime: 2.0 + SPEECH_SYNC_RESEAT_DRIFT + 0.5,
      dt: 0.016,
      phase: 2.0,
    });
    expect(plan.seekTo).not.toBeNull();
    expect(Math.abs(plan.seekTo! - plan.phase)).toBeLessThan(0.001);
  });

  it("the phase wraps at the clip's end — a long line loops the clip in step", () => {
    const plan = planSpeechSync({ level: 0.4, clipTime: 9.9, dt: 0.5, phase: 9.9 });
    expect(plan.phase).toBeGreaterThanOrEqual(0);
    expect(plan.phase).toBeLessThan(10);
  });
});
