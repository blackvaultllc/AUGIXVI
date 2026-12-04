/**
 * THE MATRIX WALL — the model (phone fix pass, owner orders
 * 2026-11-27 ~00:27–00:45 CST): his gold binary rain is the
 * construct's background — "always and forever" — a LIVE,
 * MOVING, boxed-in room of it: back wall, floor, left, right,
 * and top, the streams running in different directions on each
 * face. The alphabet is 0s and 1s ONLY — the real alphabet,
 * eight bits to a byte — never the film's glyphs.
 *
 * This module is the plain-data half (repo rule): the room's
 * planes, the per-role tuning, the drop model, and the step
 * math. MatrixWall.tsx is the canvas half. The wall carries no
 * readings and claims no data — it is the foundation made
 * visible, dress with a doctrine, and it invents nothing.
 *
 * ONE EXCEPTION, his orders (2026-12-03, widened 2026-12-04):
 * the rain carries his code — first the front door's, then, by
 * his word, EVERY wall's, inside and out alike: about a third
 * of the streams spell his code words and creed in red letters
 * (see GATE_CODE_WORDS below), the rest stays binary. The wall
 * behind it — planes, tuning, pace — stands as ever.
 *
 * PERFORMANCE LAW (his, standing): the wall must run smooth on
 * a modest phone. The model therefore caps the total columns
 * across all five planes, steps on a fixed clock (the
 * calibrated WORKING speed — the ~1/3-speed copy is the
 * separate sleep tool, never this wall), and the component
 * pauses whenever the wall is off-screen or the page hidden.
 */

/** The five faces of the boxed room. */
export type MatrixPlaneId = "back" | "floor" | "ceiling" | "left" | "right";

/**
 * Whose side the wall stands on. ONE INTERFACE FOR ALL (owner
 * order 2026-11-27): the same wall, the same alphabet, on every
 * agent's side — his, Khadija's, Violet's, and the seats to
 * come. The tuning differs by the work of the seat, the way he
 * ordered it: the tempo and density that strengthen the mind
 * for the position — finance measured, security alert and
 * dense, engineering steady, the learner's calm and sparse.
 */
export type MatrixWallRole = "owner" | "finance" | "security" | "engineering" | "learner";

export interface MatrixPlaneSpec {
  id: MatrixPlaneId;
  /** The direction this face's streams run, in plain words. */
  flow: "down" | "toward" | "away" | "down-left" | "down-right";
  /** This face's share of the room's total column budget. */
  columnShare: number;
}

export const MATRIX_PLANES: readonly MatrixPlaneSpec[] = [
  { id: "back", flow: "down", columnShare: 0.4 },
  { id: "floor", flow: "toward", columnShare: 0.2 },
  { id: "ceiling", flow: "away", columnShare: 0.13 },
  { id: "left", flow: "down-left", columnShare: 0.135 },
  { id: "right", flow: "down-right", columnShare: 0.135 },
];

/**
 * THE WORKING SPEED: one step every 66ms — the calibrated pace
 * of the working wall. The sleep tool's slow copy runs at a
 * third of this and lives elsewhere; nothing here reads it.
 */
export const MATRIX_WALL_STEP_MS = 66;

/** The whole room's column budget — the performance law's cap. */
export const MATRIX_WALL_MAX_COLUMNS = 84;

export interface MatrixRoleTuning {
  /** Column budget multiplier for the seat (≤ 1). */
  density: number;
  /** Step-clock multiplier: 1 is the working speed itself. */
  speed: number;
  /** How many glyphs a drop's lit trail carries. */
  trail: number;
  /** The gold this seat's wall burns, head glyph first. */
  headColor: string;
  trailColor: string;
}

export const MATRIX_ROLE_TUNING: Record<MatrixWallRole, MatrixRoleTuning> = {
  owner: { density: 1, speed: 1, trail: 9, headColor: "#ffe98a", trailColor: "#c9a227" },
  finance: { density: 0.7, speed: 0.8, trail: 8, headColor: "#ffe98a", trailColor: "#bfa02e" },
  security: { density: 1, speed: 1.15, trail: 10, headColor: "#ffd94d", trailColor: "#c9a227" },
  engineering: { density: 0.85, speed: 0.95, trail: 11, headColor: "#ffe98a", trailColor: "#c9a227" },
  learner: { density: 0.5, speed: 0.6, trail: 7, headColor: "#ffedb0", trailColor: "#a8892f" },
};

