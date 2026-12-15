#!/usr/bin/env node
/**
 * SHAMIR-SPLIT — THE OWNER'S HAND ONLY (Grid Phase 3, item 4).
 * Run this at the Parrot, in your own terminal:
 *
 *   node ~/augie-grid/shamir-split.mjs <shares> <threshold> <out-path-1> [out-path-2 …]
 *
 * Example: node ~/augie-grid/shamir-split.mjs 5 3 ~/share-a.txt ~/share-b.txt …
 *
 * It asks for the master recovery secret ONCE (no echo), splits it
 * (the mathematics is the construct's shamir module, inlined here
 * so this tool stands alone), writes one share per output path
 * (mode 0600), then proves the split in memory: threshold shares
 * rebuild a value whose hash matches the secret's hash. The
 * secret itself is never printed, never written, and leaves this
 * process only as shares — to the places YOU named.
 */
import { createHash, randomBytes } from "node:crypto";
import { writeFile } from "node:fs/promises";
import { createInterface } from "node:readline";

if (!process.stdin.isTTY) {
  console.error("shamir-split: run this in your own terminal at the core.");
  process.exit(1);
}
const [nArg, kArg, ...paths] = process.argv.slice(2);
const n = Number(nArg);
const threshold = Number(kArg);
if (!Number.isInteger(n) || !Number.isInteger(threshold) || threshold < 2 || threshold > n || paths.length !== n) {
  console.error("usage: shamir-split.mjs <shares> <threshold> <out-path> × shares   (2 <= threshold <= shares)");
  process.exit(1);
}

/* --- GF(256) Shamir, the same mathematics as src/avatar/grid/shamir.ts --- */
const EXP = new Uint8Array(512);
const LOG = new Uint8Array(256);
{
  // Generator 3 (x+1) — in the AES field 2 is not a generator.
  let x = 1;
  for (let i = 0; i < 255; i++) {
    EXP[i] = x;
    LOG[x] = i;
    const x2 = x << 1;
    x = (x2 & 0x100 ? x2 ^ 0x11b : x2) ^ x;
  }
  for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255];
}
const mul = (a, b) => (a === 0 || b === 0 ? 0 : EXP[LOG[a] + LOG[b]]);
const div = (a, b) => (a === 0 ? 0 : EXP[LOG[a] - LOG[b] + 255]);

function split(secret, nShares, k) {
  const coeffs = [];
  for (let i = 0; i < secret.length; i++) {
    const c = new Uint8Array(k);
    c[0] = secret[i];
    randomBytes(k - 1).forEach((v, j) => (c[j + 1] = v));
    coeffs.push(c);
  }
  const shares = [];
  for (let x = 1; x <= nShares; x++) {
    const share = new Uint8Array(secret.length + 1);
    share[0] = x;
    for (let i = 0; i < secret.length; i++) {
      let y = 0;
      for (let j = k - 1; j >= 0; j--) y = mul(y, x) ^ coeffs[i][j];
      share[i + 1] = y;
    }
    shares.push(share);
  }
  return shares;
}

function combine(shares) {
  const len = shares[0].length - 1;
  const out = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    let y = 0;
    for (let j = 0; j < shares.length; j++) {
      const xj = shares[j][0];
      let num = 1;
      let den = 1;
      for (let m = 0; m < shares.length; m++) {
        if (m === j) continue;
        num = mul(num, shares[m][0]);
        den = mul(den, xj ^ shares[m][0]);
      }
      y ^= mul(shares[j][i + 1], div(num, den));
    }
    out[i] = y;
  }
  return out;
}

function askHidden(prompt) {
  return new Promise((resolve) => {
    const rl = createInterface({ input: process.stdin, output: process.stdout });
    rl._writeToOutput = () => {};
    process.stdout.write(prompt);
    rl.question("", (answer) => {
      rl.close();
      process.stdout.write("\n");
      resolve(answer);
    });
  });
}

const word = await askHidden("Master recovery secret (no echo): ");
if (word.length < 8) {
  console.error("shamir-split: too short. Nothing was written.");
  process.exit(1);
}
const secret = new TextEncoder().encode(word);
const shares = split(secret, n, threshold);
const hex = (s) => [...s].map((b) => b.toString(16).padStart(2, "0")).join("");
for (let i = 0; i < n; i++) {
  await writeFile(paths[i], `${hex(shares[i])}\n`, { encoding: "utf8", mode: 0o600 });
}
// Proof in memory: the first `threshold` shares rebuild the secret's hash.
const rebuilt = combine(shares.slice(0, threshold));
const h = (u8) => createHash("sha256").update(u8).digest("hex");
if (h(rebuilt) !== h(secret)) {
  console.error("shamir-split: PROOF FAILED — the shares do not rebuild the secret. Delete the share files and run again.");
  process.exit(1);
}
console.log(`shamir-split: ${n} shares written to the paths you named; any ${threshold} rebuild the secret. Proof passed in memory. The secret was never printed or stored.`);
