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
 * Zero. The Egyptian opening stands (ankh, udja, seneb —
 * life, prosperity, health).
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
 * spoken line (speak with the greeting flag — the Egyptian
 * gate may dress it further, as it dresses every greeting).
 * Plain data + the once-per-session guard, unit-testable
 * per the repo's rules.
 */

/** Osiris's opening line on entry — he speaks first here. */
export const OSIRIS_ENTRY_GREETING =
  "Ankh, udja, seneb — life, prosperity, and health upon you, Zero. " +
  "I am Osiris, and I hold this seat. Speak, and I will answer.";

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
