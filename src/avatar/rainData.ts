/**
 * REAL DATA IN THE RAIN — the model (owner order 2026-12-08,
 * from his eye-check of the finished Matrix): "make sure
 * inside my account the matrix is showing real data in the
 * back broken down into matrix code — and other people, they
 * see their own data that's broken into the code also."
 *
 * So inside a signed-in account, a share of the rain's word
 * streams stop carrying the standing code words and carry
 * the signed-in user's OWN records instead — his notification
 * titles, his announcements, his core events; her finance
 * labels, her announcements. The records are gathered
 * server-side, behind the caller's own verified door
 * (rainData.server.ts): the operator door answers only for
 * the operator, Violet's door only for Violet. No door ever
 * hands one account another account's records — the privacy
 * is in the gathering, not in a filter applied afterwards.
 *
 * This file is the plain-data half (repo rule — unit-testable,
 * no canvas, no server): how a record's words become a rain
 * token, and how a token stream takes a data token. The
 * locked rain itself (sandboxRain.ts) is untouched: glyphs,
 * palettes, speeds, the standing word list and the painting
 * all stand exactly as the sandbox set them. Data tokens only
 * ever OCCUPY word-stream slots the rain already had — same
 * share of worded streams, same spelling down the column.
 *
 * Honest edges, stated once: the encoding is word-level —
 * a record rides as its own words, spelled down a stream the
 * way his code words ride. A full byte-for-byte encoding of
 * record text into the glyph streams would mean repainting
 * the locked glyph fall, which the lock forbids; it stays
 * theoretical. And an account with no records yet gets no
 * data tokens at all — its rain is the standing rain, whole.
 */

/** How many of a user's records ride the rain at once — the most recent. */
export const RAIN_DATA_TOKEN_MAX = 24;

/** A record's token never runs longer than this — a stream spells it whole. */
export const RAIN_DATA_TOKEN_MAX_LENGTH = 48;

/** A token shorter than this is a fragment, not a record — it never rides. */
export const RAIN_DATA_TOKEN_MIN_LENGTH = 3;

/**
 * Of the streams the rain already gives a word to, this share
 * carry the user's own data when the user has data standing.
 * The rest keep the standing code — his words stay in his rain.
 */
export const RAIN_DATA_TOKEN_SHARE = 0.5;

/**
 * One record's words as a rain token: uppercased, letters and
 * digits and single spaces only — the rain's word streams
 * spell A–Z, 0–9 and the spaces between words, nothing else.
 * Anything else in the record (punctuation, symbols, accents)
 * folds to a space or falls away. Returns null when nothing
 * spellable stands — a record with no words never rides.
 */
export function sanitizeRainToken(text: string): string | null {
  const folded = text
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, " ")
    .trim()
    .replace(/\s+/g, " ");
  if (folded.length < RAIN_DATA_TOKEN_MIN_LENGTH) return null;
  if (folded.length <= RAIN_DATA_TOKEN_MAX_LENGTH) return folded;
  const cut = folded.slice(0, RAIN_DATA_TOKEN_MAX_LENGTH);
  const lastSpace = cut.lastIndexOf(" ");
  const whole = lastSpace >= RAIN_DATA_TOKEN_MIN_LENGTH ? cut.slice(0, lastSpace) : cut.trim();
  return whole.length >= RAIN_DATA_TOKEN_MIN_LENGTH ? whole : null;
}

/**
 * A user's records → their rain tokens: sanitized, deduped
 * (the same record never rides twice), most recent first,
 * capped. The input order is the caller's recency order —
 * this function keeps it.
 */
export function rainTokensFromTexts(texts: readonly string[]): string[] {
  const seen = new Set<string>();
  const tokens: string[] = [];
  for (const text of texts) {
    const token = sanitizeRainToken(text);
    if (!token || seen.has(token)) continue;
    seen.add(token);
    tokens.push(token);
    if (tokens.length >= RAIN_DATA_TOKEN_MAX) break;
  }
  return tokens;
}

/** One data token at random from the user's standing set, or null when the set is empty. */
export function pickRainDataToken(
  tokens: readonly string[],
  rng: () => number = Math.random,
): string | null {
  if (tokens.length === 0) return null;
  return tokens[Math.floor(rng() * tokens.length)] ?? null;
}

/**
 * Give one word stream a data token, at the standing share.
 * Only a stream that ALREADY carries a word is eligible —
 * the rain's proportions (how many streams are worded at
 * all) are the locked rain's own and never move. A plain
 * glyph stream stays plain; a stream with no data to carry
 * keeps the standing code. Mutates and returns the column.
 */
export function applyRainDataToken<T extends { token: string | null }>(
  column: T,
  tokens: readonly string[],
  rng: () => number = Math.random,
): T {
  if (column.token === null || tokens.length === 0) return column;
  if (rng() >= RAIN_DATA_TOKEN_SHARE) return column;
  const token = pickRainDataToken(tokens, rng);
  if (token) column.token = token;
  return column;
}
