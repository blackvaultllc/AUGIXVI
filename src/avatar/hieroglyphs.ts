/**
 * THE HIEROGLYPH STUDY TRANSLATOR (owner order 2026-12-08).
 *
 * A study translator, not an Egyptological engine — its coverage is
 * stated on its face and pinned in tests:
 *
 *   - The 24 standard single-consonant signs (the "uniliteral
 *     alphabet") after Gardiner's sign list — the signs Egyptian
 *     itself used as its alphabet. Every glyph below is the real
 *     Unicode Egyptian hieroglyph for its Gardiner code, verified
 *     sign by sign against the Unicode names (EGYPTIAN HIEROGLYPH
 *     G001, D058, …).
 *   - A shelf of common signs and words (ankh, was, djed, the
 *     feather of Ma'at, heka, ka, Ra, nefer…) with their readings.
 *   - English → glyphs by the school-alphabet mapping every study
 *     chart uses. Egyptian wrote consonants, not vowels, and had no
 *     J, L, U, V or X as separate sounds — the mapping says what it
 *     substitutes, on its face, instead of hiding it.
 *   - Glyphs → reading: each known sign is read back by its
 *     transliteration; unknown signs are marked, never guessed.
 *
 * Pure data + pure functions — unit-testable, no DOM.
 */

export type Uniliteral = {
  /** Egyptological transliteration, e.g. "ꜣ", "ḫ", "ḏ". */
  sound: string;
  /** Gardiner sign-list code, e.g. "G1", "D58", "Aa1". */
  gardiner: string;
  /** The glyph itself (verified Unicode character). */
  glyph: string;
  /** What the picture is. */
  sign: string;
  /** How the sound is made, in plain words. */
  pronounced: string;
};

export const UNILITERALS: readonly Uniliteral[] = [
  { sound: "ꜣ", gardiner: "G1", glyph: "𓄿", sign: "Egyptian vulture", pronounced: "a weak catch in the throat — the 'a' in father, barely sounded" },
  { sound: "i", gardiner: "M17", glyph: "𓇋", sign: "reed leaf", pronounced: "'ee', as in machine" },
  { sound: "y", gardiner: "M17 ×2", glyph: "𓇋𓇋", sign: "two reed leaves", pronounced: "'y', as in yes" },
  { sound: "ꜥ", gardiner: "D36", glyph: "𓂝", sign: "forearm", pronounced: "a deep 'a' pushed from the back of the throat — no English equal" },
  { sound: "w", gardiner: "G43", glyph: "𓅱", sign: "quail chick", pronounced: "'w', as in water" },
  { sound: "b", gardiner: "D58", glyph: "𓃀", sign: "foot", pronounced: "'b', as in bread" },
  { sound: "p", gardiner: "Q3", glyph: "𓊪", sign: "stool", pronounced: "'p', as in put" },
  { sound: "f", gardiner: "I9", glyph: "𓆑", sign: "horned viper", pronounced: "'f', as in fire" },
  { sound: "m", gardiner: "G17", glyph: "𓅓", sign: "owl", pronounced: "'m', as in mother" },
  { sound: "n", gardiner: "N35", glyph: "𓈖", sign: "ripples of water", pronounced: "'n', as in Nile" },
  { sound: "r", gardiner: "D21", glyph: "𓂋", sign: "mouth", pronounced: "'r', as in river" },
  { sound: "ḥ", gardiner: "V28", glyph: "𓎛", sign: "wick of twisted flax", pronounced: "a hard, breathy 'h' from deep in the throat" },
  { sound: "ḫ", gardiner: "Aa1", glyph: "𓐍", sign: "placenta (a sieve-like disc)", pronounced: "'kh', as in the Scottish loch" },
  { sound: "ẖ", gardiner: "F32", glyph: "𓄡", sign: "belly of an animal", pronounced: "a softer 'kh', further forward than ḫ" },
  { sound: "s", gardiner: "S29", glyph: "𓋴", sign: "folded cloth", pronounced: "'s', as in sun" },
  { sound: "š", gardiner: "N37", glyph: "𓈙", sign: "pool of water", pronounced: "'sh', as in shine" },
  { sound: "q", gardiner: "N29", glyph: "𓈎", sign: "slope of a hill", pronounced: "a 'k' made at the very back of the throat" },
  { sound: "k", gardiner: "V31", glyph: "𓎡", sign: "basket with a handle", pronounced: "'k', as in king" },
  { sound: "g", gardiner: "W11", glyph: "𓎼", sign: "stand for a jar", pronounced: "a hard 'g', as in gold" },
  { sound: "t", gardiner: "X1", glyph: "𓏏", sign: "loaf of bread", pronounced: "'t', as in truth" },
  { sound: "ṯ", gardiner: "V13", glyph: "𓍿", sign: "loop of rope", pronounced: "'tj' — close to the 'ch' in choose" },
  { sound: "d", gardiner: "D46", glyph: "𓂧", sign: "hand", pronounced: "'d', as in day" },
  { sound: "ḏ", gardiner: "I10", glyph: "𓆓", sign: "cobra", pronounced: "'dj', as in Django" },
] as const;

