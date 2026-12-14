/**
 * THE SPEAKING FACE'S MOUTH, MEASURED — now the shadow
 * form's resting ember (owner orders 2026-12-14 16:09 CST
 * — no shake when he talks; the figure stands in the
 * matrix).
 *
 * The seat's speaking face is the shadow figure's ONE
 * standing frame (mattedSpeaking.ts): there is no talking
 * clip anymore, so there are no open and closed mouths to
 * steer between. What this profile honestly records is
 * the still frame's own mouth measure — the ember
 * smoldering in the hood's void, read off the shipped
 * asset itself the same way the clip's openness was read
 * in its day: the glow mass inside the mouth box (the
 * void's center line at the ember's heart, 0.478 / 0.243
 * of the 1120x2240 asset), normalized — 0.03, a resting
 * ember, on every one of the 250 frames, because every
 * frame is the same frame. The speech-sync drive
 * (speechSync.ts) reads this profile as it always has:
 * every frame stands under its closed threshold, so a
 * silent gap parks the phase at once, and while speech
 * sounds the phase advances over identical frames — the
 * picture cannot move, and the mouth LIGHT in the shadow
 * (AugiePresence's living layer) does the talking. That
 * is the order: the figure stands steady; the light
 * speaks.
 *
 * HISTORY: this table first held speaking.mp4's mouth
 * openness, frame by frame, measured off that clip
 * (2026-12-11, from the 7e2bdb9 clip, 448x768, 25fps,
 * 250 frames — 0 = its closed resting mouth, 1 = its
 * widest frame). The clip stands whole in the construct's
 * keeping as record. If a talking clip ever returns to
 * this seat, this table must be re-measured with it.
 */
export const SPEAKING_CLIP_FPS = 25;
export const SPEAKING_CLIP_FRAMES = 250;
export const SPEAKING_CLIP_DURATION = SPEAKING_CLIP_FRAMES / SPEAKING_CLIP_FPS;

export const SPEAKING_CLIP_OPENNESS: readonly number[] = [
  0.03, 0.03, 0.03, 0.03, 0.03, 0.03, 0.03, 0.03, 0.03, 0.03,
  0.03, 0.03, 0.03, 0.03, 0.03, 0.03, 0.03, 0.03, 0.03, 0.03,
  0.03, 0.03, 0.03, 0.03, 0.03, 0.03, 0.03, 0.03, 0.03, 0.03,
  0.03, 0.03, 0.03, 0.03, 0.03, 0.03, 0.03, 0.03, 0.03, 0.03,
  0.03, 0.03, 0.03, 0.03, 0.03, 0.03, 0.03, 0.03, 0.03, 0.03,
  0.03, 0.03, 0.03, 0.03, 0.03, 0.03, 0.03, 0.03, 0.03, 0.03,
  0.03, 0.03, 0.03, 0.03, 0.03, 0.03, 0.03, 0.03, 0.03, 0.03,
  0.03, 0.03, 0.03, 0.03, 0.03, 0.03, 0.03, 0.03, 0.03, 0.03,
  0.03, 0.03, 0.03, 0.03, 0.03, 0.03, 0.03, 0.03, 0.03, 0.03,
  0.03, 0.03, 0.03, 0.03, 0.03, 0.03, 0.03, 0.03, 0.03, 0.03,
  0.03, 0.03, 0.03, 0.03, 0.03, 0.03, 0.03, 0.03, 0.03, 0.03,
  0.03, 0.03, 0.03, 0.03, 0.03, 0.03, 0.03, 0.03, 0.03, 0.03,
  0.03, 0.03, 0.03, 0.03, 0.03, 0.03, 0.03, 0.03, 0.03, 0.03,
  0.03, 0.03, 0.03, 0.03, 0.03, 0.03, 0.03, 0.03, 0.03, 0.03,
  0.03, 0.03, 0.03, 0.03, 0.03, 0.03, 0.03, 0.03, 0.03, 0.03,
  0.03, 0.03, 0.03, 0.03, 0.03, 0.03, 0.03, 0.03, 0.03, 0.03,
  0.03, 0.03, 0.03, 0.03, 0.03, 0.03, 0.03, 0.03, 0.03, 0.03,
  0.03, 0.03, 0.03, 0.03, 0.03, 0.03, 0.03, 0.03, 0.03, 0.03,
  0.03, 0.03, 0.03, 0.03, 0.03, 0.03, 0.03, 0.03, 0.03, 0.03,
  0.03, 0.03, 0.03, 0.03, 0.03, 0.03, 0.03, 0.03, 0.03, 0.03,
  0.03, 0.03, 0.03, 0.03, 0.03, 0.03, 0.03, 0.03, 0.03, 0.03,
  0.03, 0.03, 0.03, 0.03, 0.03, 0.03, 0.03, 0.03, 0.03, 0.03,
  0.03, 0.03, 0.03, 0.03, 0.03, 0.03, 0.03, 0.03, 0.03, 0.03,
  0.03, 0.03, 0.03, 0.03, 0.03, 0.03, 0.03, 0.03, 0.03, 0.03,
  0.03, 0.03, 0.03, 0.03, 0.03, 0.03, 0.03, 0.03, 0.03, 0.03,
];
