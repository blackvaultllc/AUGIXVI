#!/usr/bin/env node
/**
 * NCHE — BLE PRESENCE PRODUCER (Grid Phase 2). Runs on the Parrot
 * as the augie-grid-ble user service. Polls the house radio over
 * the PROVEN unprivileged road — bluetoothctl / D-Bus scanning;
 * the raw management path is permission-closed on this box and is
 * left closed. Writes ble-state.json into the grid dir every 30s;
 * the grid runtime scores the sightings. Advertisement-level data
 * only: address hashes, names, RSSI, dwell, visits, adv counts.
 */
import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdir, rename, writeFile } from "node:fs/promises";
import { homedir } from "node:os";
import { join } from "node:path";

const DIR = process.env.AUGIE_GRID_DIR ?? join(homedir(), ".local", "share", "augie", "grid");
const OUT = join(DIR, "ble-state.json");
const KEEP_MS = 10 * 60_000;

const hash = (mac) => createHash("sha256").update(mac.toLowerCase(), "utf8").digest("hex").slice(0, 16);

const devices = new Map();

function note(mac, patch) {
  const now = Date.now();
  let d = devices.get(mac);
  if (!d || now - d.lastSeenMs > KEEP_MS) {
    d = {
      addrHash: hash(mac),
      name: null,
      uuids: [],
      hasManufacturerData: false,
      rssi: -99,
      firstSeenMs: now,
      lastSeenMs: now,
      visits: (d?.visits ?? 0) + 1,
      advCount: 0,
      windowStartMs: now,
    };
    devices.set(mac, d);
  }
  d.lastSeenMs = now;
  d.advCount += 1;
  Object.assign(d, patch);
}

function parseLine(line) {
  const m = line.match(/Device ([0-9A-F:]{17}) (.*)$/i);
  if (!m) return;
  const mac = m[1];
  const rest = m[2];
  if (rest.startsWith("RSSI:")) {
    const rssi = Number(rest.split(":")[1]?.trim());
    if (Number.isFinite(rssi)) note(mac, { rssi });
  } else if (rest.startsWith("Name:")) {
    note(mac, { name: rest.slice(5).trim() || null });
  } else if (rest.startsWith("ManufacturerData")) {
    note(mac, { hasManufacturerData: true });
  } else if (/^[A-Za-z]/.test(rest) && !rest.includes(":")) {
    note(mac, { name: rest.trim() || null });
  } else {
    note(mac, {});
  }
}

async function flush() {
  const now = Date.now();
  const list = [...devices.values()]
    .filter((d) => now - d.lastSeenMs < KEEP_MS)
    .map((d) => ({ ...d, windowMs: Math.max(1, now - d.windowStartMs) }));
  await mkdir(DIR, { recursive: true });
  const tmp = `${OUT}.tmp`;
  await writeFile(tmp, JSON.stringify({ atMs: now, devices: list }), "utf8");
  await rename(tmp, OUT);
}

function runScan() {
  const proc = spawn("bluetoothctl", ["scan", "on"], { stdio: ["ignore", "pipe", "pipe"] });
  let buf = "";
  proc.stdout.on("data", (chunk) => {
    buf += chunk.toString("utf8");
    const lines = buf.split("\n");
    buf = lines.pop() ?? "";
    for (const line of lines) parseLine(line.replace(/\u001b\[[0-9;]*m/g, ""));
  });
  proc.on("exit", () => {
    setTimeout(runScan, 5_000);
  });
  proc.on("error", () => {
    setTimeout(runScan, 10_000);
  });
}

await flush().catch(() => undefined);
runScan();
setInterval(() => {
  flush().catch(() => undefined);
}, 30_000);
console.log("augie-grid-ble: Nche is watching (bluetoothctl scan)");
