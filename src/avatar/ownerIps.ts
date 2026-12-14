/**
 * OWNER ADDRESSES — the gate knows the owner's own
 * addresses (owner order 2026-12-14 ~17:13 CST).
 *
 * On 2026-12-14 the owner typed the creator's name at his
 * own gate from his own address, the door counted it
 * wrong three times (the entry-name defect, closed the
 * same day in loginDoor.ts), and the count stood against
 * his address. His orders: reset that, and "make sure it
 * knows my IP for my devices so I won't have to go through
 * this type of lockout again."
 *
 * The law this module carries:
 *
 *   · An address the gate's own attempt log shows opening
 *     the OPERATOR door is an owner address — the log is
 *     the seed (deriveOwnerIpsFromAttempts), and every new
 *     operator opening adds its address (noteOwnerIp).
 *   · Attempts from an owner address are LOGGED like every
 *     attempt — nothing at his door goes unrecorded — but
 *     they NEVER count as strikes, and an owner address
 *     can never be blocked, flagged, or restricted.
 *   · The moment an address is recognized, any strike
 *     record standing against it is released — that is
 *     the reset, executed by the registry itself in the
 *     same transaction that recognizes the address.
 *
 * The list lives only in the operator registry — the
 * protected server-side store (the Durable Object online,
 * the local registry file on the core). It never stands
 * in client code, and no address is written here by hand:
 * the log seeds it, the owner's own entries extend it.
 *
 * Plain TS, no I/O — the registry runs it, the tests pin it.
 */
import { isDoorIpUsable } from "./doorStrikes";
import type { GateNameAttempt } from "./gateWatch";

export interface OwnerIpRecord {
  /** The recognized owner address. */
  ip: string;
  /** ISO time the address was first recognized. */
  firstSeenAt: string;
  /** ISO time of the latest operator opening from it. */
  lastSeenAt: string;
}

export type OwnerIpsMap = Record<string, OwnerIpRecord>;

const TIME_MAX_LENGTH = 64;
const MAP_MAX_ENTRIES = 512;

function isTimeString(value: unknown): value is string {
  return typeof value === "string" && value.length > 0 && value.length <= TIME_MAX_LENGTH;
}

function sanitizeRecord(ip: string, value: unknown): OwnerIpRecord | null {
  if (typeof value !== "object" || value === null) return null;
  const record = value as Partial<OwnerIpRecord>;
  if (!isTimeString(record.firstSeenAt) || !isTimeString(record.lastSeenAt)) return null;
  return { ip, firstSeenAt: record.firstSeenAt, lastSeenAt: record.lastSeenAt };
}

/** The stored owner-address map, cleaned. */
export function sanitizeOwnerIps(value: unknown): OwnerIpsMap {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return {};
  const map: OwnerIpsMap = {};
  for (const [ip, raw] of Object.entries(value)) {
    if (Object.keys(map).length >= MAP_MAX_ENTRIES) break;
    if (!isDoorIpUsable(ip)) continue;
    const record = sanitizeRecord(ip, raw);
    if (record) map[ip] = record;
  }
  return map;
}

/** True when the address stands recognized as the owner's. */
export function isOwnerIp(map: OwnerIpsMap, ip: string): boolean {
  return ip in map;
}

/**
 * The seed, drawn from the gate's own attempt log: every
 * address the log shows OPENING THE OPERATOR DOOR is an
 * owner address. (An opened learner or violet door is
 * another person's entry, never the owner's mark.)
 */
export function deriveOwnerIpsFromAttempts(attempts: readonly GateNameAttempt[]): Set<string> {
  const ips = new Set<string>();
  for (const attempt of attempts) {
    if (attempt.outcome === "opened" && attempt.door === "operator" && isDoorIpUsable(attempt.ip)) {
      ips.add(attempt.ip);
    }
  }
  return ips;
}

/** Record an operator opening from an address: recognized, with its times. */
export function noteOwnerIp(map: OwnerIpsMap, ip: string, nowIso: string): OwnerIpsMap {
  if (!isDoorIpUsable(ip)) return map;
  const existing = map[ip];
  return {
    ...map,
    [ip]: {
      ip,
      firstSeenAt: existing?.firstSeenAt ?? nowIso,
      lastSeenAt: nowIso,
    },
  };
}

/** Fold a derived set into the stored map (times from the attempts themselves). */
export function foldDerivedOwnerIps(
  map: OwnerIpsMap,
  attempts: readonly GateNameAttempt[],
): OwnerIpsMap {
  let next = map;
  for (const attempt of attempts) {
    if (attempt.outcome === "opened" && attempt.door === "operator" && isDoorIpUsable(attempt.ip)) {
      if (!(attempt.ip in next)) {
        next = noteOwnerIp(next, attempt.ip, attempt.ts);
      }
    }
  }
  return next;
}
