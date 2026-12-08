/**
 * THE SANDBOX MATRIX — the model (owner order 2026-12-07
 * 13:17 CST, spelled out slowly on the call because the last
 * build used the wrong Matrix): the rain he approved in the
 * Matrix Rain Sandbox (~/workspace/ts-spaces/matrix-rain-sandbox)
 * is THE Matrix of the construct — the login background, the
 * stage background, and the rain inside the Command Deck's
 * Osiris box. This module is that rain's plain-data half,
 * ported from the sandbox's own code, value for value: the
 * glyph set (halfwidth katakana + binary, binary weighted
 * heavy), the gold and red columns (gold leads, red the
 * accent at 38%), the near-white glowing heads, and HIS CODE
 * riding inside the streams — a column in word mode spells
 * its word letter by letter as it falls, so the word reads
 * top-to-bottom in the glowing trail: IEM, HEKA, ZERO, ONE,
 * OSIRIS, ANUBIS, MAAT, KING ZERO, and now and then the full
 * creed. Not the pure-0/1 wall, not a fresh invention — the
 * sandbox rain itself, carried into the construct.
 *
 * The painter is SandboxRain.tsx; this file only holds the
 * sandbox's numbers and the column math, so both are
 * unit-testable (repo rule). The rain carries no readings
 * and claims no data — it is dress, the foundation made
 * visible.
 */

/** The sandbox's glyph set: halfwidth katakana, as it stands in the sandbox. */
export const SANDBOX_KATAKANA =
  "ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄﾅﾆﾇﾈﾉﾊﾋﾌﾍﾎﾏﾐﾑﾒﾓﾔﾕﾖﾗﾘﾙﾚﾛﾜﾝﾊﾐﾋｰｳｼﾅﾓﾆｻﾜﾂｵﾘｱﾎﾃﾏｹﾒｴｶｷﾑﾕﾗｾﾈｽﾀﾇﾎﾍ";

/** The sandbox's binary string — doubled in the set, so binary reads from far away. */
export const SANDBOX_BINARY = "01010100110101";

/** Every glyph the sandbox rain can fall: katakana + binary + binary. */
export const SANDBOX_GLYPHS = SANDBOX_KATAKANA + SANDBOX_BINARY + SANDBOX_BINARY;

/** His words, riding inside the falling streams (the sandbox's own list). */
export const SANDBOX_CODE_WORDS: readonly string[] = [
  "IEM",
  "HEKA",
  "ZERO",
  "ONE",
  "OSIRIS",
  "ANUBIS",
  "MAAT",
  "KING ZERO",
  "KING",
  "ZERO",
  "TIME",
  "IS",
  "EVERYTHING",
  "AND",
  "TIME",
];

/** The full creed — a whole stream spells it, now and then. */
export const SANDBOX_CREED = "TIME IS EVERYTHING AND EVERYTHING IS TIME";

/** ~1 in 3 streams carries his code; the rest stay binary/katakana. */
export const SANDBOX_TOKEN_CHANCE = 0.34;

/**
 * THE PHONE TRIM (owner order 2026-12-08: the stage on his
 * iPhone "was running just a little rough" — take away what
 * the phone does not need so it moves smoother). The rain
 * itself does not change — same glyphs, same palettes, same
 * speeds, the same streams. What changes is only how hard a
 * PHONE works to paint it: a phone viewport caps the canvas
 * backing at devicePixelRatio 1 (a phone's 2–3x backing is
 * 4–9x the pixels for the same rain — the sandbox he approved
 * paints at CSS measure, and the rain reads identical), and
 * paints at most every ~33ms (the streams advance by elapsed
 * time, so the fall keeps its true speed, sampled at 30Hz).
 * Desktop keeps the standing measure (DPR up to 2, every
 * frame). Pure law, unit-tested; the painter reads it live.
 */
export function rainPhoneTrim(viewportWidth: number, coarsePointer: boolean): boolean {
  return viewportWidth <= 820 || (coarsePointer && viewportWidth <= 1024);
}

/** The canvas backing cap for this surface: 2 standing, 1 under the phone trim. */
export function rainDprCap(phoneTrim: boolean): number {
  return phoneTrim ? 1 : 2;
}

/** The phone trim's paint interval — the rain paints at most this often on a phone. */
export const RAIN_PHONE_PAINT_MS = 33;

/** Of the streams that carry a token, this share carries the full creed. */
export const SANDBOX_CREED_SHARE = 0.14;

/** Red is the accent, gold leads: 38% of columns burn red (the sandbox's share). */
export const SANDBOX_RED_SHARE = 0.38;

/** The sandbox's palettes — body rgb, head rgb, exactly as the sandbox paints them. */
export const SANDBOX_GOLD = { body: "255, 190, 10", head: "255, 244, 190" } as const;
export const SANDBOX_RED = { body: "255, 45, 45", head: "255, 210, 200" } as const;

