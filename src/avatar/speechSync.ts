import {
  SPEAKING_CLIP_DURATION,
  SPEAKING_CLIP_FPS,
  SPEAKING_CLIP_OPENNESS,
} from "./speakingClipProfile";

/**
 * THE SPEECH SYNC — THE TALKING CLIP RIDES THE LINE, NOT ITS
 * OWN LOOP (owner verdict 2026-12-11 ~06:59 CST, on the live
 * build: "I love when he looks like this when he is talking,
 * his eyes are cool and mouth is getting there, it opens
 * great, just needs to sync more when he is talking").
 *
 * The speaking clip is a ten-second loop of real mouth motion;
 * left to itself it free-runs — mouth moving through a line's
 * pauses, idling through its emphases, drifting off the words.
 * This module is the drive that ties it to the line actually
 * sounding, from the two facts the say road already knows:
 * the line's decoded envelope (voice.ts's
 * computeSpeechEnvelope — RMS per 20ms bucket, in the bridge's
 * ×4 units, published on the bridge as the speech sync) and
 * the audio element's own clock. Its laws:
 *
 * (a) SILENCE HOLDS A CLOSED MOUTH. While the envelope stands
 *     under the silence floor at the element's own time, the
 *     clip is parked on the nearest closed-mouth frame of its
 *     own measured profile (speakingClipProfile.ts) and held
 *     there — no mouth motion while no sound leaves the
 *     device, the standing law of the earlier mouth passes,
 *     now kept by the clip itself instead of a drawn layer.
 * (b) SPEECH SETS THE PACE. While sound stands, the clip
 *     plays, its rate scaled by the envelope's energy: calm
 *     speech rides unhurried, emphatic speech cycles faster
 *     through the clip's open frames.
 * (c) THE PHASE NEVER DRIFTS. The drive integrates a phase —
 *     the clip time the mouth SHOULD stand at — advancing only
 *     while the audio advances, at the energy's pace; the
 *     element is steered to it by its playbackRate, with a
 *     hard re-seat only when the drift outgrows the bound, so
 *     the mouth stays in step with the element's clock for
 *     exactly the line's length.
 *
 * No overlay, no drawn mouth: the clip's own baked motion,
 * paced by the real audio. The decider below is pure — the
 * component (AugiePresence) feeds it the envelope level at
 * the element's time, the element's standing time, and the
 * frame's delta, and applies the plan it returns.
 */

/** The envelope's bucket width — voice.ts's law, shared. */
export const SPEECH_ENVELOPE_BUCKET_SECONDS = 0.02;

/**
 * The silence floor, in the bridge's envelope units: a bucket
 * under this is the line's breath between words, not speech.
 * The measured neural lines ride 0.13–0.21 in ordinary speech
 * (1efa5ef's drive audit), so the floor stands well under a
 * voice and well above a recording's noise.
 */
export const SPEECH_SYNC_SILENCE_FLOOR = 0.06;

/**
 * The clip's pace at rest-energy and at full energy.
 *
 * THE PACE CEILING CAME DOWN (owner field report 2026-12-11
 * ~09:00 CST — "he's acting a little glitchy... whatever it
 * takes so it can work properly"): the first tuning chased
 * emphasis up to 1.9, steered to 2.2 — at those rates the
 * phone's media pipeline re-times every frame, the decoder
 * falls behind the chase, the drift outgrows its bound, and
 * the re-seat fires into the backlog: a churn loop the eye
 * reads as glitch (rig, 390x844 at 4x CPU: speaking fell to
 * ~46fps with the sync live, a clean 60 with it off). The
 * ceiling is 1.5 now, steered to at most 1.6: the pace still
 * rides the energy — calm unhurried, emphatic faster — and
 * the phase is still bounded by the same re-seat, so the
 * mouth stays on the line; it simply stops asking the
 * decoder for speed it cannot smoothly give.
 */
export const SPEECH_SYNC_MIN_RATE = 0.65;
export const SPEECH_SYNC_MAX_RATE = 1.5;

/** Drift past this (seconds of clip time) earns a hard re-seat. */
export const SPEECH_SYNC_RESEAT_DRIFT = 0.3;

/** A frame whose measured openness is at or under this is a closed mouth. */
export const SPEECH_SYNC_CLOSED_OPENNESS = 0.08;

