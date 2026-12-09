#!/usr/bin/env node
/**
 * REFRESH THE DEFENSE REGISTER SNAPSHOT (owner order 2026-12-09).
 *
 * Montu's morning paper appends new entries to the register file
 * (~/workspace/your_files/security-system/major-incidents-register.md).
 * This script re-reads that file, splits it into its named entries,
 * and rewrites src/avatar/defenseRegisterData.ts — the snapshot the
 * construct carries on BOTH surfaces (the app cannot read the
 * workspace file from the Parrot or the Worker; where a register
 * file IS mounted beside the app, defenseRegister.server.ts reads
 * it live and the snapshot is only the fallback).
 *
 * The snapshot holds raw entry texts only. All structuring —
 * prevention extraction, the five frameworks, the speed
 * benchmarks — happens in the tested pure module
 * (src/avatar/defenseRegister.ts), so this script and the live
 * road can never disagree about what an entry says.
 *
 * Usage: node scripts/refresh-defense-register.mjs [register-path]
 * Then commit the regenerated file and deploy as usual — the
 * deploy is what carries the new knowledge to both surfaces.
 */
import { readFile, writeFile } from "node:fs/promises";
import { homedir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const DEFAULT_REGISTER = join(
  homedir(),
  "workspace/your_files/security-system/major-incidents-register.md",
);

/**
 * The split rule — mirrored in defenseRegister.ts
 * (splitRegisterEntries) and pinned there by tests: an entry
 * starts at a "- NAME — …" line; its text continues through
 * wrapped lines (indented, or flush while no blank line has
 * intervened); a blank line followed by a flush non-entry line
 * (a section note, a "Filed …" line, a rule) ends the entry.
 */
export function splitRegisterEntries(text) {
  const entries = [];
  let current = null;
  let blankPending = false;
  for (const rawLine of text.split("\n")) {
    const line = rawLine.replace(/\s+$/, "");
    const entryStart = line.match(/^- (.+?) — (.*)$/);
    if (entryStart) {
      if (current) entries.push(current);
      current = { name: entryStart[1].trim(), text: entryStart[2].trim() };
      blankPending = false;
      continue;
    }
    if (!current) continue;
    if (line.trim() === "") {
      blankPending = true;
      continue;
    }
    const indented = /^ {2,}\S/.test(line);
    if (blankPending && !indented) {
      entries.push(current);
      current = null;
      blankPending = false;
      continue;
    }
    blankPending = false;
    current.text += `\n${line.trim()}`;
  }
  if (current) entries.push(current);
  return entries
    .map((entry) => ({ name: entry.name, text: entry.text.replace(/\s+/g, " ").trim() }))
    .filter((entry) => entry.name.length > 0 && entry.text.length > 0);
}

async function main() {
  const registerPath = process.argv[2] ?? DEFAULT_REGISTER;
  const text = await readFile(registerPath, "utf8");
  const entries = splitRegisterEntries(text);
  if (entries.length < 10) {
    throw new Error(
      `Only ${entries.length} entries split from ${registerPath} — refusing to write a gutted snapshot.`,
    );
  }
  const outPath = join(
    dirname(fileURLToPath(import.meta.url)),
    "../src/avatar/defenseRegisterData.ts",
  );
  const body = `/**
 * DEFENSE REGISTER — GENERATED SNAPSHOT. DO NOT EDIT BY HAND.
 *
 * Generated ${new Date().toISOString()} by
 * scripts/refresh-defense-register.mjs from Montu's register
 * (~/workspace/your_files/security-system/major-incidents-register.md),
 * ${entries.length} entries. Refresh: Montu's morning paper appends
 * to the register; run the script, commit, and deploy — the
 * deploy carries the new knowledge to both surfaces. Where a
 * register file is mounted beside the app (AUGIE_DEFENSE_REGISTER_PATH),
 * the server reads it live and this snapshot is the fallback.
 *
 * Raw entry texts only — defenseRegister.ts does the structuring.
 */
export interface DefenseRegisterSnapshotEntry {
  name: string;
  text: string;
}

export const DEFENSE_REGISTER_SNAPSHOT: {
  generatedAt: string;
  sourcePath: string;
  entries: readonly DefenseRegisterSnapshotEntry[];
} = {
  generatedAt: ${JSON.stringify(new Date().toISOString())},
  sourcePath: ${JSON.stringify(registerPath)},
  entries: ${JSON.stringify(entries, null, 2)},
};
`;
  await writeFile(outPath, body, "utf8");
  console.log(`Wrote ${entries.length} entries to ${outPath}`);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  await main();
}
