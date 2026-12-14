/**
 * THE GATE RECORD — every name tried at the front door,
 * written down (the gate watch of 2026-12-08, as amended
 * by the owner's orders of 2026-12-14 ~17:11–17:13 CST).
 *
 * What this module is now: the RECORD and nothing else.
 * Every name attempt at the door — right and wrong — is
 * logged with its timestamp, the address it came from,
 * and the name that was tried, in the operator registry
 * (the Durable Object online, the local registry file on
 * the core), where the Captain reads it in his gate log.
 * Wrong names are counted per address (doorStrikes.ts)
 * for that record. A right name is never a strike and
 * always advances, exactly as it always has.
 *
 * What has been REMOVED from the gate's security, by his
 * direct order of 2026-12-14 ~17:11 CST, after the door
 * counted his own typing of the creator's name wrong
 * three times:
 *
 *   · THE LADDER — no line stands at the gate at any
 *     count: no greeting, no correction, no warning, no
 *     notice, spoken or written. The gate face carries
 *     NO text at all (his words: "Don't show any text.
 *     If somebody doesn't know what to type in, that's
 *     their fault."). The emblem and the entry field
 *     stand; nothing explains them.
 *   · MONTU — out of the gate's security arrangement
 *     entirely: no role, no watch, no warning, no name
 *     in this path. (His place in the study record is
 *     not this order and is untouched by it.)
 *   · THE LOCKOUT — there is none, at any count, for
 *     anyone; and the owner's own addresses are
 *     recognized (ownerIps.ts): their attempts are
 *     logged but never counted, and a recognized
 *     address's strike record is released on sight.
 *
 * The consequence of a wrong name is the record itself —
 * as it has been since the watch began.
 *
 * Plain TS, no I/O — the registry runs the record, the
 * tests pin it.
 */
import { isDoorIpUsable, type DoorStrikesMap } from "./doorStrikes";
import type { GodKeyDoor } from "./loginDoor";

/* ---------------- the name-attempt record ---------------- */

/** How a god-name attempt ended: the name opened its door, or it opened nothing. */
export type GateNameOutcome = "opened" | "wrong";

/**
 * One god-name attempt at the front door — right or wrong,
 * every one is written. The timestamp is the server's (the
 * registry stamps it, never the caller), the address is the
 * one the server saw, and the name is the name as typed
 * (trimmed, length-capped — it is evidence, not a credential;
 * the door's answer never depended on hiding it).
 */
export interface GateNameAttempt {
  /** ISO-8601 timestamp, stamped by the server. */
  ts: string;
  /** The source address the server saw. */
  ip: string;
  /** The name as typed at the door. */
  nameTried: string;
  outcome: GateNameOutcome;
  /** The door a right name opened; null for a wrong name. */
  door: GodKeyDoor | null;
  /** The address's wrong-name count after this attempt. */
  strikesAfter: number;
}

/** The longest name the record keeps (the box takes no more than this either). */
export const GATE_NAME_MAX_CHARS = 64;

/** Attempts the registry record holds — a ring; the oldest fall off the end. */
export const GATE_NAME_ATTEMPT_CAP = 300;

/** Attempts one owner read returns, newest first. */
export const GATE_NAME_ATTEMPT_READ_CAP = 200;

const TIME_MAX_LENGTH = 64;

function isTimeString(value: unknown): value is string {
  return typeof value === "string" && value.length > 0 && value.length <= TIME_MAX_LENGTH;
}

function sanitizeAttempt(value: unknown): GateNameAttempt | null {
  if (typeof value !== "object" || value === null) return null;
  const record = value as Partial<GateNameAttempt>;
  if (
    !isTimeString(record.ts) ||
    !isDoorIpUsable(record.ip) ||
    typeof record.nameTried !== "string" ||
    record.nameTried.length === 0 ||
    record.nameTried.length > GATE_NAME_MAX_CHARS ||
    (record.outcome !== "opened" && record.outcome !== "wrong") ||
    (record.door !== null &&
      record.door !== "operator" &&
      record.door !== "violet" &&
      record.door !== "learner") ||
    typeof record.strikesAfter !== "number" ||
    !Number.isInteger(record.strikesAfter) ||
    record.strikesAfter < 0 ||
    record.strikesAfter > 1000
  ) {
    return null;
  }
  return {
    ts: record.ts,
    ip: record.ip,
    nameTried: record.nameTried,
    outcome: record.outcome,
    door: record.door,
    strikesAfter: record.strikesAfter,
  };
}

/** The stored attempt list, cleaned: unusable records dropped, the ring capped. */
export function sanitizeGateNameAttempts(value: unknown): GateNameAttempt[] {
  if (!Array.isArray(value)) return [];
  const attempts: GateNameAttempt[] = [];
  for (const raw of value) {
    const attempt = sanitizeAttempt(raw);
    if (attempt) attempts.push(attempt);
  }
  return attempts.slice(-GATE_NAME_ATTEMPT_CAP);
}

/** Append one attempt, keeping the ring at its cap. Pure — the registry stores the result. */
export function appendGateNameAttempt(
  attempts: GateNameAttempt[],
  attempt: GateNameAttempt,
): GateNameAttempt[] {
  return [...attempts, attempt].slice(-GATE_NAME_ATTEMPT_CAP);
}

/** The owner's read: newest first, capped for the one read. */
export function gateNameAttemptsNewestFirst(attempts: GateNameAttempt[]): GateNameAttempt[] {
  return [...attempts].reverse().slice(0, GATE_NAME_ATTEMPT_READ_CAP);
}

/* ---------------- the flagged list (the owner's review list) ---------------- */

/** One flagged address, as the Captain's gate log shows it. */
export interface GateFlaggedView {
  ip: string;
  strikes: number;
  firstStrikeAt: string;
  lastStrikeAt: string;
}

/**
 * The flagged addresses — every address whose wrong-name
 * count has reached the review mark (three, the count at
 * which the owner himself was caught by the defect of
 * 2026-12-14) — most strikes first, then most recent. The
 * list is the owner's review queue in his gate log, with
 * the release beside each address. It carries no standing
 * and no one's name: the ladder that named standings is
 * removed (owner order 2026-12-14 ~17:11 CST), and owner
 * addresses never appear here at all (ownerIps.ts — their
 * attempts are never counted).
 */
export const GATE_FLAG_REVIEW_STRIKES = 3;

export function gateFlaggedList(map: DoorStrikesMap): GateFlaggedView[] {
  return Object.entries(map)
    .filter(([, record]) => record.strikes >= GATE_FLAG_REVIEW_STRIKES)
    .map(([ip, record]) => ({
      ip,
      strikes: record.strikes,
      firstStrikeAt: record.firstStrikeAt,
      lastStrikeAt: record.lastStrikeAt,
    }))
    .sort((a, b) => b.strikes - a.strikes || b.lastStrikeAt.localeCompare(a.lastStrikeAt));
}
