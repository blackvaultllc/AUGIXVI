#!/usr/bin/env node
/**
 * NCHE ỤLỌ — NETWORK WATCH PRODUCER (Grid Phase 2). Runs on the
 * Parrot as the augie-grid-net user service. Every 60s it reads
 * the LAN's own record — `ip neigh`, the default route, and the
 * DHCP lease files — and writes net-state.json into the grid dir.
 * Passive only: it reads what the house network already says.
 */
import { execFile } from "node:child_process";
import { mkdir, readdir, readFile, rename, writeFile } from "node:fs/promises";
import { homedir } from "node:os";
import { join } from "node:path";
import { promisify } from "node:util";

const run = promisify(execFile);
const DIR = process.env.AUGIE_GRID_DIR ?? join(homedir(), ".local", "share", "augie", "grid");
const OUT = join(DIR, "net-state.json");

async function dhcpServers() {
  const servers = new Set();
  const dirs = ["/var/lib/dhcp", "/var/lib/NetworkManager", "/var/lib/dhclient"];
  for (const dir of dirs) {
    try {
      for (const name of await readdir(dir)) {
        if (!/lease/i.test(name)) continue;
        const text = await readFile(join(dir, name), "utf8").catch(() => "");
        for (const m of text.matchAll(/dhcp-server-identifier\s+([0-9.]+)/g)) servers.add(m[1]);
        for (const m of text.matchAll(/SERVER_ADDRESS=([0-9.]+)/g)) servers.add(m[1]);
      }
    } catch {
      /* dir absent on this box */
    }
  }
  return [...servers];
}

async function cycle() {
  let neighText = "";
  let gateway = null;
  try {
    neighText = (await run("ip", ["neigh", "show"])).stdout;
  } catch {
    /* the runtime reads a stale file as a stale source — honest */
  }
  try {
    const route = (await run("ip", ["route", "show", "default"])).stdout;
    gateway = route.match(/default via ([0-9.]+)/)?.[1] ?? null;
  } catch {
    /* unrecorded */
  }
  const state = { atMs: Date.now(), neighText, dhcpServers: await dhcpServers(), gateway };
  await mkdir(DIR, { recursive: true });
  const tmp = `${OUT}.tmp`;
  await writeFile(tmp, JSON.stringify(state), "utf8");
  await rename(tmp, OUT);
}

await cycle().catch(() => undefined);
setInterval(() => {
  cycle().catch(() => undefined);
}, 60_000);
console.log("augie-grid-net: Nche Ụlọ is watching (ip neigh / DHCP record)");