/**
 * The sandbox's measure — FINER since the owner order of
 * 2026-12-08 ("love the matrix but the lines of code are to
 * big"): 12px, down from 21 (and the sandbox's original 34),
 * so the code falls in finer lines and more columns stand
 * across the screen. He wears bifocals; with them off he
 * likes seeing a smaller, finer matrix. The sandbox
 * artifact carries the same 12 — one rain, one measure,
 * everywhere.
 */
export const SANDBOX_FONT_SIZE = 12;

/** The sandbox's speed steps; the standing level is 3 (its "normal"). */
export const SANDBOX_SPEED_STEPS: readonly number[] = [0.3, 0.55, 0.8, 1.1, 1.5, 2.1, 2.9];
export const SANDBOX_SPEED_LEVEL = 3;

/** The sandbox's standing density: 70% of columns raining. */
export const SANDBOX_DENSITY = 0.7;

/** The token one new stream carries, or null for a plain glyph stream. */
export function pickSandboxToken(rng: () => number = Math.random): string | null {
  if (rng() >= SANDBOX_TOKEN_CHANCE) return null;
  if (rng() < SANDBOX_CREED_SHARE) return SANDBOX_CREED;
  return SANDBOX_CODE_WORDS[Math.floor(rng() * SANDBOX_CODE_WORDS.length)] ?? null;
}

/** One random glyph from the sandbox's set. */
export function sandboxGlyph(rng: () => number = Math.random): string {
  return SANDBOX_GLYPHS.charAt(Math.floor(rng() * SANDBOX_GLYPHS.length));
}

/** One falling stream of the sandbox rain. */
export interface SandboxColumn {
  /** The column's left edge, in CSS pixels. */
  x: number;
  /** The head's position, in ROWS (may be negative — the stream is entering). */
  y: number;
  /** Rows per step this stream falls, before the speed step is applied. */
  speed: number;
  /** True when this stream burns red; gold otherwise. */
  red: boolean;
  /** Whether the stream is raining at all (the density gate). */
  active: boolean;
  /** The word this stream spells as it falls, or null for glyph rain. */
  token: string | null;
  /** How far the spelling has advanced (word mode only). */
  tokPos: number;
  /** The last head row the spelling advanced on (word mode only). */
  lastRow: number;
}

/** A fresh stream entering above the surface, staggered — the sandbox's own birth. */
export function makeSandboxColumn(
  x: number,
  rng: () => number = Math.random,
  density: number = SANDBOX_DENSITY,
): SandboxColumn {
  return {
    x,
    y: rng() * -60,
    speed: 0.55 + rng() * 0.9,
    red: rng() < SANDBOX_RED_SHARE,
    active: rng() < density,
    token: pickSandboxToken(rng),
    tokPos: 0,
    lastRow: -9999,
  };
}

/**
 * The three glyphs a stream paints this frame: the bright head
 * and the two body glyphs above it. In word mode the head takes
 * the token's current letter and the trail above holds the
 * letters before it, so the word reads down the column; the
 * spelling advances one letter per new head row. In glyph mode
 * all three are fresh chance glyphs. (The sandbox's own rule,
 * carried whole.)
 */
export function sandboxColumnGlyphs(
  column: SandboxColumn,
  headRow: number,
  rng: () => number = Math.random,
): { head: string; body: string; body2: string } {
  const token = column.token;
  if (!token) {
    return { head: sandboxGlyph(rng), body: sandboxGlyph(rng), body2: sandboxGlyph(rng) };
  }
  const length = token.length;
  if (headRow !== column.lastRow) {
    column.tokPos++;
    column.lastRow = headRow;
  }
  const p = column.tokPos;
  const at = (offset: number) => token.charAt(((p + offset) % length + length) % length);
  return { head: at(0), body: at(-1), body2: at(-2) };
}

/**
 * Move one stream by this frame's fall (in rows) and bring it
 * back at the top when its trail has fully left the surface —
 * the sandbox's restart, with a fresh speed, a fresh palette
 * roll, and a fresh token. Mutates and returns the column.
 */
export function stepSandboxColumn(
  column: SandboxColumn,
  fallRows: number,
  heightPx: number,
  fontSize: number,
  rng: () => number = Math.random,
  density: number = SANDBOX_DENSITY,
): SandboxColumn {
  column.y += fallRows;
  const py = Math.floor(column.y) * fontSize;
  if (py > heightPx + fontSize * (4 + rng() * 10)) {
    column.y = rng() * -30;
    column.speed = 0.55 + rng() * 0.9;
    column.red = rng() < SANDBOX_RED_SHARE;
    column.active = rng() < density + 0.15;
    column.token = pickSandboxToken(rng);
    column.tokPos = 0;
    column.lastRow = -9999;
  }
  return column;
}

/**
 * A sleeping stream's wake chance for one frame (the sandbox's
 * rule): an inactive column rolls this each frame and starts
 * raining when the roll lands.
 */
export function sandboxWakeRoll(rng: () => number = Math.random, density: number = SANDBOX_DENSITY): boolean {
  return rng() < 0.004 * density * 10;
}
