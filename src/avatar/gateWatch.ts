/**
 * THE GATE WATCH — Osiris at the gate, Montu on the law
 * (owner order 2026-12-08).
 *
 * The landing is no longer silent. Osiris stands at the gate
 * over the rain and SPEAKS to whoever lands there, in a few
 * set lines: the greeting that tells a visitor how to sign
 * in, and — when a name is entered wrong — his correction,
 * plainly spoken. Montu watches the gate beside him: wrong
 * names are still counted per address on the server (the
 * doorStrikes record, kept in the operator registry), and
 * the count now has a voice instead of a lock.
 *
 *   · Wrong names 1–2: Osiris corrects. Nothing else changes.
 *   · The THIRD wrong name: Montu warns the visitor — every
 *     name tried at this gate is written in the record, with
 *     the time and the address it came from.
 *   · The FIFTH wrong name: Montu gives the notice — the
 *     address will be sent to the security team, to check
 *     whether it is valid to log into this construct.
 *
 * THERE IS NO LOCKOUT under this law. The cube's restriction
 * (owner order 2026-11-28) is retired by this order: a wrong
 * name never takes the door away — not at three, not at
 * thirty. The consequences are the warning, the notice, and
 * the record: every god-name attempt at the door, right and
 * wrong, is logged with its timestamp, the address it came
 * from, and the name that was tried, in the operator
 * registry — the Durable Object online, the local registry
 * file on the core — where the Captain reads it in his gate
 * log. A right name is never a strike and always advances,
 * exactly as it always has.
 *
 * The notice states facts, and the facts are true because
 * this module's record exists: what is logged (the name
 * tried, the time, the source address), why (so the security
 * team can check whether the address is valid to log in),
 * and who reviews it (the security team — the Captain's gate
 * log flags every warned address for exactly that review).
 *
 * Plain TS, no I/O — the registry runs the record, the gate
 * renders the lines, the tests pin both.
 */
import { isDoorIpUsable, type DoorStrikesMap } from "./doorStrikes";
import type { GodKeyDoor } from "./loginDoor";

/* ---------------- the ladder ---------------- */

/** The wrong-name count at which Montu first speaks: the warning. */
export const GATE_WARN_STRIKES = 3;

/** The wrong-name count at which Montu gives the security-team notice. */
export const GATE_IP_NOTICE_STRIKES = 5;

/** Who is speaking at the gate. */
export type GateSpeaker = "osiris" | "montu";

/** One line standing at the gate: who speaks it, and the words. */
export interface GateLine {
  speaker: GateSpeaker;
  text: string;
}

/**
 * THE GATE GREETING — the first words a visitor meets: who
 * watches the gate, and how to sign in. (Owner orders
 * 2026-12-14: the card speaks as the ASSISTANT'S gate and
 * names the gate-word step — the gate word typed before
 * name and password, on his account and every agent
 * account. The word stood first as the words of the bond;
 * by his order of 2026-12-14 15:51 CST the gate is entered
 * with the name of Chukwu, and the bubble instructs that
 * word. The retired deity-name instruction stands in
 * neither line: it contradicted the gate-word order and
 * the framing law — the seat is his personal assistant,
 * never a deity. The constant keeps its historical export
 * name; the words are the assistant's.)
 */
export const OSIRIS_GATE_GREETING =
  "The assistant watches this gate, under the name of Chukwu, who is named first in all things. To sign in, speak the name of Chukwu first, then your name and your password.";

/** THE GATE CORRECTION — a wrong entry, answered plainly (strikes one and two). */
export const OSIRIS_GATE_CORRECTION =
  "That opens nothing here. Speak the name of Chukwu first, then your name and your password, and the gate will open.";

/**
 * MONTU'S WARNING — spoken at the third wrong name, and
 * standing for the fourth: the law is watching, and the
 * record is real — the name tried, the time, the address.
 */
export function montuGateWarning(strikes: number): string {
  return (
    `The gate speaks: the law is kept at this gate, under the name of Chukwu. ${strikes} wrong names from this address ` +
    "now stand in the gate record — every name tried here is written down, with the time " +
    "and the address it came from."
  );
}

/**
 * MONTU'S NOTICE — spoken at the fifth wrong name and
 * standing after: the address goes to the security team for
 * a validity check, and the record of its attempts stands
 * with it. Every clause is a fact of the record this module
 * defines (the flagged list in the Captain's gate log is
 * the security team's review queue).
 */
export function montuGateIpNotice(strikes: number): string {
  return (
    `The gate speaks: ${strikes} wrong names. This address will be sent to the security team, ` +
    "to check whether it is valid to log into this construct. Every attempt from it stands " +
    "in the gate record — the name tried, the time, and the address."
  );
}

/**
 * The line standing at the gate for an address with this
 * many wrong names on its record. `justTriedWrong` marks the
 * moment right after a wrong entry: below the warning count,
 * Osiris's correction stands; a fresh arrival with a clean
 * record meets the greeting. Once the count reaches a
 * threshold, Montu's line stands whether the visitor just
 * tried or just arrived — the warning does not reset because
 * a page reloaded.
 */
export function gateLineForStanding(strikes: number, justTriedWrong: boolean): GateLine {
  if (strikes >= GATE_IP_NOTICE_STRIKES) {
    return { speaker: "montu", text: montuGateIpNotice(strikes) };
  }
  if (strikes >= GATE_WARN_STRIKES) {
    return { speaker: "montu", text: montuGateWarning(strikes) };
  }
  if (justTriedWrong && strikes > 0) {
    return { speaker: "osiris", text: OSIRIS_GATE_CORRECTION };
  }
  return { speaker: "osiris", text: OSIRIS_GATE_GREETING };
}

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

/* ---------------- the flagged list (the security team's queue) ---------------- */

/** Where an address stands on Montu's ladder. */
export type GateFlagStanding = "warned" | "ip-notice";

/** One flagged address, as the Captain's gate log shows it. */
export interface GateFlaggedView {
  ip: string;
  strikes: number;
  firstStrikeAt: string;
  lastStrikeAt: string;
  standing: GateFlagStanding;
}

/** The standing an address's wrong-name count has earned. */
export function gateFlagStandingForStrikes(strikes: number): GateFlagStanding | null {
  if (strikes >= GATE_IP_NOTICE_STRIKES) return "ip-notice";
  if (strikes >= GATE_WARN_STRIKES) return "warned";
  return null;
}

/**
 * The flagged addresses — every address at or past Montu's
 * warning — most strikes first, then most recent. This list
 * IS the security team's review queue the notice speaks of:
 * it stands in the Captain's gate log with the release
 * beside each address.
 */
export function gateFlaggedList(map: DoorStrikesMap): GateFlaggedView[] {
  return Object.entries(map)
    .map(([ip, record]) => {
      const standing = gateFlagStandingForStrikes(record.strikes);
      if (!standing) return null;
      return {
        ip,
        strikes: record.strikes,
        firstStrikeAt: record.firstStrikeAt,
        lastStrikeAt: record.lastStrikeAt,
        standing,
      } satisfies GateFlaggedView;
    })
    .filter((view): view is GateFlaggedView => view !== null)
    .sort((a, b) => b.strikes - a.strikes || b.lastStrikeAt.localeCompare(a.lastStrikeAt));
}

/** Plain words for a flagged standing, as the gate log speaks them. */
export function gateFlagStandingWords(standing: GateFlagStanding): string {
  switch (standing) {
    case "warned":
      return "Montu has warned this address";
    case "ip-notice":
      return "Sent to the security team for review";
  }
}
