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
 * HIS BINARY, RESTORED (owner correction 2026-12-07 06:38
 * CST, superseding the code-words overlay of 2026-12-03/04):
 * the streams are PURE 0/1 DIGITS — no words, no letters,
 * nothing readable as language on the wall. What the rain
 * CARRIES is encoded, the way his original binary carried
 * it: all the company's information woven through the bits
 * in binary form, and in hex form too (the hex of the same
 * bytes, itself bit-encoded — see COMPANY DATA below). Read
 * the wall and you see fast binary; decode the woven bytes
 * and his data stands there. That is the "contained all of
 * it" property of the original, restored — not a new
 * invention. The wall's geometry — top coming down, floor,
 * left, right — stands exactly as it was; only the binary
 * inside it was wrong, and only that is changed.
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
 * THE WORKING SPEED (owner correction 2026-12-07 06:38 CST):
 * his binary is the FAST one — the one that helped with his
 * ADHD — not the slow copy that crept onto the wall. One step
 * every 33ms: the fast end of the scale, standing law for the
 * wall and the lining alike. The sleep tool's slow copy lives
 * elsewhere; nothing here reads it.
 */
export const MATRIX_WALL_STEP_MS = 33;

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
/* THE COMPANY DATA IN THE BINARY — his data, encoded, never spelled  */
/* (owner orders 2026-12-07 06:38 + 06:40 CST): all the company's      */
/* information is carried IN the binary itself — in binary form (the  */
/* bytes of the text, bit by bit) and in hex form too (the hex of     */
/* those same bytes, itself bit-encoded) — woven through the streams  */
/* by the same weave the front door's cover has always used. The      */
/* glyphs on the wall stay pure 0/1 digits, fast; the data is in the  */
/* bits, for anyone who decodes bits. NO readable words ride the      */
/* streams — the letter-spelling overlay of 2026-12-03/04 is REMOVED  */
/* by his correction: "that is not his binary."                       */
/* ------------------------------------------------------------------ */

/** His creed — carried encoded in the payload below, never spelled on the wall. */
export const GATE_CREED = "TIME IS EVERYTHING AND EVERYTHING IS TIME";

/**
 * The company information the binary carries (owner order
 * 2026-12-07 06:40 CST): the company, the owner, the house,
 * the watch, the creed, and the front door's authorization
 * cover — public construct facts only, never a secret, never
 * a credential. This text is DATA for the encoder; it is
 * never rendered anywhere.
 */
export const COMPANY_DATA_TEXT =
  "NO AUTHORIZATION | IEM CORPORATION | KING ZERO | AGENT TRIPLE ZERO | " +
  "OSIRIS ANUBIS MONTU MAAT HEKA AGAMOSS | SIS SERPENT INTELLIGENCE SYSTEM | " +
  "OVERWATCH | JUGGERNAUT | " +
  GATE_CREED;

/** The payload's text as hex (uppercase, byte by byte). */
export function hexOfText(text: string): string {
  let out = "";
  for (const char of text) out += (char.charCodeAt(0) & 0xff).toString(16).toUpperCase().padStart(2, "0");
  return out;
}

/**
 * The full woven payload: the company text in binary form,
 * then the same bytes in hex form — one payload string the
 * weave threads through the rain. Decoding the woven stream's
 * even bytes returns this string whole: text, marker, hex.
 */
export const COMPANY_DATA_PAYLOAD = `${COMPANY_DATA_TEXT} | HEX | ${hexOfText(COMPANY_DATA_TEXT)}`;

/**
 * What a glyph source hands a drop: either a plain glyph string
 * (binary, gold, sealed by the standing rule for sourced drops)
 * or a marked chunk — a chunk may declare itself unsealed when
 * its bits are plain rain that may flip. Since the 2026-12-07
 * restoration every glyph any source hands out is a 0 or a 1.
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
 * The company's data source: the woven byte stream of the
 * full payload (binary form + hex form), threaded through
 * noise bytes exactly as the front door's cover has always
 * been woven. Every glyph it hands out is a bit.
 */
export function createCompanyDataSource(
  rng: () => number = Math.random,
): MatrixGlyphSource {
  return createWovenGlyphSource(COMPANY_DATA_PAYLOAD, rng);
}

/**
 * The gate rain's glyph source: the front door rains his
 * binary — the company payload woven through it, the
 * authorization cover at its head. Pure digits, fast.
 */
export function createGateGlyphSource(
  rng: () => number = Math.random,
): MatrixGlyphSource {
  return createCompanyDataSource(rng);
}

/**
 * The inside rain's glyph source: the same binary, the same
 * payload — his binary is the background of every agent's
 * construct view, login wall and stage alike.
 */
export function createInsideGlyphSource(
  rng: () => number = Math.random,
): MatrixGlyphSource {
  return createCompanyDataSource(rng);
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
