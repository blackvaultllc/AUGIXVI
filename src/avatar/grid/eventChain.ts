/**
 * HASH-CHAINED EVENT RECORD — tamper-evident, append-only (Grid
 * Phase 2, from Claude's schema.sql events table, adapted from
 * Postgres triggers to the house stack: a JSONL record on the core,
 * each entry carrying the hash of the one before it). Any edit,
 * deletion or reordering breaks the chain and verifyChain() names
 * the first broken link. The hash function is INJECTED so this
 * module stays pure: the server store passes node:crypto SHA-256;
 * tests pass the same.
 *
 * The construct's own activity rides this same chain (agent audit):
 * what it read, what it proposed, which brain answered — type
 * "agent.*" — so the watcher is watched by the same record.
 */

export interface GridEvent {
  seq: number;
  /** ISO timestamp, server time on the core. */
  ts: string;
  sourceId: string;
  /** ble.suspect | wifi.deauth_flood | gate.knock | agent.tool_call | … */
  type: string;
  /** 0 info .. 4 critical. */
  severity: number;
  /** Confidence 0..1 for suspects; null for plain facts. */
  score: number | null;
  /** Hashed entity (behavior, not identity); null when none. */
  entity: string | null;
  payload: Record<string, unknown>;
  prevHash: string;
  hash: string;
}

export type HashFn = (text: string) => string;

export const GENESIS_HASH = "0".repeat(64);

