/**
 * OSIRIS'S CAMERA — the law and the plain data (owner orders
 * 2026-12-01). Osiris controls this machine's camera — the
 * room's USB webcam (a Logitech C920 on this PC). THE HARDWARE
 * TRUTH, stated once and never dressed up: the C920 is a FIXED
 * camera. It has no motors; it cannot physically pan or tilt.
 * (Its UVC descriptor lists digital pan/tilt/zoom crops, and
 * the browser's camera API does not expose even those.) So
 * Osiris moves the VIEW, never the device: he wakes the eye,
 * finds the Captain's face in it (the bundled FaceLandmarker —
 * local, offline), and keeps him framed by moving and zooming
 * the view itself. "Looks for him, and looks at him" is view
 * motion, and the camera window says so on its face.
 *
 * THE WAKE: "Osiris awaken" — heard through the stage's mic
 * path or typed, the same command chain as everything — wakes
 * the camera, and Osiris speaks the wake line as he looks for
 * the Captain.
 *
 * GOING DARK — the Captain's standing privacy mode, honored
 * exactly (his power-words record): "I'm going dark" stops the
 * camera capturing him and purges his appearance from it. The
 * camera keeps NO history by design — frames are read in
 * memory only, never recorded, never stored, never sent — and
 * the dark purges even the live framing state. He is not
 * interrupted: no reply is spoken when the dark falls or
 * lifts. The ONLY break is an emergency for Khadija or the
 * business, which reaches him through the stage's own alert
 * path, not this camera. "Wake up" ends the dark — and the
 * wake phrase "Osiris awaken" does NOT: the dark ends on its
 * own word alone. Perimeter and security watch outside his
 * room are separate systems; none of this touches them.
 *
 * PERMISSION: the camera is Osiris's. Montu may be extended
 * permission only when the Captain says so (the window's
 * toggle is his word, in the room) — cameraWatchers is the
 * whole rule.
 *
 * THE ANSWER IN MOTION: when Osiris speaks a reply that leads
 * with yes, his head nods; a reply that leads with no, it
 * shakes (replyGesture → the look layer). Words and motion
 * agree, or the motion does not happen.
 */

export type CameraMode = "asleep" | "awake" | "dark";

export type CameraPhrase = "awaken" | "going-dark" | "wake-up";

/** The seat's spoken line when the wake phrase wakes its eye
 *  (reworded 2026-12-14 to the working frame — the seat, not
 *  a named god of the old order). */
export const OSIRIS_WAKE_LINE =
  "I am awake, Zero. The eye of the seat is open, and I am looking for you.";

/** The camera phrases in a line of speech or typing, if any. */
export function cameraPhraseFor(text: string): CameraPhrase | null {
  const t = text.toLowerCase();
  if (/\bgoing\s+dark\b/.test(t)) return "going-dark";
  if (/\bosiris[\s,]+awaken\b/.test(t) || t.trim() === "awaken") return "awaken";
  if (/\bwake\s+up\b/.test(t)) return "wake-up";
  return null;
}

export interface CameraTransition {
  mode: CameraMode;
  priorMode: CameraMode;
  /** True when the phrase was the camera's to answer. */
  consumed: boolean;
}

/**
 * The mode machine. Going dark remembers the mode it fell
 * from; "wake up" restores exactly that, and is consumed ONLY
 * while dark (outside the dark it is not the camera's word and
 * falls through to whatever else the stage does with it). The
 * wake phrase wakes from sleep — and never breaks the dark.
 */
export function transitionCamera(
  mode: CameraMode,
  priorMode: CameraMode,
  phrase: CameraPhrase,
): CameraTransition {
  switch (phrase) {
    case "going-dark":
      return mode === "dark"
        ? { mode, priorMode, consumed: true }
        : { mode: "dark", priorMode: mode, consumed: true };
    case "wake-up":
      return mode === "dark"
        ? { mode: priorMode, priorMode, consumed: true }
        : { mode, priorMode, consumed: false };
    case "awaken":
      return mode === "dark"
        ? { mode, priorMode, consumed: true }
        : { mode: "awake", priorMode, consumed: true };
  }
}

/** Who may watch through Osiris's camera — Osiris, and Montu only by extension. */
export function cameraWatchers(
  montuExtended: boolean,
): readonly ("osiris" | "montu")[] {
  return montuExtended ? ["osiris", "montu"] : ["osiris"];
}

/**
 * The answer in motion: a reply leading with yes nods; a reply
 * leading with no shakes; anything else carries no gesture —
 * the motion never invents an answer the words did not give.
 */
export function replyGesture(text: string): "nod" | "shake" | null {
  const t = text.trim().toLowerCase();
  if (/^(yes|yeah|yep|affirmative)\b/.test(t)) return "nod";
  if (/^(no|nope|negative)\b/.test(t)) return "shake";
  return null;
}

/** A face in the view, in mirrored display coordinates (0..1). */
export interface FaceFrame {
  cx: number;
  cy: number;
  /** The face's width as a fraction of the view's width. */
  w: number;
}

export interface Framing {
  scale: number;
  /** transform-origin, percent — the face's own center. */
  originX: number;
  originY: number;
  /** Translation in px that carries the face to the view's center. */
  tx: number;
  ty: number;
}

/**
 * The digital framing that "looks at him": zoom toward the
 * face (its width toward ~42% of the view, capped) around the
 * face's own center, then carry that center to the view's
 * center. No face: the identity framing — the whole room,
 * unmoving. This is VIEW motion only; the device never moves.
 */
export function framingFor(
  face: FaceFrame | null,
  frameW: number,
  frameH: number,
): Framing {
  if (!face) return { scale: 1, originX: 50, originY: 50, tx: 0, ty: 0 };
  const scale = Math.min(2.6, Math.max(1, 0.42 / Math.max(0.05, face.w)));
  return {
    scale,
    originX: face.cx * 100,
    originY: face.cy * 100,
    tx: (0.5 - face.cx) * frameW,
    ty: (0.5 - face.cy) * frameH,
  };
}
