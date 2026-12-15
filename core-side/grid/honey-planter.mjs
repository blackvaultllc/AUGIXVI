#!/usr/bin/env node
/**
 * ỌNYÀ — HONEY PLANTER (Grid Phase 3, item 1). Runs on the Parrot
 * as the augie-grid-honey user service. The grid runtime writes
 * honey-manifest.json into the grid dir (the plant list: name,
 * absolute path, exact contents — the contents carry this box's
 * unique canary values and never leave the core). The planter:
 *   - writes each file ONLY if missing (a changed file is
 *     evidence; the planter never overwrites it),
 *   - every 60s reports sha256 / mtime / size / presence for each
 *     planted file into honey-state.json.
 * The runtime judges the report against the planted baseline: a
 * changed hash or a vanished file is a touch, severity 4, in the
 * chained record. A silent read leaves no mark — stated honestly
 * in the panel words; the planter claims nothing more.
 */
import { createHash } from "node:crypto";
import { mkdir, readFile, stat, writeFile } from "node:fs/promises";
import { homedir } from "node:os";
import { dirname, join } from "node:path";

const DIR = process.env.AUGIE_GRID_DIR ?? join(homedir(), ".local", "share", "augie", "grid");
const MANIFEST = join(DIR, "honey-manifest.json");
const OUT = join(DIR, "honey-state.json");
const PLANTED = join(DIR, "honey-planter-state.json");

async function cycle() {
  let manifest = null;
  try {
    manifest = JSON.parse(await readFile(MANIFEST, "utf8"));
  } catch {
    /* no manifest yet — the runtime has not planted; report empty */
  }
  let planted = [];
  try {
    planted = JSON.parse(await readFile(PLANTED, "utf8")).planted ?? [];
  } catch {
    planted = [];
  }
  const files = {};
  for (const f of manifest?.files ?? []) {
    try {
      const st = await stat(f.path);
      const body = await readFile(f.path);
      files[f.name] = {
        sha256: createHash("sha256").update(body).digest("hex"),
        mtimeMs: Math.round(st.mtimeMs),
        size: st.size,
        present: true,
      };
      if (!planted.includes(f.name)) planted.push(f.name);
    } catch {
      // Missing: plant it (never planted) or report the absence (a touch).
      if (planted.includes(f.name)) {
        files[f.name] = { sha256: "", mtimeMs: 0, size: 0, present: false };
      } else {
        try {
          await mkdir(dirname(f.path), { recursive: true });
          await writeFile(f.path, f.contents, { encoding: "utf8", mode: 0o600, flag: "wx" });
          const st = await stat(f.path);
          const body = await readFile(f.path);
          files[f.name] = {
            sha256: createHash("sha256").update(body).digest("hex"),
            mtimeMs: Math.round(st.mtimeMs),
            size: st.size,
            present: true,
          };
          planted.push(f.name);
        } catch {
          files[f.name] = { sha256: "", mtimeMs: 0, size: 0, present: false };
        }
      }
    }
  }
  await writeFile(PLANTED, JSON.stringify({ planted }), "utf8").catch(() => undefined);
  await mkdir(DIR, { recursive: true });
  const tmp = `${OUT}.tmp`;
  await writeFile(tmp, JSON.stringify({ atMs: Date.now(), files }), "utf8");
  const { rename } = await import("node:fs/promises");
  await rename(tmp, OUT);
}

await cycle().catch(() => undefined);
setInterval(() => {
  cycle().catch(() => undefined);
}, 60_000);
console.log("augie-grid-honey: Ọnyà is planting and watching the honey field");
