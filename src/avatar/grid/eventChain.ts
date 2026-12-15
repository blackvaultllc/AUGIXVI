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
