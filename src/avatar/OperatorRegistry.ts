import {
  applyDoorStrike,
  doorRestrictionsList,
  isDoorIpUsable,
  releaseDoorIp,
  sanitizeDoorStrikes,
  type DoorStrikesMap,
} from "./doorStrikes";
import {
  appendGateNameAttempt,
  gateFlaggedList,
  gateNameAttemptsNewestFirst,
  sanitizeGateNameAttempts,
  GATE_NAME_MAX_CHARS,
  type GateNameAttempt,
  type GateNameOutcome,
} from "./gateWatch";
import {
  foldDerivedOwnerIps,
  isOwnerIp,
  noteOwnerIp,
  sanitizeOwnerIps,
  type OwnerIpsMap,
} from "./ownerIps";
import type { GodKeyDoor } from "./loginDoor";

const OWNER_KEY = "operator-user-id";
const SETTINGS_KEY = "operator-settings";
const DOOR_STRIKES_KEY = "door-strikes";
const GATE_NAME_ATTEMPTS_KEY = "gate-name-attempts";
const OWNER_IPS_KEY = "owner-ips";
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

/** The owner's stage settings as held by the registry (one operator, one record). */
export interface StoredSettingsRecord {
  settings: Record<string, unknown>;
  updatedAt: string;
}

function isSettingsRecord(value: unknown): value is StoredSettingsRecord {
  return (
    typeof value === "object" &&
    value !== null &&
    "settings" in value &&
    typeof value.settings === "object" &&
    value.settings !== null &&
    !Array.isArray(value.settings) &&
    "updatedAt" in value &&
    typeof value.updatedAt === "string" &&
    value.updatedAt.length > 0 &&
    value.updatedAt.length <= 64
  );
}

interface RegistryTransaction {
  get<T>(key: string): Promise<T | undefined>;
  put<T>(key: string, value: T): Promise<void>;
}

interface RegistryStorage extends RegistryTransaction {
  transaction<T>(callback: (transaction: RegistryTransaction) => Promise<T>): Promise<T>;
}

interface RegistryState {
  storage: RegistryStorage;
}

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json; charset=utf-8" },
  });
}

async function readUserId(request: Request): Promise<string | Response> {
  let input: unknown;
  try {
    input = await request.json();
  } catch (error) {
    if (error instanceof SyntaxError) return jsonResponse({ error: "Invalid JSON." }, 400);
    throw error;
  }

  const userId =
    typeof input === "object" &&
    input !== null &&
    "userId" in input &&
    typeof input.userId === "string"
      ? input.userId
      : "";
  return UUID_PATTERN.test(userId) ? userId : jsonResponse({ error: "Invalid user ID." }, 400);
}

async function readIp(request: Request): Promise<string | Response> {
  let input: unknown;
  try {
    input = await request.json();
  } catch (error) {
    if (error instanceof SyntaxError) return jsonResponse({ error: "Invalid JSON." }, 400);
    throw error;
  }
  const ip =
    typeof input === "object" && input !== null && "ip" in input && typeof input.ip === "string"
      ? input.ip
      : "";
  return isDoorIpUsable(ip) ? ip : jsonResponse({ error: "Invalid address." }, 400);
}

interface DoorAttemptInput {
  ip: string;
  nameTried: string;
  outcome: GateNameOutcome;
  door: GodKeyDoor | null;
}

/**
 * One god-name attempt as the door's server function hands
 * it over (gateWatch.ts): the address, the name as typed,
 * and the server's own judgment of it — resolveGodKey ran on
 * the server, so the outcome and the door are the server's
 * facts, never the browser's claim. The timestamp is NOT
 * accepted from the caller: the registry stamps its own.
 */
async function readDoorAttempt(request: Request): Promise<DoorAttemptInput | Response> {
  let input: unknown;
  try {
    input = await request.json();
  } catch (error) {
    if (error instanceof SyntaxError) return jsonResponse({ error: "Invalid JSON." }, 400);
    throw error;
  }
  if (typeof input !== "object" || input === null) {
    return jsonResponse({ error: "Invalid attempt." }, 400);
  }
  const record = input as Record<string, unknown>;
  const ip = typeof record["ip"] === "string" ? record["ip"] : "";
  if (!isDoorIpUsable(ip)) return jsonResponse({ error: "Invalid address." }, 400);
  const nameTried = typeof record["nameTried"] === "string" ? record["nameTried"] : "";
  if (nameTried.length === 0 || nameTried.length > GATE_NAME_MAX_CHARS) {
    return jsonResponse({ error: "Invalid name." }, 400);
  }
  const outcome = record["outcome"];
  if (outcome !== "opened" && outcome !== "wrong") {
    return jsonResponse({ error: "Invalid outcome." }, 400);
  }
  const door = record["door"];
  if (door !== null && door !== "operator" && door !== "violet" && door !== "learner") {
    return jsonResponse({ error: "Invalid door." }, 400);
  }
  // An opened attempt must name the door it opened; a wrong
  // name opens none. Anything else is a claim the record
  // will not carry.
  if ((outcome === "opened") !== (door !== null)) {
    return jsonResponse({ error: "Invalid attempt." }, 400);
  }
  return { ip, nameTried, outcome, door };
}