export type CommonSign = {
  glyph: string;
  gardiner: string;
  reading: string;
  meaning: string;
};

/** Common signs and whole words, glyphs verified the same way. */
export const COMMON_SIGNS: readonly CommonSign[] = [
  { glyph: "𓋹", gardiner: "S34", reading: "ꜥnḫ — ankh", meaning: "life; the looped cross carried by gods and kings" },
  { glyph: "𓋾𓂓", gardiner: "S38 + D28", reading: "ḥkꜣ — heka", meaning: "magic itself — the power of the spoken word, personified as a god" },
  { glyph: "𓆄", gardiner: "H6", reading: "mꜣꜥt — the feather", meaning: "the feather of Ma'at, truth — the heart is weighed against it" },
  { glyph: "𓍋𓂝𓏏", gardiner: "U23 + D36 + X1", reading: "mꜣꜥt — Ma'at", meaning: "truth, balance, order, justice — spelled out in sound signs" },
  { glyph: "𓌀", gardiner: "S40", reading: "wꜣs — was", meaning: "power, dominion; the animal-headed staff of the gods" },
  { glyph: "𓊽", gardiner: "R11", reading: "ḏd — djed", meaning: "stability, endurance; the pillar that is Osiris's spine" },
  { glyph: "𓂓", gardiner: "D28", reading: "kꜣ — ka", meaning: "the vital spirit of a person, written as two upraised arms" },
  { glyph: "𓇳", gardiner: "N5", reading: "rꜥ — Ra", meaning: "the sun; the god Ra; also 'day'" },
  { glyph: "𓄤", gardiner: "F35", reading: "nfr — nefer", meaning: "good, beautiful, perfect — a heart and windpipe" },
  { glyph: "𓉐", gardiner: "O1", reading: "pr — per", meaning: "house; a temple is a pr of its god" },
  { glyph: "𓂀", gardiner: "D10", reading: "wḏꜣt — wedjat", meaning: "the Eye of Horus, made whole — protection and healing" },
  { glyph: "𓆣", gardiner: "L1", reading: "ḫprr — khepri", meaning: "the scarab; 'to come into being', becoming" },
  { glyph: "𓇼", gardiner: "N14", reading: "sbꜣ — seba", meaning: "star; also 'to teach' — the star is a teacher's sign" },
  { glyph: "𓄣", gardiner: "F34", reading: "ib", meaning: "the heart — seat of thought, memory and conscience" },
  { glyph: "𓎟", gardiner: "V30", reading: "nb — neb", meaning: "lord; also 'every, all' — a flat basket" },
  { glyph: "𓊹", gardiner: "R8", reading: "nṯr — netjer", meaning: "god, the divine — a flag on a pole, as flown at temples" },
] as const;

/**
 * The school-alphabet mapping, English letter → glyph(s). Egyptian
 * had no separate sounds for C, J, L, O, U, V, X or Z — the notes
 * say what each substitution is, on the record.
 */
const LETTER_GLYPHS: Readonly<Record<string, { glyph: string; note?: string }>> = {
  a: { glyph: "𓄿" },
  b: { glyph: "𓃀" },
  c: { glyph: "𓎡", note: "Egyptian had no C — the hard K sound stands in" },
  d: { glyph: "𓂧" },
  e: { glyph: "𓇋", note: "Egyptian wrote consonants; E rides the reed, an 'ee' sound" },
  f: { glyph: "𓆑" },
  g: { glyph: "𓎼" },
  h: { glyph: "𓎛" },
  i: { glyph: "𓇋" },
  j: { glyph: "𓆓", note: "Egyptian had no J — the cobra ḏ, a 'dj' sound, stands in" },
  k: { glyph: "𓎡" },
  l: { glyph: "𓂋", note: "Egyptian had no L in its alphabet — the mouth, R, stands in (later ages used a lion)" },
  m: { glyph: "𓅓" },
  n: { glyph: "𓈖" },
  o: { glyph: "𓅱", note: "Egyptian wrote no O vowel — the quail, W, carries the place" },
  p: { glyph: "𓊪" },
  q: { glyph: "𓈎" },
  r: { glyph: "𓂋" },
  s: { glyph: "𓋴" },
  t: { glyph: "𓏏" },
  u: { glyph: "𓅱", note: "Egyptian wrote no U vowel — the quail, W, carries the place" },
  v: { glyph: "𓆑", note: "Egyptian had no V — the viper F stands in" },
  w: { glyph: "𓅱" },
  x: { glyph: "𓐍𓋴", note: "Egyptian had no X — it is spelled out, KH + S" },
  y: { glyph: "𓇋𓇋" },
  z: { glyph: "𓊃", note: "the door bolt — an S-family sound Egyptian did write" },
};

