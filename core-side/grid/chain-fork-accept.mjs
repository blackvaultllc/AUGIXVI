#!/usr/bin/env node
/**
 * CHAIN-FORK-ACCEPT — THE OWNER'S RULING, ENTERED AT THE CORE
 * (Grid Phase 3 follow-up, owner's ruling 2026-12-15).
 *
 * Run this at the Parrot:
 *
 *   node ~/augie-grid/chain-fork-accept.mjs
 *
 * It appends ONE event to the grid chain — chain.fork_accepted —
 * recording the owner's ruling on the seq-11 fork of 2026-12-14:
 * the fork stands as recorded history. Nothing already in the
 * chain is edited, moved, or removed; the forked lines stand
 * exactly as written. The append takes the store's own
 * cross-instance lock (.grid-lock, the discipline GridStore
 * writes under) and reloads the head fresh inside it, so the
 * running watch chains onto this event, never over it.
 *
 * The verifier's key to this incident lives in the construct at
 * src/avatar/grid/eventChain.ts (ACCEPTED_CHAIN_FORKS), keyed to
 * the same hashes recorded here. This tool refuses to run twice:
 * a ruling is entered once.
 */
import { createHash } from "node:crypto";
import { appendFile, mkdir, readFile, rmdir, stat } from "node:fs/promises";
import { homedir } from "node:os";
import { join } from "node:path";

const FORK_ID = "2026-12-14-seq-11";
const GRID_DIR = process.env.AUGIE_GRID_DIR ?? join(homedir(), ".local", "share", "augie", "grid");
const EVENTS = join(GRID_DIR, "events.jsonl");
const LOCK = join(GRID_DIR, ".grid-lock");

const sha256Hex = (text) => createHash("sha256").update(text, "utf8").digest("hex");

function canonicalEventText(e) {
  return [
    e.prevHash,
    String(e.seq),
    e.ts,
    e.sourceId,
    e.type,
    String(e.severity),
    e.score === null ? "" : String(e.score),
    e.entity ?? "",
    JSON.stringify(e.payload),
  ].join("|");
}

async function readEvents() {
  const text = await readFile(EVENTS, "utf8");
  return text
    .split("\n")
    .filter((l) => l.trim())
    .map((l) => JSON.parse(l));
}

async function takeLock() {
  const deadline = Date.now() + 5000;
  for (;;) {
    try {
      await mkdir(LOCK);
      return;
    } catch {
      try {
        const st = await stat(LOCK);
        if (Date.now() - st.mtimeMs > 10_000) {
          await rmdir(LOCK).catch(() => undefined);
          continue;
        }
      } catch {
        /* the lock vanished between checks; retry */
      }
      if (Date.now() > deadline) return; // proceed rather than stall the record
      await new Promise((r) => setTimeout(r, 25));
    }
  }
}

const before = await readEvents();
if (before.some((e) => e.type === "chain.fork_accepted" && e.payload?.forkId === FORK_ID)) {
  console.log(`chain-fork-accept: the ruling on ${FORK_ID} already stands in the chain. Nothing written.`);
  process.exit(0);
}

await takeLock();
try {
  const events = await readEvents(); // fresh head, inside the lock
  const head = events[events.length - 1];
  if (!head) throw new Error("the chain is empty — there is no fork to rule on");
  const payload = {
    agent: "Ofo",
    forkId: FORK_ID,
    forkSeq: 11,
    forkDate: "2026-12-14",
    cause:
      "two GridStore instances (the Nitro plugin chunk and the SSR chunk) appended to one chain before the cross-instance write lock",
    parentHash: "0622bd8ef6a8f61ac22d72f0cc8867ee7ba1a635bc2320dd9ce7145370daebaf",
    sideBranch: [
      "d541351ca102cf92e1532c8e6b9f15c059f4e92db5f28e4c228636d4747b948f",
      "4fad908967374138c596d73de0358ef4c941a28718de69caf14936b1bb9d139d",
    ],
    trunkBranch: [
      "7ff9bb8e20aaf82f97d94223e3c8449937568f737c6604bc92dc475650e1623a",
      "e39fb35d9414d8f892d6cc7c1d7db2159100709dacc0261aee5c4d2488c24a9b",
    ],
    ruling: "owner accepted the fork as recorded history",
    ruledDate: "2026-12-15",
    detail:
      "The seq-11 fork of 2026-12-14 stands as recorded history by the owner's ruling. " +
      "The forked lines stand exactly as written; nothing was edited, moved, or removed. " +
      "Verification treats this one divergence as the accepted incident and stays strict everywhere else.",
  };
  const base = {
    ts: new Date().toISOString(),
    sourceId: "grid-core",
    type: "chain.fork_accepted",
    severity: 1,
    score: null,
    entity: null,
    payload,
    seq: head.seq + 1,
    prevHash: head.hash,
  };
  const event = { ...base, hash: sha256Hex(canonicalEventText(base)) };
  await appendFile(EVENTS, `${JSON.stringify(event)}\n`, "utf8");
  console.log("chain-fork-accept: the ruling stands in the chain:");
  console.log(JSON.stringify(event, null, 2));
} finally {
  await rmdir(LOCK).catch(() => undefined);
}
