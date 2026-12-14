/**
 * THE MATTED SPEAKING CLIP — geometry of the sprite sheets
 * (owner order 2026-12-11 ~10:00 CST, the command deck
 * format): speaking.mp4's 250 frames, cut out of their black
 * ground (the figure's own pixels untouched — only the
 * ground became alpha) and packed into five sheets of fifty,
 * so the seat's canvas drive can lay any frame over the live
 * rain inside his container and steer it with the speech
 * sync exactly as it steered the video (speechSync.ts's plan
 * decides; this module only names the frames).
 *
 * Frame size is the sheets' own: 384×658 (the clip's 448×768
 * at the measure the sheets were cut). The canvas carries
 * this size; CSS gives it the face's box.
 */
export const SPEAKING_SHEET_URLS: readonly string[] = [
  "/seat-symbol-presence/matted/speaking-sheet-0.webp",
  "/seat-symbol-presence/matted/speaking-sheet-1.webp",
  "/seat-symbol-presence/matted/speaking-sheet-2.webp",
  "/seat-symbol-presence/matted/speaking-sheet-3.webp",
  "/seat-symbol-presence/matted/speaking-sheet-4.webp",
];

export const SPEAKING_FRAME_WIDTH = 384;
export const SPEAKING_FRAME_HEIGHT = 658;
export const SPEAKING_SHEET_COLUMNS = 10;
export const SPEAKING_SHEET_FRAMES = 50;

/** The sheet index and source rect for a clip frame. */
export function speakingFrameSource(frame: number): {
  sheet: number;
  sx: number;
  sy: number;
} {
  const sheet = Math.floor(frame / SPEAKING_SHEET_FRAMES);
  const idx = frame % SPEAKING_SHEET_FRAMES;
  return {
    sheet,
    sx: (idx % SPEAKING_SHEET_COLUMNS) * SPEAKING_FRAME_WIDTH,
    sy: Math.floor(idx / SPEAKING_SHEET_COLUMNS) * SPEAKING_FRAME_HEIGHT,
  };
}