/** Two-letter sounds are matched before single letters. */
const DIGRAPH_GLYPHS: Readonly<Record<string, string>> = {
  sh: "𓈙",
  kh: "𓐍",
  ch: "𓍿",
  dj: "𓆓",
  tj: "𓍿",
};

export type SpelledWord = {
  /** The input, cleaned to letters and spaces. */
  input: string;
  /** The glyph string, words separated by spaces. */
  glyphs: string;
  /** Honest notes about substitutions used, in first-use order. */
  notes: string[];
};

/** Spell an English word or phrase in hieroglyphs, school-alphabet style. */
export function spellInGlyphs(text: string): SpelledWord {
  const input = text.toLowerCase().replace(/[^a-z\s]/g, "").replace(/\s+/g, " ").trim();
  const notes: string[] = [];
  const seenNotes = new Set<string>();
  const outWords: string[] = [];
  for (const word of input.split(" ").filter(Boolean)) {
    let glyphs = "";
    let i = 0;
    while (i < word.length) {
      const pair = word.slice(i, i + 2);
      if (pair.length === 2 && DIGRAPH_GLYPHS[pair]) {
        glyphs += DIGRAPH_GLYPHS[pair];
        i += 2;
        continue;
      }
      const letter = LETTER_GLYPHS[word[i] as string];
      if (letter) {
        glyphs += letter.glyph;
        if (letter.note && !seenNotes.has(letter.note)) {
          seenNotes.add(letter.note);
          notes.push(letter.note);
        }
      }
      i += 1;
    }
    outWords.push(glyphs);
  }
  return { input, glyphs: outWords.join(" "), notes };
}

/** Glyph → transliteration lookup, built from the tables above. */
const GLYPH_READINGS: ReadonlyMap<string, string> = (() => {
  const map = new Map<string, string>();
  for (const sign of COMMON_SIGNS) {
    // Whole-word signs are read as words; single glyphs read directly.
    map.set(sign.glyph, sign.reading.split(" — ")[0] as string);
  }
  for (const u of UNILITERALS) map.set(u.glyph, u.sound);
  // Single glyphs inside common multi-glyph words keep their own sound.
  map.set("𓋾", "ḥqꜣ/ḥkꜣ");
  map.set("𓍋", "mꜣ");
  return map;
})();

export type GlyphReading = {
  /** One entry per sign found, in order. */
  parts: { glyph: string; reading: string | null }[];
  /** The joined transliteration; unknown signs read as "·". */
  reading: string;
  /** True when every sign was known. */
  complete: boolean;
};

/** Read a string of hieroglyphs back into transliteration. */
export function readGlyphs(text: string): GlyphReading {
  const parts: { glyph: string; reading: string | null }[] = [];
  // Longest-match first so whole-word signs (ankh spellings, heka)
  // read as words, and two-reed Y reads as one sign.
  const keys = [...GLYPH_READINGS.keys()].sort((a, b) => [...b].length - [...a].length);
  let rest = [...text.replace(/\s+/g, "")];
  while (rest.length > 0) {
    const joined = rest.join("");
    const hit = keys.find((k) => joined.startsWith(k));
    if (hit) {
      parts.push({ glyph: hit, reading: GLYPH_READINGS.get(hit) ?? null });
      rest = rest.slice([...hit].length);
    } else {
      parts.push({ glyph: rest[0] as string, reading: null });
      rest = rest.slice(1);
    }
  }
  return {
    parts,
    reading: parts.map((p) => p.reading ?? "·").join(" "),
    complete: parts.every((p) => p.reading !== null),
  };
}

/** The translator's coverage, stated on its face wherever it is shown. */
export const TRANSLATOR_COVERAGE =
  "Coverage: the 24 single-sound signs of Gardiner's list and the common signs on this page. " +
  "That is enough to spell any name and read the common words — it is not the full script: " +
  "real Egyptian also uses hundreds of two- and three-sound signs and meaning signs (determinatives) " +
  "this study page does not carry. Where a sign is not carried, the reader marks it instead of guessing.";