export class OperatorRegistry {
  constructor(private readonly state: RegistryState) {}

  async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url);

    if (request.method === "GET" && url.pathname === "/status") {
      const ownerId = await this.state.storage.get<string>(OWNER_KEY);
      return jsonResponse({ claimed: typeof ownerId === "string" });
    }

    if (request.method === "POST" && url.pathname === "/check") {
      const userId = await readUserId(request);
      if (userId instanceof Response) return userId;

      const ownerId = await this.state.storage.get<string>(OWNER_KEY);
      return jsonResponse({
        claimed: typeof ownerId === "string",
        isOwner: ownerId === userId,
      });
    }

    if (request.method === "POST" && url.pathname === "/authorize") {
      const userId = await readUserId(request);
      if (userId instanceof Response) return userId;

      const authorized = await this.state.storage.transaction(async (transaction) => {
        const ownerId = await transaction.get<string>(OWNER_KEY);
        if (ownerId) return ownerId === userId;
        await transaction.put(OWNER_KEY, userId);
        return true;
      });

      return jsonResponse({ authorized });
    }

    // The owner's saved stage settings. Single-owner registry: there is
    // exactly one record, and these endpoints are only ever reached through
    // server functions that have already verified the operator session
    // (registry ownership + MFA) — the same trust shape as the gate log.
    if (request.method === "GET" && url.pathname === "/settings") {
      const record = await this.state.storage.get<StoredSettingsRecord>(SETTINGS_KEY);
      return jsonResponse({ settings: isSettingsRecord(record) ? record : null });
    }

    if (request.method === "POST" && url.pathname === "/settings") {
      let input: unknown;
      try {
        input = await request.json();
      } catch (error) {
        if (error instanceof SyntaxError) return jsonResponse({ error: "Invalid JSON." }, 400);
        throw error;
      }
      if (!isSettingsRecord(input)) {
        return jsonResponse({ error: "Invalid settings record." }, 400);
      }
      await this.state.storage.put(SETTINGS_KEY, input);
      return jsonResponse({ saved: true });
    }

    // DOOR STRIKES (owner order 2026-11-28; the gate record,
    // 2026-12-08 — gateWatch.ts; the owner's orders of
    // 2026-12-14 ~17:11–17:13 CST). Wrong names at the front
    // door are counted per source address in this same
    // registry, so the record is one record online (this
    // object) and on the core (the local file) — never in the
    // visitor's browser, where a strike could be wiped. The
    // count restricts NOTHING and drives nothing at the gate
    // — no lockout, no ladder, no lines on the gate face. It
    // stands for the Captain's gate log and his flagged
    // review list only. The list and the release are reached
    // only through server functions that have already
    // verified the operator session, exactly like the
    // settings endpoints above.
    //
    // OWNER ADDRESSES (ownerIps.ts): the gate knows the
    // owner's own addresses — seeded from this registry's
    // own attempt log (every address the log shows opening
    // the operator door) and extended by every operator
    // opening. An owner address's attempts are logged but
    // NEVER counted, and the moment an address is
    // recognized, any strike record standing against it is
    // RELEASED in the same transaction — the reset the
    // owner ordered on 2026-12-14 after the door counted
    // his own typing of the creator's name against him.
    // healOwnerStanding runs that recognition inside every
    // door transaction below.
    const healOwnerStanding = async (
      transaction: RegistryTransaction,
      ip: string,
      opening: { outcome: GateNameOutcome; door: GodKeyDoor | null } | null,
    ): Promise<{ strikesMap: DoorStrikesMap; owner: boolean }> => {
      const attempts = sanitizeGateNameAttempts(
        await transaction.get<GateNameAttempt[]>(GATE_NAME_ATTEMPTS_KEY),
      );
      let ownerMap: OwnerIpsMap = foldDerivedOwnerIps(
        sanitizeOwnerIps(await transaction.get<OwnerIpsMap>(OWNER_IPS_KEY)),
        attempts,
      );
      if (opening && opening.outcome === "opened" && opening.door === "operator") {
        ownerMap = noteOwnerIp(ownerMap, ip, new Date().toISOString());
      }
      await transaction.put(OWNER_IPS_KEY, ownerMap);
      let strikesMap = sanitizeDoorStrikes(
        await transaction.get<DoorStrikesMap>(DOOR_STRIKES_KEY),
      );
      const owner = isOwnerIp(ownerMap, ip);
      if (owner && ip in strikesMap) {
        // THE RESET: a recognized owner address's strike
        // record is struck from the book on sight.
        const released = releaseDoorIp(strikesMap, ip);
        strikesMap = released.map;
        await transaction.put(DOOR_STRIKES_KEY, strikesMap);
      }
      return { strikesMap, owner };
    };

    if (request.method === "POST" && url.pathname === "/door-status") {
      const ip = await readIp(request);
      if (ip instanceof Response) return ip;
      const standing = await this.state.storage.transaction(async (transaction) => {
        const { strikesMap, owner } = await healOwnerStanding(transaction, ip, null);
        return { strikes: owner ? 0 : (strikesMap[ip]?.strikes ?? 0), owner };
      });
      return jsonResponse({
        strikes: standing.strikes,
        restricted: false,
        owner: standing.owner,
      });
    }

    if (request.method === "POST" && url.pathname === "/door-strike") {
      const ip = await readIp(request);
      if (ip instanceof Response) return ip;
      const outcome = await this.state.storage.transaction(async (transaction) => {
        const { strikesMap, owner } = await healOwnerStanding(transaction, ip, null);
        if (owner) return { strikes: 0, restricted: false };
        const result = applyDoorStrike(strikesMap, ip, new Date().toISOString());
        await transaction.put(DOOR_STRIKES_KEY, result.map);
        return result;
      });
      return jsonResponse({ strikes: outcome.strikes, restricted: outcome.restricted });
    }

    if (request.method === "GET" && url.pathname === "/door-restrictions") {
      const map = sanitizeDoorStrikes(await this.state.storage.get<DoorStrikesMap>(DOOR_STRIKES_KEY));
      return jsonResponse({ restrictions: doorRestrictionsList(map) });
    }

    if (request.method === "POST" && url.pathname === "/door-release") {
      const ip = await readIp(request);
      if (ip instanceof Response) return ip;
      const released = await this.state.storage.transaction(async (transaction) => {
        const map = sanitizeDoorStrikes(await transaction.get<DoorStrikesMap>(DOOR_STRIKES_KEY));
        const result = releaseDoorIp(map, ip);
        if (result.released) await transaction.put(DOOR_STRIKES_KEY, result.map);
        return result.released;
      });
      return jsonResponse({ released });
    }

    // THE GATE WATCH (owner order 2026-12-08 — gateWatch.ts):
    // every god-name attempt at the front door, right and
    // wrong, is written into this same registry — the Durable
    // Object online, the local file on the core — with the
    // registry's own timestamp, the address, and the name
    // tried. A wrong name applies its strike in the same
    // transaction, so the count and the attempt record can
    // never disagree. The reads are reached only through
    // server functions that have already verified the
    // operator session, exactly like the settings endpoints
    // above; the write is the doorbell — it grants nothing
    // and answers only the address's own count.
    if (request.method === "POST" && url.pathname === "/door-attempt") {
      const attempt = await readDoorAttempt(request);
      if (attempt instanceof Response) return attempt;
      const outcome = await this.state.storage.transaction(async (transaction) => {
        // Owner recognition runs FIRST, on this very
        // attempt: an operator opening registers its
        // address and releases any strike record standing
        // against it, and a recognized owner address's
        // wrong name is logged below but never counted.
        const { strikesMap, owner } = await healOwnerStanding(transaction, attempt.ip, {
          outcome: attempt.outcome,
          door: attempt.door,
        });
        let strikes = owner ? 0 : (strikesMap[attempt.ip]?.strikes ?? 0);
        if (attempt.outcome === "wrong" && !owner) {
          const struck = applyDoorStrike(strikesMap, attempt.ip, new Date().toISOString());
          strikes = struck.strikes;
          await transaction.put(DOOR_STRIKES_KEY, struck.map);
        }
        const record: GateNameAttempt = {
          ts: new Date().toISOString(),
          ip: attempt.ip,
          nameTried: attempt.nameTried,
          outcome: attempt.outcome,
          door: attempt.door,
          strikesAfter: strikes,
        };
        const attempts = sanitizeGateNameAttempts(
          await transaction.get<GateNameAttempt[]>(GATE_NAME_ATTEMPTS_KEY),
        );
        await transaction.put(GATE_NAME_ATTEMPTS_KEY, appendGateNameAttempt(attempts, record));
        return { strikes };
      });
      return jsonResponse({ recorded: true, strikes: outcome.strikes });
    }

    if (request.method === "GET" && url.pathname === "/door-attempts") {
      const attempts = sanitizeGateNameAttempts(
        await this.state.storage.get<GateNameAttempt[]>(GATE_NAME_ATTEMPTS_KEY),
      );
      return jsonResponse({ attempts: gateNameAttemptsNewestFirst(attempts) });
    }

    if (request.method === "GET" && url.pathname === "/door-flagged") {
      const map = sanitizeDoorStrikes(await this.state.storage.get<DoorStrikesMap>(DOOR_STRIKES_KEY));
      return jsonResponse({ flagged: gateFlaggedList(map) });
    }

    return jsonResponse({ error: "Not found." }, 404);
  }
}
