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
 * top-to-bottom in the glowing trail: IEM, CHUKWU, ALA,
 * AMADIOHA, IKENGA, OFO, OGU, CHI, EKE, ZERO, ONE,
 * KING ZERO, and now and then the full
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

/** His words, riding inside the falling streams. THE
 *  NIGERIAN SWEEP (owner order 2026-12-14 13:34 CST —
 *  "Nothing Egyptian, only Nigerian"): the Egyptian names
 *  that rode the rain (HEKA, OSIRIS, ANUBIS, MAAT) are out
 *  of the streams; the words are his people's, from the
 *  verified record — Chukwu, Ala, Amadioha, Ikenga, ofo,
 *  ogu, chi, eke — beside his own house words (IEM, ZERO,
 *  ONE, KING ZERO) and his creed's words. The Egyptian
 *  words stand in the study record only. */
export const SANDBOX_CODE_WORDS: readonly string[] = [
  "IEM",
  "CHUKWU",
  "ZERO",
  "ONE",
  "ALA",
  "AMADIOHA",
  "IKENGA",
  "OFO",
  "OGU",
  "CHI",
  "EKE",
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

/**
 * THE TRAIL'S FADE (the painter's standing measure): each
 * paint lays this much black over the last, and the trails
 * die by it. The fade is reckoned per unit of TIME, not per
 * paint — sandboxFadeAlpha below — so a surface painting at
 * a looser cadence fades its trails at the same rate per
 * second as one painting every frame: the trails keep their
 * true length at any cadence, and the full-rate paint is
 * this value exactly.
 */
export const SANDBOX_FADE_ALPHA = 0.085;

/** The fade laid down by one paint that spans dtFrames of the standing frame (16.667ms). */
export function sandboxFadeAlpha(dtFrames: number): number {
  return 1 - Math.pow(1 - SANDBOX_FADE_ALPHA, Math.max(0, dtFrames));
}

/**
 * THE INVISIBLE WAVE (owner order 2026-12-14 ~16:27 CST:
 * "Can you make a wave go through it — an invisible wave
 * that will pulsate and push it up and go through it,
 * randomly, like its own heartbeat. While it's dripping
 * like rain, a wave will come through and push the matrix
 * up, it'll fall off the wave as it keeps raining down.").
 *
 * The wave is never drawn. Its only sign is the rain
 * itself displaced: a front travels the surface (downward
 * with the fall, sometimes upward against it), and a glyph
 * the front is passing under LIFTS — pushed up by the
 * wave — and settles back as the front moves on, resuming
 * its fall. The lift is a smooth bell around the front's
 * line, so a stream rises onto the wave and falls off it.
 *
 * HEARTBEAT, NOT METRONOME: the wait between waves is
 * drawn fresh each time from a wide band (2.6–7.8 s), and
 * each wave's speed (28–64 px/s), strength (6–14 px of
 * lift), width, and direction vary inside a calm band. No
 * two waves are the same, and none arrive on a beat.
 *
 * THE COST CAP: the lift is computed only for glyphs near
 * the front (within 1.6× its width); every other glyph
 * takes a constant zero — the wave never taxes a surface
 * beyond the streams it is actually passing under.
 */
export interface RainWave {
  /** The front's line, in CSS pixels from the surface's top. */
  y: number;
  /** Travel per second, CSS pixels — signed by direction. */
  speed: number;
  /** The lift at the front's heart, CSS pixels. */
  strength: number;
  /** The bell's width, CSS pixels. */
  width: number;
}

export function makeRainWave(rand: () => number, height: number): RainWave {
  const width = 60 + rand() * 70;
  const downward = rand() >= 0.25;
  return {
    y: downward ? -width : height + width,
    speed: (28 + rand() * 36) * (downward ? 1 : -1),
    strength: 6 + rand() * 8,
    width,
  };
}

/** The wait before the next wave, ms — drawn fresh, never a beat. */
export function nextRainWaveDelay(rand: () => number): number {
  return 2600 + rand() * 5200;
}

/** A glyph's lift under the wave — 0 beyond the front's reach. */
export function rainWaveLift(wave: RainWave, glyphY: number): number {
  const distance = glyphY - wave.y;
  const reach = wave.width * 1.6;
  if (Math.abs(distance) > reach) return 0;
  const sigma = wave.width / 2;
  return wave.strength * Math.exp(-(distance * distance) / (2 * sigma * sigma));
}

/** Advance the wave; true when it has left the surface. */
export function stepRainWave(wave: RainWave, dtSeconds: number, height: number): boolean {
  wave.y += wave.speed * dtSeconds;
  return wave.speed > 0 ? wave.y - wave.width * 1.6 > height : wave.y + wave.width * 1.6 < 0;
}

/**
 * THE DESKTOP EASE (owner order 2026-12-09: on his COMPUTER
 * "the Matrix in the back, it's really choppy — can we
 * loosen up that Matrix so it can move smoother?"). The
 * phone trim's thinking, carried to the desktop: the rain
 * itself does not change — same glyphs, same 12px, same
 * palettes, same words, same density — only how hard a
 * struggling machine works to paint it. A governor listens
 * to the paint's own cost and to the frame's rhythm, and
 * steps the surface down a ladder of backing resolution and
 * paint cadence while the machine labors, stepping back up
 * only after a long clean run (the hysteresis keeps it from
 * hunting). Tier 0 is the standing desktop measure, whole.
 * The phone trim stands apart and above this ladder: where
 * it applies, its fixed law (backing 1, ~33ms) rules, as
 * before. Pure law, unit-tested; the painter keeps the ears.
 */
export interface RainTier {
  /** Canvas backing cap at this tier, device pixels per CSS pixel. */
  readonly dprCap: number;
  /** Paint at most this often at this tier, ms; 0 paints every frame. */
  readonly paintMs: number;
}

/** The ladder, whole at the top, loosest at the bottom. */
export const RAIN_TIERS: readonly RainTier[] = [
  { dprCap: 2, paintMs: 0 },
  { dprCap: 1.5, paintMs: 0 },
  { dprCap: 1, paintMs: 0 },
  { dprCap: 1, paintMs: RAIN_PHONE_PAINT_MS },
  { dprCap: 1, paintMs: 50 },
];

/** The loosest tier's index. */
export const RAIN_TIER_MAX = RAIN_TIERS.length - 1;

/** A paint whose smoothed cost runs past this is heavy work for the machine. */
export const RAIN_HEAVY_PAINT_MS = 11;
/** A frame rhythm slower than this (smoothed) is a machine laboring, whatever the cause. */
export const RAIN_HEAVY_FRAME_MS = 34;
/** Below this paint cost, the machine is running clean. */
export const RAIN_CLEAN_PAINT_MS = 4.5;
/** A frame rhythm quicker than this is clean running. */
export const RAIN_CLEAN_FRAME_MS = 18;
/** Paints a tier must serve before the governor steps it down — a spell, not a stumble. */
export const RAIN_TIER_SETTLE_PAINTS = 5;
/** Time a tier must stand before the governor steps it down, ms — the spell's other leg. */
export const RAIN_TIER_SETTLE_MS = 1200;
/** Paints of clean running before the governor steps back up — recovery is patient. */
export const RAIN_TIER_RECOVER_PAINTS = 300;
/** Time of clean running before the governor steps back up, ms. */
export const RAIN_TIER_RECOVER_MS = 15000;

function clampTier(tier: number): number {
  return Math.min(Math.max(Math.floor(tier), 0), RAIN_TIER_MAX);
}

/**
 * The governor's one step: from the tier standing, the
 * smoothed paint cost, the smoothed frame rhythm, and how
 * long this tier has stood (in paints and in time), decide
 * the tier that stands next. Heavy work steps down one tier
 * once the tier has stood its settle spell; a long clean
 * run steps up one; anything between holds. The spell is
 * reckoned in paints AND time together, because a seized
 * machine paints rarely — a spell counted in paints alone
 * would never complete on the very machine that needs it.
 */
export function rainTierStep(
  tier: number,
  paintEmaMs: number,
  frameEmaMs: number,
  paintsAtTier: number,
  msAtTier: number,
): number {
  const t = clampTier(tier);
  const heavy = paintEmaMs > RAIN_HEAVY_PAINT_MS || frameEmaMs > RAIN_HEAVY_FRAME_MS;
  if (
    heavy &&
    t < RAIN_TIER_MAX &&
    paintsAtTier >= RAIN_TIER_SETTLE_PAINTS &&
    msAtTier >= RAIN_TIER_SETTLE_MS
  ) {
    return t + 1;
  }
  const clean = paintEmaMs < RAIN_CLEAN_PAINT_MS && frameEmaMs < RAIN_CLEAN_FRAME_MS;
  if (
    clean &&
    t > 0 &&
    paintsAtTier >= RAIN_TIER_RECOVER_PAINTS &&
    msAtTier >= RAIN_TIER_RECOVER_MS
  ) {
    return t - 1;
  }
  return t;
}

/** The backing cap standing for a surface: the phone trim's law first, else the tier's. */
export function rainTierDprCap(tier: number, phoneTrim: boolean): number {
  if (phoneTrim) return rainDprCap(true);
  return RAIN_TIERS[clampTier(tier)]?.dprCap ?? rainDprCap(false);
}

/** The paint interval standing for a surface: the phone trim's law first, else the tier's. */
export function rainTierPaintMs(tier: number, phoneTrim: boolean): number {
  if (phoneTrim) return RAIN_PHONE_PAINT_MS;
  return RAIN_TIERS[clampTier(tier)]?.paintMs ?? 0;
}

/**
 * HER PRIORITY (owner order 2026-12-09: she must be "the
 * fastest moving in this system" — while she is in real
 * motion, the rain yields to her; rainPriority.ts carries
 * the hold itself). The standing measure under her priority
 * is the ladder's own loosest step, nothing new: the backing
 * never stands above the loosest tier's cap while she moves,
 * and the paint never runs faster than the loosest tier's
 * cadence. The phone trim's backing law (1:1) already stands
 * at that cap, so on a phone her priority loosens only the
 * cadence, from the trim's ~33ms to the ladder's 50ms. When
 * she rests, the standing measure is the governor's again,
 * untouched. The design — glyphs, palettes, words, density,
 * the locked font measure — is never reached by any of this.
 */
export function rainStandingDprCap(tier: number, phoneTrim: boolean, priorityHeld: boolean): number {
  const standing = rainTierDprCap(tier, phoneTrim);
  if (!priorityHeld) return standing;
  return Math.min(standing, rainTierDprCap(RAIN_TIER_MAX, phoneTrim));
}

/** The paint interval standing under the same law: hers first while she moves. */
export function rainStandingPaintMs(tier: number, phoneTrim: boolean, priorityHeld: boolean): number {
  const standing = rainTierPaintMs(tier, phoneTrim);
  if (!priorityHeld) return standing;
  return Math.max(standing, RAIN_TIERS[RAIN_TIER_MAX]?.paintMs ?? 0);
}

/** The tier a measuring eye reads while her priority stands: the loosest. */
export function rainStandingTier(tier: number, priorityHeld: boolean): number {
  return priorityHeld ? RAIN_TIER_MAX : clampTier(tier);
}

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
 *
 * DOWN ONE STEP MORE — 10px (owner's direct order, voice
 * call 2026-12-09, superseding the 2026-12-08 lock by the
 * only authority that can move it — his own word): the same
 * step down on every surface the rain runs — his stage, her
 * seat, the office, the deck boxes (their own measures step
 * down with it), and the landing page, which he named
 * himself. Everything else in the locked spec stands:
 * glyphs, palettes, his words, the creed, density, the speed
 * ladder, the governor.
 */
export const SANDBOX_FONT_SIZE = 10;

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
