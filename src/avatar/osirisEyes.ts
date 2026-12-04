/**
 * OSIRIS'S EYE EFFECTS (owner order 2026-12-01): two states
 * stand over his natural eyes, and only two —
 *
 * - BATTLE / READY: while he is in battle mode ("ready to get
 *   it cracking"), his eyes turn DEEP SUPER RED.
 * - PROCESSING: while he is processing information at speed
 *   (the bridge's THINKING), matrix code rains down INSIDE his
 *   eyes until he returns to normal.
 *
 * Normal state is untouched: his natural eyes and the blinking
 * the Captain loves, exactly as his clips carry them. The
 * effects stand on his GROUNDED pupil centers — the same
 * measured seats as his pupil displays (binaryBlink.ts:
 * OSIRIS_PUPIL_CENTERS, grounded on his still at (41.5, 45.2)
 * and (58.4, 45.2)) — inside the eye, nowhere else. Battle
 * outranks processing: the ready mode's signature holds while
 * it stands. This module is the plain data; OsirisEyeEffects
 * paints it, and reduced motion is honored there (the rain
 * stands as one still frame; the red is a color, not a
 * motion).
 */
import { OSIRIS_PUPIL_CENTERS } from "./binaryBlink";

export type OsirisEyeMode = "battle" | "processing" | "normal";

/** His pupils' grounded centers, in percent of his face. */
export const OSIRIS_EYE_CENTERS = OSIRIS_PUPIL_CENTERS.byte;

/**
 * The eye display's size, in percent of his face — a shade
 * over his measured eye opening (6.8 × 4.0, OSIRIS_FEATURES),
 * so the effect fills the eye it stands in.
 */
export const OSIRIS_EYE_DISPLAY = { w: 8, h: 5.5 } as const;

/** Which effect stands, from his real signals — battle first. */
export function osirisEyeMode(signals: {
  battleReady: boolean;
  processing: boolean;
}): OsirisEyeMode {
  if (signals.battleReady) return "battle";
  if (signals.processing) return "processing";
  return "normal";
}
