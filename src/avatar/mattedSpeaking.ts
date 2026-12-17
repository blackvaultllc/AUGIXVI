/**
 * THE SPEAKING SHEETS — geometry of the sprite sheets the
 * seat's canvas drive lays over the live rain.
 *
 * THE SHADOW FORM'S ONE FRAME (owner orders 2026-12-14
 * 16:09 CST — no shake when he talks; the figure stands
 * in the matrix): the SEAT's sheets no longer carry a
 * talking clip's 250 frames. They carry the shadow
 * figure's ONE matted standing frame
 * (public/seat-shadow-presence/, 1120x2240) at the seat
 * frame size below — every cell of every sheet is that
 * same frame, so while he speaks the picture itself
 * stands perfectly steady and the mouth light in the
 * shadow does the talking (the living layer's law,
 * AugiePresence.tsx). The canvas drive and the speech
 * sync stand exactly as they were — speechSync.ts still
 * decides the phase, this module only names the frames —
 * the phase now advances over identical frames, which is
 * the point: nothing in the picture can shake.
 *
 * THE SEAT FRAME is 384x768 — the shadow figure's own 1:2
 * measure. The canvas carries this size; CSS gives it the
 * face's box.
 *
 * THE LEGACY GEOMETRY (384x658) stands below it,
 * untouched: K30's cybernetic set (k30CyberPresence.ts,
 * KingZeroPresence.tsx) rides sheets packed at that
 * measure and reads them through this same module — its
 * frames, its geometry, and its road are not the seat's
 * to change.
 *
 * HISTORY (the road here): the seat's sheets first
 * carried speaking.mp4's 250 frames, cut out of their
 * black ground (owner order 2026-12-11 ~10:00 CST, the
 * command deck format) at the legacy measure, the
 * figure's own pixels untouched, steered by the same
 * sync. That clip — and the symbol form's whole set —
 * stands whole in the construct's keeping as record,
 * unrendered from the seat's face.
 *
 * THE OWNER'S OWN HEAD (owner order, voice call 2026-12-15):
 * the sheets now carry the owner-head speaking clip's 250
 * frames — re-animated from the owner's own head's master
 * on the same image-to-video road, matted out of their
 * black ground at the seat's measure below, real frames,
 * the figure's own pixels, steered by the same sync. They
 * live in public/seat-live-v3/; the recolored sheets in
 * public/seat-live/ stand whole on disk as the road back.
 *
 * REVERSED (owner order 2026-12-16): the owner's picture
 * is removed and wiped on his direct word, and the sheets
 * read public/seat-live/ again — the recolored K30 set.
 */
export const SPEAKING_SHEET_URLS: readonly string[] = [
  // THE RECOLORED K30 SET (restored by owner order
  // 2026-12-16, reversing the owner-head set of 2026-12-15,
  // which he ordered wiped): the sheets the seat's canvas
  // lays down are the LIVE set in public/seat-live/. The
  // preserved sheets in public/augie-presence/matted/
  // stand byte-untouched.
  "/seat-live/speaking-sheet-0.webp",
  "/seat-live/speaking-sheet-1.webp",
  "/seat-live/speaking-sheet-2.webp",
  "/seat-live/speaking-sheet-3.webp",
  "/seat-live/speaking-sheet-4.webp",
];

/** The seat's frame — the restored K30 form's own measure
 *  (the original matted sheets, 384x658). */
export const SEAT_SPEAKING_FRAME_WIDTH = 384;
export const SEAT_SPEAKING_FRAME_HEIGHT = 658;

/** The legacy frame (the K30 cyber set's measure — untouched). */
export const SPEAKING_FRAME_WIDTH = 384;
export const SPEAKING_FRAME_HEIGHT = 658;
export const SPEAKING_SHEET_COLUMNS = 10;
export const SPEAKING_SHEET_FRAMES = 50;

/**
 * The sheet index and source rect for a clip frame, at the
 * caller's frame measure. The seat passes its own measure;
 * the legacy callers (K30) ride the defaults, exactly as
 * they always have.
 */
export function speakingFrameSource(
  frame: number,
  frameWidth: number = SPEAKING_FRAME_WIDTH,
  frameHeight: number = SPEAKING_FRAME_HEIGHT,
): {
  sheet: number;
  sx: number;
  sy: number;
} {
  const sheet = Math.floor(frame / SPEAKING_SHEET_FRAMES);
  const idx = frame % SPEAKING_SHEET_FRAMES;
  return {
    sheet,
    sx: (idx % SPEAKING_SHEET_COLUMNS) * frameWidth,
    sy: Math.floor(idx / SPEAKING_SHEET_COLUMNS) * frameHeight,
  };
}