/** The envelope level at an audio time, or 0 past the line's end. */
export function envelopeLevelAt(
  envelope: Float32Array,
  seconds: number,
): number {
  if (seconds < 0) return 0;
  const bucket = Math.floor(seconds / SPEECH_ENVELOPE_BUCKET_SECONDS);
  if (bucket >= envelope.length) return 0;
  return envelope[bucket] ?? 0;
}

/**
 * Shape a raw envelope level into the drive's energy: the
 * silence floor is zero, the standing speech band rides the
 * middle, peaks reach full — the shaping the 1efa5ef drive
 * audit settled for the mouth's supply (floor 0.03 there; the
 * sync's floor is the silence law's own, above).
 */
export function speechSyncEnergy(level: number): number {
  if (level <= SPEECH_SYNC_SILENCE_FLOOR) return 0;
  const scaled = (level - SPEECH_SYNC_SILENCE_FLOOR) / 0.5;
  return Math.max(0, Math.min(1, Math.pow(scaled, 0.75)));
}

/** The clip rate for an energy: unhurried calm, faster emphasis. */
export function speechSyncRate(energy: number): number {
  return (
    SPEECH_SYNC_MIN_RATE +
    (SPEECH_SYNC_MAX_RATE - SPEECH_SYNC_MIN_RATE) * energy
  );
}

/**
 * The nearest closed-mouth frame's time, searching outward
 * from the standing phase — the frame a silent gap parks on.
 * Falls back to the clip's own first frame (its resting pose,
 * measured openness 0) if no closed frame stands near.
 */
export function nearestClosedClipTime(phase: number): number {
  const frames = SPEAKING_CLIP_OPENNESS.length;
  const center = Math.round(phase * SPEAKING_CLIP_FPS);
  for (let step = 0; step < frames; step++) {
    for (const idx of [center + step, center - step]) {
      const wrapped = ((idx % frames) + frames) % frames;
      if (SPEAKING_CLIP_OPENNESS[wrapped]! <= SPEECH_SYNC_CLOSED_OPENNESS) {
        return wrapped / SPEAKING_CLIP_FPS;
      }
    }
  }
  return 0;
}

export type SpeechSyncPlan = {
  /** Park the element, paused, on this clip time (a closed frame). */
  holdAt: number | null;
  /** The playbackRate to steer with while sounding. */
  rate: number;
  /** A hard re-seat target when drift outgrew the bound, else null. */
  seekTo: number | null;
  /** The phase after this step — the drive's own memory. */
  phase: number;
};

/**
 * One step of the drive. `level` is the envelope at the audio
 * element's own current time; `clipTime` is where the clip
 * element stands; `dt` is the real seconds since the last
 * step; `phase` is the drive's integrated clip time (pass the
 * previous plan's phase back in; start it at the clip's
 * standing time when a line begins).
 */
export function planSpeechSync(input: {
  level: number;
  clipTime: number;
  dt: number;
  phase: number;
}): SpeechSyncPlan {
  const { level, clipTime, dt } = input;
  const duration = SPEAKING_CLIP_DURATION;
  let phase = input.phase % duration;
  if (phase < 0) phase += duration;

  if (level <= SPEECH_SYNC_SILENCE_FLOOR) {
    // (a) Silence: park on the nearest closed frame and hold
    // the phase there, so speech resumes from a shut mouth.
    const holdAt = nearestClosedClipTime(phase);
    return { holdAt, rate: 1, seekTo: null, phase: holdAt };
  }

  // (b) Speech: the phase advances at the energy's pace, and
  // (c) the element is steered to it — rate alone inside the
  // drift bound, a re-seat beyond it.
  const energy = speechSyncEnergy(level);
  const pace = speechSyncRate(energy);
  phase = (phase + Math.max(0, dt) * pace) % duration;
  let drift = phase - clipTime;
  if (drift > duration / 2) drift -= duration;
  if (drift < -duration / 2) drift += duration;
  if (Math.abs(drift) > SPEECH_SYNC_RESEAT_DRIFT) {
    return { holdAt: null, rate: pace, seekTo: phase, phase };
  }
  const steered = Math.max(0.5, Math.min(1.6, pace * (1 + drift * 1.5)));
  return { holdAt: null, rate: steered, seekTo: null, phase };
}