/** Columns for one plane at a given pixel width — capped, always. */
export function matrixPlaneColumns(
  plane: MatrixPlaneId,
  widthPx: number,
  role: MatrixWallRole,
): number {
  const spec = MATRIX_PLANES.find((p) => p.id === plane) ?? MATRIX_PLANES[0]!;
  const tuning = MATRIX_ROLE_TUNING[role];
  const budget = Math.floor(MATRIX_WALL_MAX_COLUMNS * spec.columnShare * tuning.density);
  const byWidth = Math.floor(widthPx / 22);
  return Math.max(2, Math.min(budget, byWidth));
}

/**
 * Where a column's center stands on its plane, in pixels.
 *
 * The room's standing dress packs the columns at the fixed
 * cell measure from the plane's left edge — inside the room
 * that reads as the room's walls. THE LOGIN'S FULL COVER
 * (owner order 2026-11-29 ~01:15 CST, from his photo of the
 * Parrot screen): at the front door the same packing left the
 * middle of a wide screen a dark empty field — the capped
 * column budget ran out long before the plane's width did, and
 * the rest of the canvas stood painted flat dark around the
 * name box, an obvious blank spot. On the login surface the
 * same columns, the same budget, the same gold — spread evenly
 * across the plane's whole width instead, so the rain stands
 * all around the login page, center included, flowing behind
 * the name box. The stage never passes fullCover: its wall
 * renders exactly as before.
 */
export function matrixColumnCenterX(
  column: number,
  columns: number,
  widthPx: number,
  cellPx: number,
  fullCover: boolean,
): number {
  if (!fullCover) return column * cellPx + cellPx / 2;
  const slot = widthPx / Math.max(1, columns);
  return column * slot + slot / 2;
}

/** One falling drop: a column's head position and its glyphs. */
export interface MatrixDrop {
  /** The head's row (may be negative — the drop is entering). */
  head: number;
  /** The drop's glyphs, head first — 0s and 1s only, ever. */
  glyphs: string;
  /** Rows per step this drop falls (1, occasionally 2). */
  speed: number;
  /**
   * THE CODE DROP (owner orders 2026-12-03 + 2026-12-04): some
   * drops carry his code words as letters instead of binary, and
   * paint red — first on the front door, then, by his word, on
   * every wall of the construct, inside and out alike.
   */
  word?: boolean;
  /**
   * A sealed drop's glyphs are never flipped by the stepping
   * chance: the woven cover's bytes and the code words would
   * tear. Plain binary drops stand unsealed and flip as ever.
   */
  sealed?: boolean;
}

function randomGlyphs(length: number, rng: () => number): string {
  let out = "";
  for (let i = 0; i < length; i++) out += rng() < 0.5 ? "0" : "1";
  return out;
}

/* ------------------------------------------------------------------ */
/* THE WOVEN COVER — the front door's rain carries a message in its    */
/* bytes (owner order 2026-11-27 ~23:18 CST)                           */
/* ------------------------------------------------------------------ */

/**
 * The landing page is the Matrix and nothing else: no words on
 * it, no personal or company information anywhere in it. The
 * one message the front rain carries is woven INTO the binary
 * itself — the bytes spell it, for anyone who reads bytes: the
 * cover for trying to get in. It is never rendered as text.
 */
export const LANDING_WEAVE_MESSAGE = "NO AUTHORIZATION";

/** The landing rain runs faster than the working wall — rain, water drops. */
export const LANDING_WALL_SPEED = 1.6;

/** One character as one byte of bits, MSB first. ASCII only — the cover's alphabet. */
export function byteBits(char: string): string {
  const code = char.charCodeAt(0) & 0x7f;
  let out = "";
  for (let bit = 7; bit >= 0; bit--) out += (code >> bit) & 1 ? "1" : "0";
  return out;
}

function randomByteBits(rng: () => number): string {
  let out = "";
  for (let i = 0; i < 8; i++) out += rng() < 0.5 ? "0" : "1";
  return out;
}

