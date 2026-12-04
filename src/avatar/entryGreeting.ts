/**
 * OSIRIS SPEAKS FIRST — THE ENTRY GREETING (owner order
 * 2026-12-01): entering the stage is a GREETING RITUAL, and
 * Osiris opens it. His line is an OPENING, not a welcome that
 * assumes the visitor is already known: he speaks first, as is
 * his place, in his royal register with the Egyptian opening
 * the house uses (ankh, udja, seneb — life, prosperity,
 * health), and he INVITES the Captain's answer — recognition
 * completes when the Captain answers with the greeting words.
 * The full greeting gate that follows the answer is a separate
 * build, on the Captain's word, once he picks the exact words;
 * this module carries only the opening line and its
 * once-per-session guard.
 *
 * The stage speaks the line through the brain's own voice path
 * and it stands in the conversation record like every spoken
 * line (ollamaAI.speak with the greeting flag — the Egyptian
 * gate may dress it further, as it dresses every greeting).
 * Plain data + the guard, unit-testable per the repo's rules.
 */

/** Osiris's opening line on entry — he speaks first. */
export const OSIRIS_ENTRY_GREETING =
  "Ankh, udja, seneb — life, prosperity, and health upon you. " +
  "I am Osiris, and I speak first, as is my place in this house. " +
  "Answer me with the greeting, Captain, and be known.";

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