export function canonicalEventText(e: Omit<GridEvent, "hash">): string {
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

/** Build the next chained event. seq/prevHash come from the chain head. */
export function chainEvent(
  head: { seq: number; hash: string } | null,
  draft: Omit<GridEvent, "seq" | "prevHash" | "hash">,
  hashFn: HashFn,
): GridEvent {
  const seq = (head?.seq ?? 0) + 1;
  const prevHash = head?.hash ?? GENESIS_HASH;
  const base = { ...draft, seq, prevHash };
  return { ...base, hash: hashFn(canonicalEventText(base)) };
}

export interface ChainBreak {
  seq: number;
  reason: "prev-mismatch" | "hash-mismatch" | "seq-gap";
}

/**
 * AN ACCEPTED FORK — a divergence the owner has ruled on and
 * accepted AS RECORDED HISTORY. Verification stays strict
 * everywhere: a ruling carries the fork exactly as it stands in
 * the record — the seq it split at, the hash of the last whole
 * event before it, every forked line's (seq, prevHash, hash) in
 * file order, and the trunk tip the chain resumed from — and the
 * walk crosses ONLY that exact window. Every forked line is still
 * hash-checked against its own contents. A divergence that does
 * not match a ruling to the hash, a second divergence anywhere,
 * or any tampering inside the window is a break, exactly as
 * before. The ruling itself stands in the chain as a
 * chain.fork_accepted event; this constant is the verifier's key
 * to that one recorded incident, never a general weakening.
 */
export interface AcceptedChainFork {
  /** Stable id, carried in the chain.fork_accepted event. */
  id: string;
  /** The seq both branches first carry — the divergence point. */
  forkSeq: number;
  /** Hash of the last whole-chain event before the fork. */
  parentHash: string;
  /** The divergence window in file order: the trunk's first forked
   * line, then every forked line after it, both branches. */
  window: Array<{ seq: number; prevHash: string; hash: string }>;
  /** The trunk branch's tip inside the window: the next whole
   * event carries seq trunkTipSeq + 1 and prevHash trunkTipHash. */
  trunkTipSeq: number;
  trunkTipHash: string;
  /** The ruling, in words, for every surface that reports it. */
  note: string;
}

/**
 * THE ONE ACCEPTED FORK (owner's ruling, 2026-12-15): on
 * 2026-12-14 the built bundle's two GridStore instances (the
 * Nitro plugin chunk and the SSR chunk) appended to one chain
 * before the cross-instance write lock, and the chain forked at
 * seq 11 — two children of seq 10, each followed by its own
 * seq 12, the trunk resuming from the redteam.run branch when the
 * store's head reload settled on the last line in the file. The
 * forked lines stand exactly as written; the owner accepted the
 * fork as recorded history. Keyed to the live record's hashes,
 * read off the core on 2026-12-15.
 */
export const ACCEPTED_CHAIN_FORKS: AcceptedChainFork[] = [
  {
    id: "2026-12-14-seq-11",
    forkSeq: 11,
    parentHash: "0622bd8ef6a8f61ac22d72f0cc8867ee7ba1a635bc2320dd9ce7145370daebaf",
    window: [
      {
        seq: 11,
        prevHash: "0622bd8ef6a8f61ac22d72f0cc8867ee7ba1a635bc2320dd9ce7145370daebaf",
        hash: "d541351ca102cf92e1532c8e6b9f15c059f4e92db5f28e4c228636d4747b948f",
      },
      {
        seq: 11,
        prevHash: "0622bd8ef6a8f61ac22d72f0cc8867ee7ba1a635bc2320dd9ce7145370daebaf",
        hash: "7ff9bb8e20aaf82f97d94223e3c8449937568f737c6604bc92dc475650e1623a",
      },
      {
        seq: 12,
        prevHash: "d541351ca102cf92e1532c8e6b9f15c059f4e92db5f28e4c228636d4747b948f",
        hash: "4fad908967374138c596d73de0358ef4c941a28718de69caf14936b1bb9d139d",
      },
      {
        seq: 12,
        prevHash: "7ff9bb8e20aaf82f97d94223e3c8449937568f737c6604bc92dc475650e1623a",
        hash: "e39fb35d9414d8f892d6cc7c1d7db2159100709dacc0261aee5c4d2488c24a9b",
      },
    ],
    trunkTipSeq: 12,
    trunkTipHash: "e39fb35d9414d8f892d6cc7c1d7db2159100709dacc0261aee5c4d2488c24a9b",
    note:
      "the seq-11 fork of 2026-12-14 (two GridStore instances, one chain) stands as accepted history by the owner's ruling of 2026-12-15 — the forked lines stand exactly as written",
  },
];

export interface ChainVerdict {
  /** The first break, or null when the chain verifies whole —
   * across any accepted fork the walk was keyed to. */
  break: ChainBreak | null;
  /** The recorded forks the walk crossed, in order. */
  accepted: AcceptedChainFork[];
}

/**
 * Verify a whole chain in order, honoring the owner's recorded
 * rulings. The walk is the strict walk until a divergence; at a
 * divergence, only a ruling whose window opens with the exact
 * event just consumed (same seq, prevHash and hash, off the
 * ruling's recorded parent) can carry the walk across, and the
 * rest of the window must follow in file order exactly as
 * recorded — every line still hash-checked. The walk then
 * resumes from the ruling's trunk tip. Anything else is the
 * break the strict walk would have named.
 */
export function verifyChainWithRulings(
  events: GridEvent[],
  hashFn: HashFn,
  rulings: AcceptedChainFork[] = ACCEPTED_CHAIN_FORKS,
): ChainVerdict {
  const accepted: AcceptedChainFork[] = [];
  const used = new Set<string>();
  let prevHash = GENESIS_HASH;
  let expectedSeq = 1;
  let last: GridEvent | null = null;
  let hashBeforeLast = GENESIS_HASH;
  let i = 0;
  while (i < events.length) {
    const e = events[i]!;
    if (e.seq === expectedSeq && e.prevHash === prevHash) {
      if (e.hash !== hashFn(canonicalEventText(e))) {
        return { break: { seq: e.seq, reason: "hash-mismatch" }, accepted };
      }
      hashBeforeLast = prevHash;
      last = e;
      prevHash = e.hash;
      expectedSeq += 1;
      i += 1;
      continue;
    }
    // A divergence. Only the one recorded fork, opened exactly
    // here, can carry the walk across.
    const ruling = rulings.find(
      (r) =>
        !used.has(r.id) &&
        last !== null &&
        r.forkSeq === last.seq &&
        r.parentHash === hashBeforeLast &&
        r.window.length >= 2 &&
        r.window[0]!.seq === last.seq &&
        r.window[0]!.prevHash === last.prevHash &&
        r.window[0]!.hash === last.hash,
    );
    if (!ruling) {
      return {
        break: { seq: e.seq, reason: e.seq !== expectedSeq ? "seq-gap" : "prev-mismatch" },
        accepted,
      };
    }
    for (let w = 1; w < ruling.window.length; w += 1) {
      const want = ruling.window[w]!;
      const got = events[i];
      if (!got) return { break: { seq: want.seq, reason: "seq-gap" }, accepted };
      if (got.seq !== want.seq) return { break: { seq: got.seq, reason: "seq-gap" }, accepted };
      if (got.prevHash !== want.prevHash) {
        return { break: { seq: got.seq, reason: "prev-mismatch" }, accepted };
      }
      if (got.hash !== want.hash || got.hash !== hashFn(canonicalEventText(got))) {
        return { break: { seq: got.seq, reason: "hash-mismatch" }, accepted };
      }
      i += 1;
    }
    used.add(ruling.id);
    accepted.push(ruling);
    expectedSeq = ruling.trunkTipSeq + 1;
    prevHash = ruling.trunkTipHash;
    last = null;
    hashBeforeLast = ruling.parentHash;
  }
  return { break: null, accepted };
}

/** Verify a whole chain in order. Returns the first break, or null when whole. */
export function verifyChain(events: GridEvent[], hashFn: HashFn): ChainBreak | null {
  let prevHash = GENESIS_HASH;
  let expectedSeq = 1;
  for (const e of events) {
    if (e.seq !== expectedSeq) return { seq: e.seq, reason: "seq-gap" };
    if (e.prevHash !== prevHash) return { seq: e.seq, reason: "prev-mismatch" };
    if (e.hash !== hashFn(canonicalEventText(e))) return { seq: e.seq, reason: "hash-mismatch" };
    prevHash = e.hash;
    expectedSeq += 1;
  }
  return null;
}

export function parseChainLine(line: string): GridEvent | null {
  try {
    const v = JSON.parse(line) as GridEvent;
    if (typeof v.seq !== "number" || typeof v.hash !== "string" || typeof v.type !== "string") {
      return null;
    }
    return v;
  } catch {
    return null;
  }
}

export function serializeEvent(e: GridEvent): string {
  return `${JSON.stringify(e)}\n`;
}