/**
 * The woven byte stream: message byte, random byte, message
 * byte, random byte — the message threaded through noise, in
 * order, repeating forever. Read the even-indexed bytes as
 * ASCII and the message stands there, again and again; read
 * the whole stream and it is rain. One full pass of the stream
 * is `2 × message length` bytes.
 */
export function wovenByteStream(message: string, rng: () => number = Math.random): string[] {
  const bytes: string[] = [];
  for (const char of message) {
    bytes.push(byteBits(char));
    bytes.push(randomByteBits(rng));
  }
  return bytes;
}

/** Decode a byte stream (8-bit strings) as ASCII text. */
export function decodeBytes(bytes: readonly string[]): string {
  return bytes.map((bits) => String.fromCharCode(parseInt(bits, 2) & 0x7f)).join("");
}

/** Read the message back out of a woven stream: the even-indexed bytes, decoded. */
export function extractWovenMessage(bytes: readonly string[]): string {
  return decodeBytes(bytes.filter((_, index) => index % 2 === 0));
}

/**
 * A glyph source that draws from the woven stream, endlessly:
 * each call returns the next `length` bits, wrapping at the
 * stream's end so the message repeats through the rain forever.
 * Drops fed by this source carry the cover in their trails.
 */
export function createWovenGlyphSource(
  message: string,
  rng: () => number = Math.random,
): (length: number) => string {
  const stream = wovenByteStream(message, rng).join("");
  let cursor = Math.floor(rng() * stream.length);
  return (length: number) => {
    let out = "";
    for (let i = 0; i < length; i++) {
      out += stream[cursor % stream.length];
      cursor++;
    }
    return out;
  };
}

/* ------------------------------------------------------------------ */
/* THE GATE'S CODE RAIN — his words ride the front door's rain        */
/* (owner order 2026-12-03, the approved Matrix rain made the gate's   */
/* own: about a third of the gate's streams spell his code in red,     */
/* the creed rides through in order, the rest stays the woven gold     */
/* binary — the authorization cover still threaded through its bytes)  */
/* ------------------------------------------------------------------ */

/** His code words, spelled letter by letter down the gate's red streams. */
export const GATE_CODE_WORDS: readonly string[] = [
  "KING ZERO",
  "IEM",
  "HEKA",
  "ZERO",
  "ONE",
  "OSIRIS",
  "ANUBIS",
  "MAAT",
];

/** His creed, riding through the gate rain in order, chunk by chunk. */
export const GATE_CREED = "TIME IS EVERYTHING AND EVERYTHING IS TIME";

/** About a third of the gate's streams carry his code; the rest stay binary. */
export const GATE_WORD_SHARE = 0.34;

/** Of the code streams, about one in seven carries the creed instead of a word. */
export const GATE_CREED_SHARE = 0.14;

/** The red a code drop burns — head glyph first, trail behind it. */
export const GATE_WORD_HEAD_COLOR = "#ffd9d2";
export const GATE_WORD_TRAIL_COLOR = "#e5322d";

/**
 * What a glyph source hands a drop: either a plain glyph string
 * (binary, gold, sealed by the standing rule for sourced drops)
 * or a marked chunk — the code drops carry their letters plus
 * the word flag that paints them red, and a chunk may declare
 * itself unsealed when its bits are plain rain that may flip.
 */
export type MatrixGlyphChunk = string | { glyphs: string; word?: boolean; sealed?: boolean };

export type MatrixGlyphSource = (length: number) => MatrixGlyphChunk;

/** A plain binary source: fresh random bits, unsealed — they flip as rain does. */
export function createPlainGlyphSource(
  rng: () => number = Math.random,
): MatrixGlyphSource {
  return (length: number) => ({ glyphs: randomGlyphs(length, rng), sealed: false });
}

/**
 * The code rain's glyph source (owner orders 2026-12-03 +
 * 2026-12-04): his code rides every wall, over whatever binary
 * base the surface stands on. About a third of the drops draw
 * his code instead of the base: a code word cycled to the
 * trail's length, or the next chunk of the creed, which is
 * served in order across successive code drops so the whole
 * creed rides through the rain again and again. A word chunk is
 * letters, never bits, and is never flipped — a flipped letter
 * would tear the word.
 */
