/**
 * THE SPEAKING CLIP'S OWN MOUTH, MEASURED (owner verdict
 * 2026-12-11 ~06:59 CST — the talking face "opens great, just
 * needs to sync more when he is talking"): speaking.mp4's
 * mouth openness, frame by frame, measured off the shipped
 * clip itself (the dark-interior mass inside the mouth box,
 * normalized across the clip's own range: 0 = its closed
 * resting mouth, 1 = its widest frame). The speech-sync drive
 * (speechSync.ts) reads this profile to know which frames are
 * the closed ones a silent gap must hold, and how open the
 * frame under its phase stands. Measured 2026-12-11 from the
 * 7e2bdb9 clip (448x768, 25fps, 250 frames) — if the clip is
 * ever regenerated, this table must be re-measured with it.
 */
export const SPEAKING_CLIP_FPS = 25;
export const SPEAKING_CLIP_FRAMES = 250;
export const SPEAKING_CLIP_DURATION = SPEAKING_CLIP_FRAMES / SPEAKING_CLIP_FPS;

export const SPEAKING_CLIP_OPENNESS: readonly number[] = [
  0.00, 0.00, 0.00, 0.03, 0.07, 0.11, 0.18, 0.18, 0.20, 0.21,
  0.22, 0.23, 0.24, 0.19, 0.22, 0.18, 0.05, 0.10, 0.25, 0.45,
  0.54, 0.61, 0.74, 0.84, 0.87, 0.90, 0.91, 0.90, 0.88, 0.91,
  0.90, 0.99, 1.00, 1.00, 1.00, 1.00, 1.00, 1.00, 0.89, 0.85,
  0.76, 0.34, 0.31, 0.54, 0.72, 0.78, 0.70, 0.59, 0.51, 0.52,
  0.48, 0.44, 0.32, 0.23, 0.18, 0.18, 0.15, 0.12, 0.15, 0.19,
  0.21, 0.21, 0.20, 0.20, 0.20, 0.23, 0.21, 0.21, 0.21, 0.21,
  0.21, 0.23, 0.21, 0.24, 0.26, 0.27, 0.28, 0.29, 0.31, 0.32,
  0.34, 0.32, 0.23, 0.23, 0.22, 0.24, 0.24, 0.24, 0.25, 0.24,
  0.49, 0.69, 0.57, 0.51, 0.49, 0.52, 0.66, 0.84, 0.90, 0.90,
  0.79, 0.65, 0.35, 0.20, 0.14, 0.15, 0.45, 0.63, 0.71, 0.75,
  0.75, 0.73, 0.73, 0.69, 0.69, 0.76, 0.71, 0.62, 0.53, 0.51,
  0.48, 0.41, 0.41, 0.44, 0.48, 0.47, 0.42, 0.33, 0.25, 0.22,
  0.19, 0.22, 0.18, 0.12, 0.05, 0.03, 0.00, 0.00, 0.00, 0.01,
  0.02, 0.05, 0.14, 0.20, 0.20, 0.20, 0.15, 0.15, 0.14, 0.19,
  0.16, 0.18, 0.20, 0.19, 0.22, 0.24, 0.25, 0.23, 0.23, 0.29,
  0.30, 0.31, 0.32, 0.32, 0.26, 0.27, 0.29, 0.27, 0.29, 0.30,
  0.46, 0.59, 0.77, 0.92, 0.87, 0.80, 0.77, 0.73, 0.64, 0.67,
  0.78, 0.86, 0.93, 0.97, 0.94, 0.83, 0.73, 0.73, 0.69, 0.60,
  0.57, 0.65, 0.45, 0.22, 0.14, 0.12, 0.10, 0.13, 0.27, 0.49,
  0.55, 0.51, 0.43, 0.36, 0.33, 0.36, 0.33, 0.30, 0.23, 0.20,
  0.20, 0.10, 0.10, 0.03, 0.05, 0.11, 0.15, 0.16, 0.12, 0.13,
  0.15, 0.17, 0.19, 0.22, 0.25, 0.26, 0.24, 0.24, 0.24, 0.24,
  0.23, 0.23, 0.23, 0.23, 0.23, 0.23, 0.23, 0.23, 0.23, 0.23,
  0.23, 0.23, 0.23, 0.23, 0.23, 0.23, 0.23, 0.23, 0.23, 0.23,
];
