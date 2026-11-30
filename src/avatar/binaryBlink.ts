/**
 * THE BINARY BLINK — ANUBIS'S EYES (owner order 2026-11-27
 * ~23:10 CST): "Take that stupid blink away because you can't
 * get it right and have his eyes shine gold... they to blink
 * his eyes will show binary in it for a second in both eyes
 * eight characters very small won't go over his skin or his
 * creation just right inside his eyes real quick and then that
 * would be the way that he blinks."
 *
 * The lid rig is GONE from Anubis (LivingPortrait renders no
 * lids for him): the phased gold lids read thick and blinked
 * from the eyebrows, and the fix ordered the same morning was
 * never built — this order supersedes that whole approach.
 * What stands instead, in this module's plain data:
 *
 * - THE SHINE: at rest his eyes shine gold — a gold light
 *   clipped to the eye openings themselves (rendered in
 *   LivingPortrait from the rects below).
 * - THE BLINK: one byte — eight characters, 0s and 1s —
 *   flashes inside BOTH eyes at once, the same byte in each,
 *   for about a second, then is gone. The flash is clipped
 *   strictly inside the eye openings: it never touches his
 *   skin, his fur, or any other part of the portrait.
 * - THE CADENCE: his own — the blink interval of his motion
 *   profile (godMotion.ts, blinkIntervalMs), irregular like a
 *   real face's, with the rig's occasional double blink. The
 *   timing lives in LivingPortrait's hook; the byte and the
 *   geometry live here, unit-testable per the repo's rules.
 *
 * CALIBRATION — READ BEFORE TOUCHING THE NUMBERS: the eye
 * rects below are calibrated to THIS portrait
 * (public/anubis-presence/face.webp, Khadija's chosen face).
 * They are the measured eye OPENINGS from LivingPortrait's
 * feature-map record (visual grounding on the shipped file,
 * 2026-11-22): the eyes span x 39.0–45.5 / 54.3–61.0,
 * y 37.3–42.0 — openings ≈6.6×4.5 percent of the face, centers
 * (42.3, 39.6) and (57.7, 39.8). The feature map's eyeW/eyeH
 * (7.4×4.8) are the old LID's size — a shade LARGER than the
 * opening, on purpose for a lid. The blink must stay INSIDE
 * the eye, so it is sized to the opening, never the lid. If
 * the portrait file is ever replaced, these numbers must be
 * re-measured against the new face or the byte will sit off
 * his eyes.
 */

/** How long one byte stands in his eyes — "for a second". */
export const BINARY_BLINK_FLASH_MS = 1000;

/** One blink's byte: eight characters, each a 0 or a 1 drawn
 *  from the given random source (injected for the tests). */
export function blinkByte(random: () => number): string {
  let byte = "";
  for (let i = 0; i < 8; i += 1) {
    byte += random() >= 0.5 ? "1" : "0";
  }
  return byte;
}

/**
 * THE PUPIL-STRICT PROMOTION (owner correction in the
 * sandbox, 2026-11-28, superseding the opening-wide byte
 * above FOR THE MAIN STAGE'S ANUBIS): "when eyes blink I see
 * the binary coming off of his eyes a little bit touching
 * the skin and it should be inside of his pupils." The
 * sandbox's approved living portrait — the treatment he
 * ordered onto this stage — flashes FOUR bits inside each
 * eyeball, each eye rolling its OWN bits, on small ellipse
 * displays centered dead on the measured pupils, the digits
 * smaller than the pupil with a softened glow. The byte
 * above stays as the record of the first design; what his
 * blink renders now is the nibble pair below.
 */

/** One eye's blink: four characters, each a 0 or a 1 drawn
 *  from the given random source (injected for the tests). */
export function blinkNibble(random: () => number): string {
  let bits = "";
  for (let i = 0; i < 4; i += 1) {
    bits += random() >= 0.5 ? "1" : "0";
  }
  return bits;
}

/** One blink's pair — the left eye's four bits and the right
 *  eye's four bits, rolled one after the other from the same
 *  source: two separate rolls, never one string shown twice. */
export function blinkNibbles(random: () => number): { left: string; right: string } {
  return { left: blinkNibble(random), right: blinkNibble(random) };
}

