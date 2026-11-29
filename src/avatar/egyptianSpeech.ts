/**
 * THE GODS SPEAK OLD EGYPT — WITH THE MEANING (owner order
 * 2026-11-29 ~01:21 CST, corrected the same night ~01:26 CST).
 *
 * His words: "Anubis should also — all of them should also
 * speak old Egypt, and when they say something they'll tell
 * me what it means so I can keep learning." And his
 * correction, which governs the shape of this module: "make
 * sure you don't have to speak like that all the time. It
 * could be random — it can happen once, it can happen later
 * on in the conversation."
 *
 * So NOT every line, and NOT sewn into any god's line set.
 * This module holds two things:
 *
 * 1. THE PHRASE BANK — shared data. Attested ancient
 *    (Middle) Egyptian only: each entry carries its
 *    scholarly transliteration, the speakable form the
 *    voice reads, and the English meaning that is spoken
 *    right after it. The bank stands alone on purpose: the
 *    gods assigned to his agents will draw from this same
 *    bank on the agents' own sides, so nothing here is
 *    wired to one god, one surface, or one line set.
 *
 * 2. THE OCCASIONAL GATE — the speech paths (ollamaAI.ts,
 *    simulatedAI.ts) pass every spoken line through one
 *    gate instance. Most lines come back exactly as they
 *    went in. Now and then — a modest chance, never twice
 *    in a row, with quiet stretches between — a line opens
 *    with a phrase from the bank and its meaning, in the
 *    voice and in the caption alike (both read the same
 *    string). A greeting at a conversation's open may
 *    carry a phrase a little more often; still not always.
 *    The line sets themselves are never rewritten.
 *
 * ACCURACY LAW: only attested stock — no invented words,
 * no made-up grammar. Constructions stay simple and
 * standard (dwA + noun, as in "Dua netjer"). The spoken
 * forms are the conventional Egyptological renderings a
 * voice can read (Indy her-ek, Dua netjer, Ma'at, Ankh,
 * Djed, Hetep, Nefer, Sedjem, Seneb, Res, Sa, Sekha, Was,
 * Netjer) — ASCII only, so no engine mangles a diacritic.
 */

export type EgyptianPhrase = {
  /** Stable id other modules draw by. */
  id: string;
  /** Scholarly transliteration, for display and the record. */
  transliteration: string;
  /** The form the voice speaks — ASCII, TTS-readable. */
  spoken: string;
  /** The English meaning, spoken right after the phrase. */
  meaning: string;
};

const phrase = (
  id: string,
  transliteration: string,
  spoken: string,
  meaning: string,
): EgyptianPhrase => ({ id, transliteration, spoken, meaning });

/**
 * THE BANK. Every entry is attested Middle Egyptian stock:
 * ind-ḥr-k "hail to you"; dwA "I adore" and dwA nTr "I
 * praise the god"; mAat "truth, balance"; anx "life"; wAs
 * "dominion, power"; anx wAs nb "all life and dominion"
 * (the blessing formula, as on Tutankhamun's throne); Dd
 * "stability, endurance"; Htp "peace" (also "offering");
 * nfr "good, beautiful"; sDm "hear, listen"; snb
 * "health"; rS "watchful, awake"; sA "protection" (the sa
 * symbol); sxA "remember"; nTr "god".
 */
export const EGYPTIAN_PHRASES: ReadonlyArray<EgyptianPhrase> = [
  phrase("greeting", "ind-ḥr-k", "Indy her-ek", "Hail to you"),
  phrase("praiseGod", "dwA nTr", "Dua netjer", "I praise the god"),
  phrase("praise", "dwA", "Dua", "I adore"),
  phrase("truth", "mAat", "Ma'at", "Truth, balance"),
  phrase("life", "anx", "Ankh", "Life"),
  phrase("dominion", "wAs", "Was", "Dominion, power"),
  phrase("blessingFormula", "anx wAs nb", "Ankh, was, neb", "All life and dominion"),
  phrase("stability", "Dd", "Djed", "Stability, endurance"),
  phrase("peace", "Htp", "Hetep", "Peace"),
  phrase("good", "nfr", "Nefer", "Good, beautiful"),
  phrase("listen", "sDm", "Sedjem", "Hear, listen"),
  phrase("health", "snb", "Seneb", "Health"),
  phrase("watchful", "rS", "Res", "Watchful, awake"),
  phrase("protection", "sA", "Sa", "Protection"),
  phrase("remember", "sxA", "Sekha", "Remember"),
  phrase("god", "nTr", "Netjer", "God"),
];

