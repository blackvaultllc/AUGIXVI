/**
 * THE RESPECT FORMS — THE HOUSE'S SPOKEN SEAL.
 *
 * THE OLD STANDING (owner order 2026-11-22, the record of
 * where these forms came from): the Egyptians' grace and
 * respect forms were the house etiquette — conversations
 * with a god closed with the blessing "Ankh, wedja, seneb"
 * (Life, Prosperity, Health) and/or "em hetep" (in peace),
 * and employees' lines addressed to a god closed "em
 * hetep", the respect form upward. Those forms stand here
 * in this header as the record; they are not the house's
 * spoken forms anymore.
 *
 * THE STANDING NOW (owner order, voice call 2026-12-14
 * ~12:34 CST): the greeting, the assent, and the seat's
 * spoken closings speak IGBO — the language of his people
 * — the Reformation carried through to the voice, not just
 * the pictures. So:
 *
 * - CONVERSATIONS CLOSE WITH THE ASSENT: "Onye kwe, chi ya
 *   ekwe" — when a person says yes, his chi says yes. It
 *   is the tradition's own proverb (the truth library's
 *   Odinani record, in its chi entry) and the study
 *   record's Assent entry states its use in so many words:
 *   "Spoken as the house's assent — the word that seals an
 *   agreement, standing where a signature stands
 *   elsewhere." A closing is the seal's place: a god's
 *   closing words carry it; a conversation does not just
 *   stop.
 * - THE UPWARD RESPECT FORM GOES PLAIN: the verified
 *   record carries no Igbo form for an employee's closing
 *   addressed upward, and nothing is invented in this
 *   house — so an employee's line stands in its own plain
 *   words, and the report it rides in closes with the
 *   assent above. (The old "em hetep" appendage is gone
 *   from the composition; the line layers compose the
 *   plain line and the seal directly.)
 *
 * This is line content and etiquette, not a subsystem: the
 * form lives here once, and the line layers (idleLife.ts,
 * proactive.ts, the stage's leave lines) compose their
 * lines through it. The helper is idempotent — a line that
 * already carries the assent is left exactly as it is.
 */

/**
 * The assent seal: "Onye kwe, chi ya ekwe" — when a person
 * says yes, his chi says yes (the tradition's proverb;
 * truth library, igbo-odinani.md, the chi entry; the study
 * record's Assent entry names it the house's assent, the
 * word that seals an agreement).
 */
export const ASSENT_SEAL = "Onye kwe, chi ya ekwe";

/** Close a conversation line with the assent, as the house closes now. */
export function closeWithAssent(line: string): string {
  if (line.includes(ASSENT_SEAL)) return line;
  const trimmed = line.trimEnd();
  const needsPeriod = !/[.!?…]$/.test(trimmed);
  return `${trimmed}${needsPeriod ? "." : ""} ${ASSENT_SEAL}.`;
}
