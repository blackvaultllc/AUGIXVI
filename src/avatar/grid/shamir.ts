/**
 * SHAMIR SPLIT (Grid Phase 3, item 4) — the master recovery key is
 * never held whole in one place. This module splits a secret into
 * N shares over GF(256); any THRESHOLD of them rebuild the secret,
 * fewer reveal nothing (the reconstruction simply comes out
 * wrong — information-theoretically empty). The split runs ONLY
 * in the owner's own hands, at the core, through the core-side
 * tool (core-side/grid/shamir-split.mjs): he types the secret at
 * his own terminal and names where each share file goes. The
 * system generates no master key, stores no share, and has never
 * seen his — this module is the mathematics, nothing more.
 *
 * GF(256) with the AES field polynomial x^8+x^4+x^3+x+1 (0x11b).
 * Randomness is INJECTED: the tool passes crypto randomness; the
 * tests pass a deterministic stream.
 */

export type Rng = (bytes: Uint8Array) => void;

const EXP = new Uint8Array(512);
const LOG = new Uint8Array(256);
{
  // The generator is 3 (x+1): in the AES field, 2 is NOT a
  // generator (its order divides 51) — a table built on it cycles
  // early and corrupts the arithmetic. 3 generates the full group.
  let x = 1;
  for (let i = 0; i < 255; i++) {
    EXP[i] = x;
    LOG[x] = i;
    const x2 = x << 1;
    x = (x2 & 0x100 ? x2 ^ 0x11b : x2) ^ x; // multiply by 3
  }
  for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255]!;
}

function mul(a: number, b: number): number {
  if (a === 0 || b === 0) return 0;
  return EXP[LOG[a]! + LOG[b]!]!;
}

function div(a: number, b: number): number {
  if (a === 0) return 0;
  if (b === 0) throw new Error("shamir: division by zero");
  return EXP[LOG[a]! - LOG[b]! + 255]!;
}

/** One share: [x, y0, y1, …] — x is the share's identity (1..n). */
export type ShamirShare = Uint8Array;

export function splitSecret(secret: Uint8Array, n: number, threshold: number, rng: Rng): ShamirShare[] {
  if (threshold < 2 || threshold > n || n > 255) {
    throw new Error("shamir: need 2 <= threshold <= n <= 255");
  }
  if (secret.length === 0) throw new Error("shamir: empty secret");
  // One polynomial per secret byte: a0 = the byte, a1..a(k-1) random.
  const coeffs: Uint8Array[] = [];
  for (let i = 0; i < secret.length; i++) {
    const c = new Uint8Array(threshold);
    c[0] = secret[i]!;
    rng(c.subarray(1));
    coeffs.push(c);
  }
  const shares: ShamirShare[] = [];
  for (let x = 1; x <= n; x++) {
    const share = new Uint8Array(secret.length + 1);
    share[0] = x;
    for (let i = 0; i < secret.length; i++) {
      // Horner at this x.
      let y = 0;
      const c = coeffs[i]!;
      for (let j = threshold - 1; j >= 0; j--) {
        y = mul(y, x) ^ c[j]!;
      }
      share[i + 1] = y;
    }
    shares.push(share);
  }
  return shares;
}

/** Rebuild from any threshold of shares (Lagrange at x=0). Fewer
 * shares — or a tampered share — reconstruct a WRONG secret; the
 * caller proves the rebuild against a known check value. */
export function combineShares(shares: ShamirShare[]): Uint8Array {
  if (shares.length === 0) throw new Error("shamir: no shares");
  const len = shares[0]!.length - 1;
  const out = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    let y = 0;
    for (let j = 0; j < shares.length; j++) {
      const xj = shares[j]![0]!;
      let num = 1;
      let den = 1;
      for (let m = 0; m < shares.length; m++) {
        if (m === j) continue;
        const xm = shares[m]![0]!;
        num = mul(num, xm);
        den = mul(den, xj ^ xm);
      }
      y ^= mul(shares[j]![i + 1]!, div(num, den));
    }
    out[i] = y;
  }
  return out;
}

export function shareToHex(share: ShamirShare): string {
  return [...share].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export function shareFromHex(hex: string): ShamirShare {
  const clean = hex.trim();
  if (clean.length % 2 !== 0 || /[^0-9a-f]/i.test(clean)) throw new Error("shamir: bad share hex");
  const out = new Uint8Array(clean.length / 2);
  for (let i = 0; i < out.length; i++) out[i] = parseInt(clean.slice(i * 2, i * 2 + 2), 16);
  return out;
}

export const SHAMIR_WORDS =
  "The master recovery key is split by Shamir's scheme: N shares, any threshold of them rebuild it, fewer reveal nothing. " +
  "The split runs only in the owner's hands at the core (shamir-split) — he types the secret at his own terminal and names where each share goes. " +
  "The system has never seen the key, holds no share, and cannot run the split for him.";
