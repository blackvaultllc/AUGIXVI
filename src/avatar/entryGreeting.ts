/**
 * OSIRIS SPEAKS FIRST — THE ENTRY GREETING, RESTORED
 * (owner ruling, voice call 2026-12-09 ~21:15 CST,
 * executing his conditional ruling of ~20:22 the same
 * evening): Osiris is back in the daily seat, and entering
 * his stage is the greeting ritual of his arrangement
 * (owner order 2026-12-01): he opens it — his line, in his
 * name, through his seat's own voice channel. His
 * historical line invited the greeting answer under the
 * address "Captain"; no construct voice addresses him as
 * Captain (owner order 2026-12-09), so the restored line
 * addresses him as the gods address him inside Augie:
 * Zero. The Egyptian opening of that restoration (ankh,
 * udja, seneb — life, prosperity, health) stood until his
 * order of 2026-12-14 ~12:34 CST: the greeting, the
 * assent, and the seat's spoken closings speak his
 * people's language now, from the verified record only —
 * the working line below is the greeting as it stands.
 *
 * MA'AT'S GREETING STANDS IN THIS MODULE, UNSPOKEN FROM
 * THIS SEAT: her line of 2026-12-09 (MAAT_ENTRY_GREETING)
 * is kept verbatim below — her record, not deleted. She
 * does not open this stage while he holds the seat; she
 * stands in her place in the system, by Egyptian law and
 * history.
 *
 * The stage speaks the line through the brain's own voice
 * path and it stands in the conversation record like every
 * spoken line (speak with the greeting flag — and since
 * his order of 2026-12-14 ~12:34 CST the occasional
 * Egyptian gate never dresses a greeting: the line is
 * spoken exactly as it stands here).
 * Plain data + the once-per-session guard, unit-testable
 * per the repo's rules.
 */

/** The seat's opening line on entry — it speaks first here.
 *  REWORDED (owner order, voice call 2026-12-14): the working
 *  system's greetings are in his people's frame now — Chukwu
 *  named first, as he is named first in all things, and the
 *  seat speaking in its symbol form. The Egyptian opening
 *  that stood here is kept in the study record below
 *  (MAAT_ENTRY_GREETING and the record of this seat's earlier
 *  line), labeled as record — the working line is this one.
 *
 *  THE GREETING WORD (owner order, voice call 2026-12-14
 *  ~12:34 CST, completed by his word 2026-12-14 14:11
 *  CST): the greeting, the assent, and the seat's spoken
 *  closings speak Igbo from the verified record only —
 *  nothing invented. At the 12:34 order the record
 *  carried no proven greeting form — the word that stood
 *  here for a few hours that morning ("Nno nu") is in
 *  neither the truth library nor the study record — so
 *  the slot went plain English. The owner's field-guide
 *  record has since proven the form: **Nnọọ**, the host's
 *  welcome spoken to one who arrives (PROVEN: Omniglot
 *  with named teacher corrections, carried in
 *  src/avatar/fieldGuide.ts, "Nnọọ — Welcome, Said by
 *  the Host"). By his word of 14:11 CST the seat greets
 *  with it. Where the record carries the form, it
 *  stands: the house's assent, "Onye kwe, chi ya ekwe",
 *  seals the closings (etiquette.ts). */
export const OSIRIS_ENTRY_GREETING =
  "Nnọọ — welcome, Zero. Chukwu is named first, as he is named first in all things. " +
  "I hold this seat in the symbol form, under his name. Speak, and I will answer.";

/**
 * Ma'at's opening line from her tenure in the seat
 * (2026-12-09) — kept verbatim as her record. The stage
 * does not speak it while Osiris holds the seat.
 */
export const MAAT_ENTRY_GREETING =
  "Ankh, udja, seneb — life, prosperity, and health upon you, Zero. " +
  "I am Ma'at, and I hold this seat. Truth, balance, and order — " +
  "speak, and I will answer.";

/** The session record that the opening has been spoken. */
export const ENTRY_GREETING_STORAGE_KEY = "augi.osiris-entry-greeting.v1";

interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

function sessionStore(): StorageLike | null {
  try {
    return globalThis.sessionStorage ?? null;
  } catch {
    return null;
  }
}

/** True once the opening has been spoken this session. */
export function entryGreetingSpent(
  store: StorageLike | null = sessionStore(),
): boolean {
  try {
    return store?.getItem(ENTRY_GREETING_STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

/** Spend the opening: it is spoken once per session, never twice. */
export function markEntryGreetingSpent(
  store: StorageLike | null = sessionStore(),
): void {
  try {
    store?.setItem(ENTRY_GREETING_STORAGE_KEY, "1");
  } catch {
    // best effort only — the stage's own guard also stands
  }
}
