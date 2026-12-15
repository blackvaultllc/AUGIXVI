#!/usr/bin/env node
/**
 * VAULT-SET — THE OWNER'S HAND ONLY (Grid Phase 3, item 4).
 * Run this at the Parrot, in your own terminal:
 *
 *   node ~/augie-grid/vault-set.mjs
 *
 * It asks for the real vault passphrase and the duress passphrase
 * (neither echoes), stores salted scrypt hashes in the grid dir
 * (vault-verifiers.json, mode 0600), and forgets the words. The
 * construct can then CHECK a presented word — it can never read
 * one back, and neither can this tool. Running it again replaces
 * both words. Nothing here is ever run by the system itself.
 */
import { randomBytes, scryptSync } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import { homedir } from "node:os";
import { join } from "node:path";
import { createInterface } from "node:readline";

if (!process.stdin.isTTY) {
  console.error("vault-set: run this in your own terminal at the core.");
  process.exit(1);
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

const real = await askHidden("Real vault passphrase (no echo): ");
const real2 = await askHidden("Again, to be sure: ");
if (real !== real2 || real.length < 8) {
  console.error("vault-set: the two entries differ or the word is too short. Nothing was written.");
  process.exit(1);
}
const duress = await askHidden("Duress passphrase — opens the decoy (no echo): ");
const duress2 = await askHidden("Again, to be sure: ");
if (duress !== duress2 || duress.length < 8 || duress === real) {
  console.error("vault-set: the duress entries differ, are too short, or match the real word. Nothing was written.");
  process.exit(1);
}

const hash = (word, salt) => scryptSync(word, salt, 32).toString("hex");
const realSalt = randomBytes(16).toString("hex");
const duressSalt = randomBytes(16).toString("hex");
const verifiers = {
  realSalt,
  realHash: hash(real, realSalt),
  duressSalt,
  duressHash: hash(duress, duressSalt),
};
const dir = process.env.AUGIE_GRID_DIR ?? join(homedir(), ".local", "share", "augie", "grid");
await mkdir(dir, { recursive: true });
await writeFile(join(dir, "vault-verifiers.json"), JSON.stringify(verifiers), { encoding: "utf8", mode: 0o600 });
console.log("vault-set: verifiers written. The duress road is armed. The words themselves are nowhere on this box.");
