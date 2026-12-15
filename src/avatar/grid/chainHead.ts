/**
 * PUBLISHED CHAIN HEAD (Grid Phase 3, item 2, in the order decided
 * 2026-12-14). The hash chain proves the record to whoever holds
 * the chain; the published head proves it to everyone else. Once a
 * day Ofo takes the chain's head (last seq + hash), publishes it
 * on roads outside the core's own store, and commits it INTO the
 * chain as the next day begins — so a later rewrite of history
 * cannot match what was already published, and the chain itself
 * carries the proof of what it published.
 *
 * The roads, in the order the box can prove them:
 *  1. The chain itself: the head record is appended as a chained
 *     event (chain.head_published) the following day.
 *  2. The core's public endpoint: /api/grid-chain-head serves the
 *     record from the core's public Funnel address — fetchable by
 *     anyone, from anywhere, the moment it is published.
 *  3. A signed git tag (chain-head-YYYY-MM-DD) on the AUGIXVI
 *     repo, pushed by the core-side publisher when git credentials
 *     stand on the core; until then that road reads WAITING —
 *     CREDENTIALS and nothing pretends it ran.
 *
 * Pure TS: the day key, the record, its canonical statement, and
 * the match check live here; the store and the publisher supply
 * the I/O.
 */

export interface ChainHeadRecord {
  /** The day this head was published, YYYY-MM-DD in the house timezone.
   * The head it names is the chain's head at the moment of publication. */
  date: string;
  /** The chain head at publication: last sequence number… */
  seq: number;
  /** …and its hash. */
  hash: string;
  /** Yesterday's published head, chained into today's statement. */
  prevDate: string | null;
  prevHash: string | null;
  publishedMs: number;
}

export const CHAIN_HEAD_TIMEZONE = "America/Chicago";

/** YYYY-MM-DD for an epoch-ms instant, in the house timezone. */
export function chainDayKey(atMs: number): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: CHAIN_HEAD_TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date(atMs));
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  return `${get("year")}-${get("month")}-${get("day")}`;
}

export function makeChainHead(
  date: string,
  head: { seq: number; hash: string },
  prev: { date: string; hash: string } | null,
  publishedMs: number,
): ChainHeadRecord {
  return {
    date,
    seq: head.seq,
    hash: head.hash,
    prevDate: prev?.date ?? null,
    prevHash: prev?.hash ?? null,
    publishedMs,
  };
}

/** The canonical statement — the exact text a tag signs and the
 * endpoint serves (as JSON of the same fields). */
export function chainHeadStatement(r: ChainHeadRecord): string {
  return [
    "AUGIXVI GRID — CHAIN HEAD",
    `date: ${r.date}`,
    `seq: ${r.seq}`,
    `hash: ${r.hash}`,
    `prev-date: ${r.prevDate ?? "none"}`,
    `prev-hash: ${r.prevHash ?? "none"}`,
    `published-ms: ${r.publishedMs}`,
  ].join("\n");
}

/**
 * Does a published record still match the chain? The record's
 * (seq, hash) must BE an event in the chain — the event at that
 * seq carries that hash — and the chain must verify whole from
 * genesis to that event (checked by the caller's verifyChain over
 * the prefix). Here: the point check.
 */
export function headMatchesEvent(
  record: ChainHeadRecord,
  event: { seq: number; hash: string } | null,
): boolean {
  return event !== null && event.seq === record.seq && event.hash === record.hash;
}

export const CHAIN_HEAD_WORDS =
  "Once a day Ofo publishes the event chain's head — the last entry's number and hash — outside the core's own store: " +
  "on the core's public head endpoint, in a signed git tag when the core's git credentials stand, and inside the chain itself the following day. " +
  "If the record were quietly rewritten afterwards, its head could not match what was already published.";
