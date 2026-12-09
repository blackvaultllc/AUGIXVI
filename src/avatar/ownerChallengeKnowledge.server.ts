/**
 * THE SEALED KEYS — server-side only, never shipped.
 *
 * This module holds the knowledge the owner breach challenge
 * judges by (his design, voice call 2026-12-09 ~13:10 CST).
 * It lives behind the `.server` wall with the core — the same
 * trust boundary as the core memory — and is imported ONLY by
 * the challenge's server endpoints and runtime. No client
 * module imports it, so no plaintext list of the answers
 * stands in any shipped bundle: the client knows a challenge
 * is being asked (ownerChallenge.ts carries the question);
 * what answers it stands here and nowhere else.
 *
 * THE KEYS, as he gave them: three things only his contract
 * knows. The film he names two ways — "Lone Wolf and Cub" and
 * "Shogun Assassin" are the SAME film (the warehouse film from
 * his custody years) — one key under two names; and "Heavenly
 * Flagship". One day he tells Khadija the keys himself, so at
 * 18 she can pass to the other side of the account.
 *
 * THE JUDGING is by meaning, not exact string: an answer
 * carries the film key when it names the film by either name
 * OR tells its story unmistakably (the warehouse, the custody
 * years, the father walking with his child); it carries the
 * flagship key when it names the flagship. Both keys must be
 * carried for the session to stand down — one key alone is
 * half the lock, and half the lock does not open it.
 */
import { normalizeSpeech } from "./loginGate";

export interface OwnerChallengeJudgment {
  /** The film key was carried (either name, or its story). */
  film: boolean;
  /** The flagship key was carried. */
  flagship: boolean;
  /** Both keys carried — the answer stands the session down. */
  correct: boolean;
}

/** The names as the gate's normalization leaves them. */
const FILM_NAME_FORMS: readonly string[] = [
  "lone wolf and cub",
  "lone wolf cub",
  "shogun assassin",
];

/**
 * The film's story, told his way: the warehouse he lived in
 * through the custody years, where he watched it; a father
 * walking with his child. An answer that names neither title
 * but stands unmistakably in that story carries the key.
 */
const FILM_STORY_MARKERS: readonly (readonly string[])[] = [
  ["warehouse", "cub"],
  ["warehouse", "son"],
  ["warehouse", "child"],
  ["warehouse", "custody"],
  ["warehouse", "father"],
  ["lone wolf", "cub"],
  ["wolf", "cub", "father"],
  ["assassin", "cub"],
];

const FLAGSHIP_FORMS: readonly string[] = ["heavenly flagship"];

function carriesForm(heard: string, form: string): boolean {
  return ` ${heard} `.includes(` ${form} `);
}

/**
 * Judge one spoken or typed answer against the sealed keys.
 * The answer is normalized the gate's way (lowercase, plain
 * words) and weighed by meaning: either name of the film, or
 * its story; and the flagship's name.
 */
export function judgeOwnerChallengeAnswer(answer: string): OwnerChallengeJudgment {
  const heard = normalizeSpeech(answer ?? "");
  if (!heard) return { film: false, flagship: false, correct: false };
  const filmByName = FILM_NAME_FORMS.some((form) => carriesForm(heard, form));
  const filmByStory = FILM_STORY_MARKERS.some((markers) =>
    markers.every((marker) => carriesForm(heard, marker)),
  );
  const film = filmByName || filmByStory;
  const flagship =
    FLAGSHIP_FORMS.some((form) => carriesForm(heard, form)) ||
    (carriesForm(heard, "heavenly") && carriesForm(heard, "flagship"));
  return { film, flagship, correct: film && flagship };
}
