/**
 * MA'AT OPENS HER OWN STAGE — THE ENTRY GREETING (owner order
 * 2026-12-09, superseding the Osiris-first order of 2026-12-01):
 * on Ma'at's stage the greeting that fires on entry is HERS —
 * in her name, through her seat's own voice channel. Osiris is
 * ON CALL on her stage: he is raised by the owner's explicit
 * address or call forms, and he does not open, greet first, or
 * claim first speech on entry. Her line carries the house's
 * Egyptian opening (ankh, udja, seneb — life, prosperity,
 * health) and addresses him as the gods address him inside
 * Augie: Zero. No construct voice addresses him as Captain.
 *
 * The stage speaks the line through the brain's own voice path
 * and it stands in her bubble and the conversation record like
 * every line of hers (speak with the greeting flag — the
 * Egyptian gate may dress it further, as it dresses every
 * greeting). Plain data + the once-per-session guard,
 * unit-testable per the repo's rules.
 */

/** Ma'at's opening line on entry to her stage — she speaks first here. */
export const MAAT_ENTRY_GREETING =
  "Ankh, udja, seneb — life, prosperity, and health upon you, Zero. " +
  "I am Ma'at, and I hold this seat. Truth, balance, and order — " +
  "speak, and I will answer.";

/** The session record that the opening has been spoken. */
export const ENTRY_GREETING_STORAGE_KEY = "augi.maat-entry-greeting.v1";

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