export const EGYPTIAN_PHRASE_BY_ID: Readonly<Record<string, EgyptianPhrase>> =
  Object.fromEntries(EGYPTIAN_PHRASES.map((entry) => [entry.id, entry]));

/**
 * The rotation the occasional gate draws from: the phrases
 * a god can open a line with in his own voice — an address
 * to the Captain, a praise, or a word for what he is doing
 * (watching, listening, remembering, guarding, enduring).
 * The rest of the bank stands for the line sets and the
 * agents' gods to draw from directly.
 */
export const EGYPTIAN_ROTATION: ReadonlyArray<EgyptianPhrase> = [
  "greeting",
  "praiseGod",
  "truth",
  "life",
  "watchful",
  "listen",
  "remember",
  "peace",
  "stability",
  "protection",
].map((id) => EGYPTIAN_PHRASE_BY_ID[id]!);

/**
 * The pattern on the god's face: the Egyptian first, then
 * its meaning, then the line exactly as it stood —
 * "Indy her-ek. Hail to you. Anubis, at your command…"
 */
export function withEgyptian(entry: EgyptianPhrase, line: string): string {
  return `${entry.spoken}. ${entry.meaning}. ${line}`;
}

export type EgyptianGateOptions = {
  /** Random source — injectable so tests can script it. */
  random?: () => number;
  /** Chance an eligible plain line carries a phrase. */
  chance?: number;
  /** Chance a conversation-open greeting carries a phrase. */
  greetingChance?: number;
  /** Plain lines that pass before the first phrase can land. */
  warmUp?: number;
  /** Plain lines that must pass between two phrases. */
  cooldown?: number;
};

export const EGYPTIAN_GATE_DEFAULTS = {
  chance: 0.15,
  greetingChance: 0.35,
  warmUp: 3,
  cooldown: 4,
} as const;

export type EgyptianGate = {
  /**
   * Pass one spoken line through the gate. Most lines are
   * returned exactly as they came; occasionally the line
   * opens with an Egyptian phrase and its meaning. Mark a
   * conversation-open greeting with `greeting: true` — it
   * may carry a phrase a little more often, never always,
   * and never right after a line that just carried one.
   */
  dress(line: string, opts?: { greeting?: boolean }): string;
};

export function createEgyptianGate(options: EgyptianGateOptions = {}): EgyptianGate {
  const random = options.random ?? Math.random;
  const chance = options.chance ?? EGYPTIAN_GATE_DEFAULTS.chance;
  const greetingChance = options.greetingChance ?? EGYPTIAN_GATE_DEFAULTS.greetingChance;
  const warmUp = options.warmUp ?? EGYPTIAN_GATE_DEFAULTS.warmUp;
  const cooldown = options.cooldown ?? EGYPTIAN_GATE_DEFAULTS.cooldown;
  // Plain lines spoken since the last dressed line, whether
  // the last line dressed, and the last phrase used (the
  // rotation never serves the same phrase twice running).
  let sinceFire = 0;
  let lastWasFire = false;
  let fires = 0;
  let lastPhrase = -1;

  return {
    dress(line, opts) {
      const trimmed = line.trim();
      if (!trimmed) return line;
      // A line already opening with a bank phrase is left
      // exactly as it stands — never dressed twice.
      if (EGYPTIAN_ROTATION.some((entry) => trimmed.startsWith(`${entry.spoken}.`))) {
        sinceFire += 1;
        lastWasFire = false;
        return line;
      }
      const greeting = opts?.greeting === true;
      // Eligibility: never twice in a row. A plain line must
      // first warm up (the conversation settles before the
      // first phrase lands — "it can happen later on"), and
      // after a phrase lands, a quiet stretch must pass. A
      // greeting at the open is eligible from the first
      // line, at its own higher — still modest — chance.
      const threshold = fires === 0 ? warmUp : cooldown;
      const eligible = !lastWasFire && (greeting || sinceFire >= threshold);
      if (eligible && random() < (greeting ? greetingChance : chance)) {
        let pick = Math.floor(random() * EGYPTIAN_ROTATION.length);
        if (pick === lastPhrase) pick = (pick + 1) % EGYPTIAN_ROTATION.length;
        lastPhrase = pick;
        fires += 1;
        sinceFire = 0;
        lastWasFire = true;
        return withEgyptian(EGYPTIAN_ROTATION[pick]!, line);
      }
      sinceFire += 1;
      lastWasFire = false;
      return line;
    },
  };
}
