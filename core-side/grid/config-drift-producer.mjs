#!/usr/bin/env node
/**
 * IWU — CONFIG DRIFT PRODUCER (Grid Phase 3, item 3). Runs on the
 * Parrot as the augie-grid-drift user service. Every 30 minutes it
 * hashes the house's own configuration surfaces and writes
 * drift-state.json into the grid dir:
 *   resolv.conf · hosts · sshd_config · the grid's own systemd
 *   user units · the user crontab · the firewall ruleset.
 * The ruleset read (nft / iptables) needs root on this box; run
 * unprivileged it reports readable:false — an honest state the
 * panel names (a sudoers read-only drop-in is the owner's step),
 * never a fabricated hash. The runtime judges every report
 * against the standing baseline; the baseline moves only through
 * the owner's approval gate.
 */
import { execFile } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdir, readdir, readFile, rename, writeFile } from "node:fs/promises";
import { homedir } from "node:os";
import { join } from "node:path";
import { promisify } from "node:util";

const run = promisify(execFile);
const DIR = process.env.AUGIE_GRID_DIR ?? join(homedir(), ".local", "share", "augie", "grid");
const OUT = join(DIR, "drift-state.json");
const sha = (text) => createHash("sha256").update(text, "utf8").digest("hex");

async function fileSurface(path) {
  try {
    return { sha256: sha(await readFile(path, "utf8")), readable: true };
  } catch {
    return { sha256: "", readable: false };
  }
}

async function commandSurface(cmd, args) {
  try {
    const { stdout } = await run(cmd, args, { timeout: 10_000 });
    return { sha256: sha(stdout), readable: true };
  } catch {
    return { sha256: "", readable: false };
  }
}

/** The user crontab, read on its own terms: `crontab -l` exits
 * nonzero with "no crontab for <user>" when the user simply has
 * none — that is an ANSWER (the surface stands empty), not a
 * failure to read. Empty hashes clean, and the surface stands
 * readable from the first cycle it is asked. Any other failure
 * stays unreadable, as before. (Corrected 2026-12-15: the
 * surface read UNREADABLE on this core for exactly this
 * reason — the owner has no user crontab.) */
async function crontabSurface() {
  try {
    const { stdout } = await run("crontab", ["-l"], { timeout: 10_000 });
    return { sha256: sha(stdout), readable: true };
  } catch (err) {
    if (/no crontab for/i.test(String(err?.stderr ?? ""))) {
      return { sha256: sha(""), readable: true };
    }
    return { sha256: "", readable: false };
  }
}

async function unitsSurface() {
  const dir = join(homedir(), ".config", "systemd", "user");
  try {
    const parts = [];
    for (const name of (await readdir(dir)).sort()) {
      if (!name.startsWith("augie")) continue;
      parts.push(`== ${name}\n${await readFile(join(dir, name), "utf8").catch(() => "")}`);
    }
    return { sha256: sha(parts.join("\n")), readable: true };
  } catch {
    return { sha256: "", readable: false };
  }
}

async function cycle() {
  const surfaces = {
    "resolv.conf": await fileSurface("/etc/resolv.conf"),
    hosts: await fileSurface("/etc/hosts"),
    sshd_config: await fileSurface("/etc/ssh/sshd_config"),
    "systemd-user-units": await unitsSurface(),
    crontab: await crontabSurface(),
    "firewall-ruleset": await commandSurface("nft", ["list", "ruleset"]),
  };
  await mkdir(DIR, { recursive: true });
  const tmp = `${OUT}.tmp`;
  await writeFile(tmp, JSON.stringify({ atMs: Date.now(), surfaces }), "utf8");
  await rename(tmp, OUT);
}

await cycle().catch(() => undefined);
setInterval(() => {
  cycle().catch(() => undefined);
}, 1_800_000);
console.log("augie-grid-drift: Iwu is holding the house configuration record");