export function createCodeRainSource(
  rng: () => number = Math.random,
  base: MatrixGlyphSource,
): MatrixGlyphSource {
  const creedCycle = `${GATE_CREED} `;
  let creedCursor = 0;
  return (length: number) => {
    if (rng() >= GATE_WORD_SHARE) return base(length);
    if (rng() < GATE_CREED_SHARE) {
      let glyphs = "";
      for (let i = 0; i < length; i++) {
        glyphs += creedCycle[creedCursor % creedCycle.length];
        creedCursor++;
      }
      return { glyphs, word: true };
    }
    const word = GATE_CODE_WORDS[Math.floor(rng() * GATE_CODE_WORDS.length)]!;
    let glyphs = "";
    for (let i = 0; i < length; i++) glyphs += word[i % word.length];
    return { glyphs, word: true };
  };
}

/**
 * The gate rain's glyph source: the front door's base is the
 * woven byte stream — gold binary with the authorization cover
 * in its bytes — and his code rides over it, as on every wall.
 */
export function createGateGlyphSource(
  rng: () => number = Math.random,
): MatrixGlyphSource {
  return createCodeRainSource(rng, createWovenGlyphSource(LANDING_WEAVE_MESSAGE, rng));
}

/** The inside rain's glyph source: plain binary base, his code over it. */
export function createInsideGlyphSource(
  rng: () => number = Math.random,
): MatrixGlyphSource {
  return createCodeRainSource(rng, createPlainGlyphSource(rng));
}

/** A fresh drop entering above the plane. When a glyph source is
 *  given (the woven landing rain), the drop's trail is drawn from
 *  it instead of from chance. A source may hand back a marked
 *  chunk — the gate's code drops — and the mark rides the drop. */
export function newMatrixDrop(
  rows: number,
  trail: number,
  rng: () => number = Math.random,
  glyphSource?: MatrixGlyphSource,
): MatrixDrop {
  const chunk = glyphSource ? glyphSource(trail) : undefined;
  let glyphs: string;
  let word: boolean | undefined;
  let sealed: boolean | undefined;
  if (chunk === undefined) {
    glyphs = randomGlyphs(trail, rng);
  } else if (typeof chunk === "string") {
    glyphs = chunk;
    sealed = true; // a sourced string stands sealed, as the woven rain always has
  } else {
    glyphs = chunk.glyphs;
    word = chunk.word ? true : undefined;
    sealed = chunk.sealed ?? true;
  }
  return {
    head: -Math.floor(rng() * Math.max(2, rows / 2)),
    glyphs,
    speed: rng() < 0.18 ? 2 : 1,
    ...(word ? { word } : {}),
    ...(sealed ? { sealed } : {}),
  };
}

/**
 * Step every drop one tick: heads fall by their speed, a glyph
 * flips here and there (the rain is alive, not a recording),
 * and a drop whose trail has fully left the plane is replaced
 * by a fresh one entering above it.
 */
export function stepMatrixDrops(
  drops: MatrixDrop[],
  rows: number,
  trail: number,
  rng: () => number = Math.random,
  glyphSource?: MatrixGlyphSource,
): MatrixDrop[] {
  return drops.map((drop) => {
    const head = drop.head + drop.speed;
    if (head - drop.glyphs.length > rows) return newMatrixDrop(rows, trail, rng, glyphSource);
    let glyphs = drop.glyphs;
    // A sealed drop is never flipped — a flipped bit would tear
    // the woven message the rain is carrying, and a code drop's
    // glyphs are letters, not bits. Chance governs the plain,
    // unsealed rain only.
    if (!drop.word && !drop.sealed && rng() < 0.12) {
      const at = Math.floor(rng() * glyphs.length);
      const flipped = glyphs[at] === "1" ? "0" : "1";
      glyphs = glyphs.slice(0, at) + flipped + glyphs.slice(at + 1);
    }
    return {
      head,
      glyphs,
      speed: drop.speed,
      ...(drop.word ? { word: true } : {}),
      ...(drop.sealed ? { sealed: true } : {}),
    };
  });
}

/** The glyph a cell shows, or null for dark: drops own their cells. */
export function matrixCellGlyph(drop: MatrixDrop, row: number): { glyph: string; head: boolean } | null {
  const offset = drop.head - row;
  if (offset < 0 || offset >= drop.glyphs.length) return null;
  return { glyph: drop.glyphs[offset]!, head: offset === 0 };
}
