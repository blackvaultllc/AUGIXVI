/**
 * DOOR STRIKES — wrong names at the god-name door, counted
 * per visitor address.
 *
 * THE GATE WATCH SUPERSEDES THE CUBE (owner order 2026-12-08,
 * superseding the cube law of 2026-11-28): the count stands,
 * the lock is gone. Under the old law the third wrong name
 * restricted the address — the cube took the screen and the
 * server entry answered its page requests with black. Under
 * the gate watch (gateWatch.ts) there is NO lockout at any
 * count: Osiris corrects the first wrong names aloud, Montu
 * warns at the third, and at the fifth the address is sent
 * to the security team in the record — the warning, the
 * notice, and the Captain's flagged list are the whole
 * consequence. This module's record is unchanged in shape —
 * the count, the first and last strike times — but a strike
 * never sets a restriction again, and a record written under
 * the old law has its restriction cleared by its next
 * counted strike (the Captain's release clears the whole
 * record, as it always has).
 *
 * A name is wrong when it opens nothing — resolveGodKey in
 * loginDoor.ts is the only judge: god names registered to
 * nobody (Montu among them — a god, but no seated person's
 * key), names of gods whose seats are held, and anything else
 * typed into the box. A right name is never a strike.
 *
 * An address we cannot name ("unknown") is never struck: a
 * record we cannot tie to an address would fall on strangers
 * who share the fog. On the deployed site the address is the
 * one Cloudflare saw; on the core it is the socket's own
 * address (clientIpFromRequest).
 *
 * Strikes do not decay and a right name does not clear them —
 * the record stands until the Captain releases the address,
 * or a session from that address verifies all the way through
 * the operator gate (registry + MFA). The store itself lives
 * in the operator registry (doorSecurity.server.ts) — the
 * same record online (Durable Object) and on the core (the
 * local file).
 *
 * Plain TS, no I/O — the registry runs it, the tests pin it.
 */

/**
 * The wrong-name count that once restricted the address.
 * Kept as a named marker of the old law's threshold — under
 * the gate watch it is simply the count at which Montu first
 * warns (gateWatch.ts carries the ladder); nothing in the
 * construct restricts at this count or any other.
 */
export const DOOR_STRIKE_LIMIT = 3;

export interface DoorStrikeRecord {
  /** Wrong names counted from this address. */
  strikes: number;
  /** ISO time of the first counted wrong name. */
  firstStrikeAt: string;
  /** ISO time of the most recent counted wrong name. */
  lastStrikeAt: string;
  /**
   * ISO time the address was restricted under the retired
   * cube law, or null. Records written before 2026-12-08 may
   * carry one; no strike writes one now (see applyDoorStrike),
   * and nothing in the construct enforces it.
   */
  restrictedAt: string | null;
}

export type DoorStrikesMap = Record<string, DoorStrikeRecord>;

/** One restricted address, as the Captain's release list shows it. */
export interface DoorRestrictionView {
  ip: string;
  strikes: number;
  firstStrikeAt: string;
  lastStrikeAt: string;
  restrictedAt: string;
}

const IP_MAX_LENGTH = 64;
const TIME_MAX_LENGTH = 64;
const MAP_MAX_ENTRIES = 512;

/**
 * An address the door can keep a record under: a real string,
 * no whitespace, never the fog word. Anything else is not an
 * address the law will strike or restrict.
 */
export function isDoorIpUsable(ip: unknown): ip is string {
  return (
    typeof ip === "string" &&
    ip.length > 0 &&
    ip.length <= IP_MAX_LENGTH &&
    ip.toLowerCase() !== "unknown" &&
    !/\s/.test(ip)
  );
}

function isTimeString(value: unknown): value is string {
  return typeof value === "string" && value.length > 0 && value.length <= TIME_MAX_LENGTH;
}

function sanitizeRecord(value: unknown): DoorStrikeRecord | null {
  if (typeof value !== "object" || value === null) return null;
  const record = value as Partial<DoorStrikeRecord>;
  if (
    typeof record.strikes !== "number" ||
    !Number.isInteger(record.strikes) ||
    record.strikes < 1 ||
    record.strikes > 1000 ||
    !isTimeString(record.firstStrikeAt) ||
    !isTimeString(record.lastStrikeAt) ||
    (record.restrictedAt !== null && !isTimeString(record.restrictedAt))
  ) {
    return null;
  }
  return {
    strikes: record.strikes,
    firstStrikeAt: record.firstStrikeAt,
    lastStrikeAt: record.lastStrikeAt,
    restrictedAt: record.restrictedAt,
  };
}

/** The stored map, cleaned: unusable addresses and malformed records dropped. */
export function sanitizeDoorStrikes(value: unknown): DoorStrikesMap {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return {};
  const map: DoorStrikesMap = {};
  for (const [ip, raw] of Object.entries(value)) {
    if (Object.keys(map).length >= MAP_MAX_ENTRIES) break;
    if (!isDoorIpUsable(ip)) continue;
    const record = sanitizeRecord(raw);
    if (record) map[ip] = record;
  }
  return map;
}

/**
 * True when this record carries a restriction written under
 * the retired cube law. Historical data only — since the
 * gate watch (2026-12-08) nothing sets one and nothing
 * enforces one; the door answers every address.
 */
export function isDoorRecordRestricted(record: DoorStrikeRecord | undefined): boolean {
  return record !== undefined && record.restrictedAt !== null;
}

/**
 * Count one wrong name from an address. Returns the new map
 * and the address's standing. Under the gate watch the count
 * is all a strike ever does: `restricted` is always false,
 * and a legacy restriction on the record is cleared by the
 * writing of the new strike — the address stands counted
 * (and flagged for the Captain past Montu's thresholds),
 * never locked.
 */
export function applyDoorStrike(
  map: DoorStrikesMap,
  ip: string,
  nowIso: string,
): { map: DoorStrikesMap; strikes: number; restricted: boolean } {
  const existing = map[ip];
  const strikes = (existing?.strikes ?? 0) + 1;
  const record: DoorStrikeRecord = {
    strikes,
    firstStrikeAt: existing?.firstStrikeAt ?? nowIso,
    lastStrikeAt: nowIso,
    restrictedAt: null,
  };
  return { map: { ...map, [ip]: record }, strikes, restricted: false };
}

/** The Captain's release: the address's record is struck from the book. */
export function releaseDoorIp(
  map: DoorStrikesMap,
  ip: string,
): { map: DoorStrikesMap; released: boolean } {
  if (!(ip in map)) return { map, released: false };
  const next = { ...map };
  delete next[ip];
  return { map: next, released: true };
}

/**
 * The restricted addresses only, most recently restricted
 * first. Under the gate watch this can only ever list records
 * written before the law changed (no strike restricts now);
 * the Captain's live queue is the flagged list in
 * gateWatch.ts. Kept so the old record stays readable until
 * each address's next strike or the Captain's release.
 */
export function doorRestrictionsList(map: DoorStrikesMap): DoorRestrictionView[] {
  return Object.entries(map)
    .filter(([, record]) => record.restrictedAt !== null)
    .map(([ip, record]) => ({
      ip,
      strikes: record.strikes,
      firstStrikeAt: record.firstStrikeAt,
      lastStrikeAt: record.lastStrikeAt,
      restrictedAt: record.restrictedAt as string,
    }))
    .sort((a, b) => b.restrictedAt.localeCompare(a.restrictedAt));
}
