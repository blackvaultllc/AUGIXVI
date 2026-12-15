/**
 * THE DURESS VAULT (Grid Phase 3, item 4). The grid vault record
 * holds two verifiers: the owner's real passphrase, and a second,
 * DURESS passphrase. Opening with the real word opens the real
 * vault. Opening with the duress word opens a DECOY — a sparse,
 * plausible vault with nothing in it worth taking — and raises a
 * QUIET alert: the chained record and the out-of-band outbox learn
 * of it; the screen in front of whoever forced the opening shows
 * nothing but the decoy.
 *
 * Both words are set ONLY by the owner's hand at the core
 * (core-side/grid/vault-set.mjs): he types them at his own
 * terminal; the box stores salted scrypt hashes, never the words.
 * Nothing in the deck can set, read, or change either word — the
 * deck can only present a word and be told real / decoy / denied,
 * and even the decoy answer is worded as an ordinary opening.
 *
 * Hashing is INJECTED (the server passes scrypt; tests pass a
 * plain hash) to keep the module pure.
 */

export interface VaultVerifiers {
  realSalt: string;
  realHash: string;
  duressSalt: string;
  duressHash: string;
}

export type VaultHashFn = (passphrase: string, saltHex: string) => string;

export type VaultOpening = "real" | "duress" | "denied";

/** Constant-shape check: both verifiers are always computed, so
 * the road taken leaks nothing by its timing shape. */
export function openVault(v: VaultVerifiers, passphrase: string, hashFn: VaultHashFn): VaultOpening {
  const real = hashFn(passphrase, v.realSalt) === v.realHash;
  const duress = hashFn(passphrase, v.duressSalt) === v.duressHash;
  if (real) return "real";
  if (duress) return "duress";
  return "denied";
}

/** What the decoy shows: a vault that was never filled — which is
 * also, deliberately, close to the truth of a young vault. */
export const DECOY_VAULT_CONTENTS: Array<{ name: string; state: string }> = [
  { name: "Recovery shares", state: "none placed in this vault" },
  { name: "Signing key", state: "not present in this vault" },
  { name: "Backup passphrases", state: "none stored" },
  { name: "Notes", state: "this vault was opened and found nearly empty" },
];

export const VAULT_WORDS =
  "The vault holds two words: the owner's, and a duress word that opens a decoy vault and quietly alerts. " +
  "Both are set only by the owner's hand at the core (vault-set) — the words are never typed into the deck, never stored, and cannot be read back from anywhere. " +
  "Status below says only whether the road is armed.";
