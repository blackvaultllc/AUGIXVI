#!/usr/bin/env node
/**
 * NCHE IKUKU — WIFI MONITOR PRODUCER (Grid Phase 2). Runs on the
 * Parrot as the augie-grid-wifi user service. Its first job is the
 * honest one: every cycle it checks whether a DEDICATED
 * monitor-mode source exists on this box — an interface actually
 * in monitor mode, with a capture tool present. The house radio
 * carries the connection and is NOT counted. Until a monitor
 * adapter is fitted, it writes monitorPresent:false and the panel
 * stands as a HARDWARE WAIT. Coverage is never faked.
 */
import { execFile } from "node:child_process";
import { mkdir, rename, writeFile } from "node:fs/promises";
import { homedir } from "node:os";
import { join } from "node:path";
import { promisify } from "node:util";

const run = promisify(execFile);
const DIR = process.env.AUGIE_GRID_DIR ?? join(homedir(), ".local", "share", "augie", "grid");
const OUT = join(DIR, "wifi-state.json");

async function cycle() {
  let monitorPresent = false;
  try {
    const iw = (await run("iw", ["dev"])).stdout;
    monitorPresent = /type monitor/.test(iw);
  } catch {
    monitorPresent = false;
  }
  let captureTool = false;
  try {
    await run("which", ["tshark"]);
    captureTool = true;
  } catch {
    captureTool = false;
  }
  const state = {
    atMs: Date.now(),
    monitorPresent: monitorPresent && captureTool,
    window: null,
  };
  await mkdir(DIR, { recursive: true });
  const tmp = `${OUT}.tmp`;
  await writeFile(tmp, JSON.stringify(state), "utf8");
  await rename(tmp, OUT);
}

await cycle().catch(() => undefined);
setInterval(() => {
  cycle().catch(() => undefined);
}, 60_000);
console.log("augie-grid-wifi: Nche Ikuku is standing by (monitor source check)");