/**
 * THE PUPIL DISPLAYS — CALIBRATION, READ BEFORE TOUCHING:
 * measured on THIS portrait in the sandbox's pupil-strict
 * pass (visual grounding on the shipped face.webp, the same
 * file this stage renders). The SHINE displays are 5.2% wide
 * (aspect 1.6) centered on the iris centers (42.7, 39.3) and
 * (57.5, 39.3) — re-measured 2026-11-30, the irises' boxes
 * center at (42.5, 39.3) and (57.8, 39.3): the shine seats
 * stand. The BYTE displays are 3.3% wide (aspect 1.7)
 * centered dead on the measured pupils — smaller than the
 * shine displays they stand in, so the digits live inside
 * the dark of the eye and nowhere else: nothing across the
 * whole eye, nothing on the nose, nothing touching the
 * skin. Both displays sit strictly inside the old lid
 * footprint (the tests pin it). If the portrait file is
 * ever replaced, re-measure all four centers against the
 * new face.
 *
 * RE-MEASURED 2026-11-30 (owner defect the same morning:
 * "it's not in the middle of his pupil — it keeps showing
 * like off of his face"): the sandbox pass had seated the
 * byte displays at (40.3, 39.5) / (57.2, 39.5) — two fresh
 * grounding passes on the shipped file (points, then boxes)
 * put the pupils at (42.1, 39.4) / (58.0, 39.4), boxes
 * x 41.7–43.6 / 56.8–58.8, y 38.4–40.2, centers
 * (42.7, 39.3) / (57.8, 39.3). The old left seat sat 2.1
 * percent of the face off its pupil — the display barely
 * reached the pupil it was meant to stand in. The seats
 * below are the re-measured centers, the two passes
 * averaged: (42.4, 39.4) and (57.9, 39.4).
 */
export const PUPIL_SHINE_CENTERS = {
  left: { x: 42.7, y: 39.3 },
  right: { x: 57.5, y: 39.3 },
} as const;
export const PUPIL_SHINE_W = 5.2;
export const PUPIL_SHINE_H = PUPIL_SHINE_W / 1.6;

export const PUPIL_BYTE_CENTERS = {
  left: { x: 42.4, y: 39.4 },
  right: { x: 57.9, y: 39.4 },
} as const;
export const PUPIL_BYTE_W = 3.3;
export const PUPIL_BYTE_H = PUPIL_BYTE_W / 1.7;

/** The shine displays — a soft gold light standing on each
 *  iris, the size and seat the sandbox approved. */
export function pupilShineRects(): { left: EyeRect; right: EyeRect } {
  return {
    left: rectFor(PUPIL_SHINE_CENTERS.left, PUPIL_SHINE_W, PUPIL_SHINE_H),
    right: rectFor(PUPIL_SHINE_CENTERS.right, PUPIL_SHINE_W, PUPIL_SHINE_H),
  };
}

/** The byte displays — four bits inside each pupil, clipped
 *  to a small ellipse centered on the pupil itself. */
export function pupilByteRects(): { left: EyeRect; right: EyeRect } {
  return {
    left: rectFor(PUPIL_BYTE_CENTERS.left, PUPIL_BYTE_W, PUPIL_BYTE_H),
    right: rectFor(PUPIL_BYTE_CENTERS.right, PUPIL_BYTE_W, PUPIL_BYTE_H),
  };
}

/**
 * THE BITS RIDE THE GAZE (owner defect 2026-11-30, the other
 * half): his pupils TRAVEL with his gaze — the gaze layer
 * slides the eye's own pixels inside the socket (godMotion
 * waypoints, up to ~0.76 × 0.52 percent of the face for
 * Anubis) — so a display seated dead on the RESTING pupil
 * still misses the pupil whenever he is looking anywhere but
 * dead center. The bits now shift by the SAME offset the
 * gaze gives the pupil, expressed as a percent of the
 * DISPLAY's own size, because a CSS translate percent is
 * relative to the translated element itself. LivingPortrait
 * applies the shift to the bits' svg INSIDE the clipped
 * display span — the digits ride to the pupil, and the
 * display's clip still keeps every pixel off his skin.
 */
export function blinkGazeShift(
  rect: EyeRect,
  gaze: { x: number; y: number },
): { xPct: number; yPct: number } {
  return {
    xPct: rect.width > 0 ? (gaze.x / rect.width) * 100 : 0,
    yPct: rect.height > 0 ? (gaze.y / rect.height) * 100 : 0,
  };
}

/** The structural slice of a face's feature map this module
 *  reads — the eye centers and sizes in percent of the face. */
export interface EyeMap {
  leftEye: { x: number; y: number };
  rightEye: { x: number; y: number };
  /** The old lid's size — a shade larger than the opening. */
  eyeW: number;
  eyeH: number;
  /**
   * The eye OPENING's own size, measured on the portrait —
   * what the shine and the byte are clipped to. A map without
   * a measured opening falls back to the lid size (no face
   * but Anubis's runs the binary blink today, and his map
   * carries the measurement).
   */
  eyeOpenW?: number;
  eyeOpenH?: number;
}

/** A rect in percent of the face: left/top corner + size. */
export interface EyeRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

function rectFor(eye: { x: number; y: number }, width: number, height: number): EyeRect {
  return {
    left: eye.x - width / 2,
    top: eye.y - height / 2,
    width,
    height,
  };
}

/**
 * The two eye-opening rects the shine and the byte stand in —
 * centered on the measured eye centers, sized to the measured
 * openings, strictly inside the old lids' footprint.
 */
export function eyeOpeningRects(map: EyeMap): { left: EyeRect; right: EyeRect } {
  const width = map.eyeOpenW ?? map.eyeW;
  const height = map.eyeOpenH ?? map.eyeH;
  return {
    left: rectFor(map.leftEye, width, height),
    right: rectFor(map.rightEye, width, height),
  };
}
