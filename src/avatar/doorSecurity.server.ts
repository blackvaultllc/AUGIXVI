/**
 * DOOR SECURITY — the server half of the door record
 * (owner order 2026-11-28; the gate watch, owner order
 * 2026-12-08 — gateWatch.ts carries the law).
 *
 * Wrong names at the front door are counted per source
 * address in the OPERATOR REGISTRY — the Durable Object
 * online, the local registry file on the core — so the record
 * survives the visitor's browser entirely: clearing storage,
 * switching browsers, or coming back tomorrow changes
 * nothing. Only the Captain's release (below,
 * operator-verified like the gate log) or a fully verified
 * operator sign-in from that address clears a record — and
 * an OWNER address (ownerIps.ts) is never counted at all:
 * the registry recognizes the owner's own addresses from
 * its attempt log, logs their attempts, counts none of
 * them, and releases any strike record standing against a
 * recognized address on sight (owner orders 2026-12-14
 * ~17:11–17:13 CST).
 *
 * Under the gate watch the count restricts NOTHING — the
 * cube's lockout is retired, and since the owner's orders
 * of 2026-12-14 ~17:11 CST the ladder that once stood on
 * the count is removed with it: no line stands at the gate
 * at any count, and no one's watch drives the door. The
 * count stands for the Captain's flagged review list and
 * nothing else. And every god-name attempt — right and
 * wrong — is written into the registry's attempt record by
 * recordGateNameAttempt below: the name tried, the server's
 * timestamp, the address, and how it ended.
 *
 * The public functions grant NOTHING: the status and the
 * attempt answer only the caller's own address and its own
 * count. An address the server cannot name ("unknown") is
 * never counted and never recorded — the functions say the
 * store is unavailable for it.
 */
import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { verifySupabaseOperatorSession } from "./operatorAuth.server";
import { requestOperatorRegistry } from "./operatorRegistryAccess.server";
import { clientIpFromRequest } from "./gateLogStore.server";
import { isDoorIpUsable, type DoorRestrictionView } from "./doorStrikes";
import { resolveGodKey } from "./loginDoor";
import {
  GATE_NAME_MAX_CHARS,
  type GateFlaggedView,
  type GateNameAttempt,
} from "./gateWatch";

export interface DoorStatusView {
  /** False where no registry can be reached, or the caller's address cannot be named. */
  available: boolean;
  strikes: number;
  restricted: boolean;
}

const UNAVAILABLE: DoorStatusView = { available: false, strikes: 0, restricted: false };

async function callRegistry(
  path: string,
  init?: RequestInit,
): Promise<Record<string, unknown> | null> {
  try {
    const response = await requestOperatorRegistry(path, init);
    if (!response || !response.ok) return null;
    const parsed: unknown = await response.json();
    return typeof parsed === "object" && parsed !== null
      ? (parsed as Record<string, unknown>)
      : null;
  } catch {
    return null;
  }
}

function postJson(body: unknown): RequestInit {
  return {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  };
}

async function statusForIp(ip: string): Promise<DoorStatusView> {
  if (!isDoorIpUsable(ip)) return UNAVAILABLE;
  const result = await callRegistry("/door-status", postJson({ ip }));
  if (!result) return UNAVAILABLE;
  return {
    available: true,
    strikes: typeof result["strikes"] === "number" ? (result["strikes"] as number) : 0,
    restricted: result["restricted"] === true,
  };
}

/** The caller's own door standing. Public-by-design: it opens nothing. */
export const getDoorStatus = createServerFn({ method: "POST" })
  .validator((input: unknown): Record<string, never> => {
    if (input !== undefined && (typeof input !== "object" || input === null)) {
      throw new Error("Invalid door status request.");
    }
    return {};
  })
  .handler(async (): Promise<DoorStatusView> => {
    return statusForIp(clientIpFromRequest(getRequest()));
  });

/** Count one wrong name from the caller's address. The door shows none of this. */
export const recordDoorStrike = createServerFn({ method: "POST" })
  .validator((input: unknown): Record<string, never> => {
    if (input !== undefined && (typeof input !== "object" || input === null)) {
      throw new Error("Invalid door strike request.");
    }
    return {};
  })
  .handler(async (): Promise<DoorStatusView> => {
    const ip = clientIpFromRequest(getRequest());
    if (!isDoorIpUsable(ip)) return UNAVAILABLE;
    const result = await callRegistry("/door-strike", postJson({ ip }));
    if (!result) return UNAVAILABLE;
    return {
      available: true,
      strikes: typeof result["strikes"] === "number" ? (result["strikes"] as number) : 0,
      restricted: result["restricted"] === true,
    };
  });

/* ------------- the gate watch: the attempt record ------------- */

export interface GateNameAttemptResult {
  /** False where no registry can be reached, or the caller's address cannot be named. */
  available: boolean;
  /** The attempt stands in the registry's record. */
  recorded: boolean;
  /** True when the name opened its door (the server's judgment, resolveGodKey). */
  opened: boolean;
  /** The caller's address's wrong-name count after this attempt. */
  strikes: number;
}

type NameAttemptInput = { nameTried: string };

/**
 * Record one god-name attempt from the caller's address —
 * right or wrong, every attempt is written (gateWatch.ts).
 * The SERVER judges the name (resolveGodKey): the browser
 * says what was typed, never how it ended. A wrong name
 * applies its strike in the same registry transaction. Like
 * the doorbell (postGateAttempt), this stands in front of no
 * session — a stranger at the door has none to present — and
 * it grants nothing: a right name still only opens the door
 * cover, exactly as the gate itself decides client-side from
 * the same law.
 */
export const recordGateNameAttempt = createServerFn({ method: "POST" })
  .validator((input: unknown): NameAttemptInput => {
    if (
      typeof input !== "object" ||
      input === null ||
      typeof (input as NameAttemptInput).nameTried !== "string" ||
      (input as NameAttemptInput).nameTried.trim().length === 0 ||
      (input as NameAttemptInput).nameTried.trim().length > GATE_NAME_MAX_CHARS
    ) {
      throw new Error("Invalid gate name attempt.");
    }
    return { nameTried: (input as NameAttemptInput).nameTried.trim() };
  })
  .handler(async ({ data }): Promise<GateNameAttemptResult> => {
    const ip = clientIpFromRequest(getRequest());
    if (!isDoorIpUsable(ip)) {
      return { available: false, recorded: false, opened: false, strikes: 0 };
    }
    const match = resolveGodKey(data.nameTried);
    const result = await callRegistry(
      "/door-attempt",
      postJson({
        ip,
        nameTried: data.nameTried,
        outcome: match ? "opened" : "wrong",
        door: match?.door ?? null,
      }),
    );
    if (!result) return { available: false, recorded: false, opened: match !== null, strikes: 0 };
    return {
      available: true,
      recorded: result["recorded"] === true,
      opened: match !== null,
      strikes: typeof result["strikes"] === "number" ? (result["strikes"] as number) : 0,
    };
  });

/* ------------- the Captain's side: list and release ------------- */

type AccessInput = { accessToken: string };
type ReleaseInput = { accessToken: string; ip: string };

function isAccessToken(value: unknown): value is string {
  return typeof value === "string" && value.length > 0 && value.length <= 16_384;
}

function isRestrictionView(value: unknown): value is DoorRestrictionView {
  if (typeof value !== "object" || value === null) return false;
  const view = value as Partial<DoorRestrictionView>;
  return (
    isDoorIpUsable(view.ip) &&
    typeof view.strikes === "number" &&
    typeof view.firstStrikeAt === "string" &&
    typeof view.lastStrikeAt === "string" &&
    typeof view.restrictedAt === "string"
  );
}

export interface DoorRestrictionsResult {
  configured: boolean;
  authorized: boolean;
  /** False where no registry can be reached. */
  available: boolean;
  restrictions: DoorRestrictionView[];
}

/** The restricted addresses, for the Captain's gate log — operator-verified. */
export const getDoorRestrictions = createServerFn({ method: "POST" })
  .validator((input: unknown): AccessInput => {
    if (
      typeof input !== "object" ||
      input === null ||
      !isAccessToken((input as AccessInput).accessToken)
    ) {
      throw new Error("Invalid door restrictions request.");
    }
    return input as AccessInput;
  })
  .handler(async ({ data }): Promise<DoorRestrictionsResult> => {
    const verification = await verifySupabaseOperatorSession({
      data: { accessToken: data.accessToken },
    });
    if (!verification.authorized) {
      return {
        configured: verification.configured,
        authorized: false,
        available: false,
        restrictions: [],
      };
    }
    const result = await callRegistry("/door-restrictions");
    if (!result || !Array.isArray(result["restrictions"])) {
      return { configured: true, authorized: true, available: false, restrictions: [] };
    }
    return {
      configured: true,
      authorized: true,
      available: true,
      restrictions: (result["restrictions"] as unknown[]).filter(isRestrictionView),
    };
  });

function isGateNameAttempt(value: unknown): value is GateNameAttempt {
  if (typeof value !== "object" || value === null) return false;
  const attempt = value as Partial<GateNameAttempt>;
  return (
    typeof attempt.ts === "string" &&
    isDoorIpUsable(attempt.ip) &&
    typeof attempt.nameTried === "string" &&
    (attempt.outcome === "opened" || attempt.outcome === "wrong") &&
    (attempt.door === null ||
      attempt.door === "operator" ||
      attempt.door === "violet" ||
      attempt.door === "learner") &&
    typeof attempt.strikesAfter === "number"
  );
}

export interface GateNameAttemptsResult {
  configured: boolean;
  authorized: boolean;
  /** False where no registry can be reached. */
  available: boolean;
  /** Newest first. */
  attempts: GateNameAttempt[];
}

/** The god-name attempt record, for the Captain's gate log — operator-verified. */
export const getGateNameAttempts = createServerFn({ method: "POST" })
  .validator((input: unknown): AccessInput => {
    if (
      typeof input !== "object" ||
      input === null ||
      !isAccessToken((input as AccessInput).accessToken)
    ) {
      throw new Error("Invalid gate name attempts request.");
    }
    return input as AccessInput;
  })
  .handler(async ({ data }): Promise<GateNameAttemptsResult> => {
    const verification = await verifySupabaseOperatorSession({
      data: { accessToken: data.accessToken },
    });
    if (!verification.authorized) {
      return {
        configured: verification.configured,
        authorized: false,
        available: false,
        attempts: [],
      };
    }
    const result = await callRegistry("/door-attempts");
    if (!result || !Array.isArray(result["attempts"])) {
      return { configured: true, authorized: true, available: false, attempts: [] };
    }
    return {
      configured: true,
      authorized: true,
      available: true,
      attempts: (result["attempts"] as unknown[]).filter(isGateNameAttempt),
    };
  });

function isGateFlaggedView(value: unknown): value is GateFlaggedView {
  if (typeof value !== "object" || value === null) return false;
  const view = value as Partial<GateFlaggedView>;
  return (
    isDoorIpUsable(view.ip) &&
    typeof view.strikes === "number" &&
    typeof view.firstStrikeAt === "string" &&
    typeof view.lastStrikeAt === "string"
  );
}

export interface DoorFlaggedResult {
  configured: boolean;
  authorized: boolean;
  /** False where no registry can be reached. */
  available: boolean;
  flagged: GateFlaggedView[];
}

/**
 * The flagged addresses — the owner's review queue — for
 * the Captain's gate log, operator-verified. The release
 * beside each one is releaseDoorRestriction: it strikes
 * the address's whole record from the book.
 */
export const getDoorFlagged = createServerFn({ method: "POST" })
  .validator((input: unknown): AccessInput => {
    if (
      typeof input !== "object" ||
      input === null ||
      !isAccessToken((input as AccessInput).accessToken)
    ) {
      throw new Error("Invalid door flagged request.");
    }
    return input as AccessInput;
  })
  .handler(async ({ data }): Promise<DoorFlaggedResult> => {
    const verification = await verifySupabaseOperatorSession({
      data: { accessToken: data.accessToken },
    });
    if (!verification.authorized) {
      return { configured: verification.configured, authorized: false, available: false, flagged: [] };
    }
    const result = await callRegistry("/door-flagged");
    if (!result || !Array.isArray(result["flagged"])) {
      return { configured: true, authorized: true, available: false, flagged: [] };
    }
    return {
      configured: true,
      authorized: true,
      available: true,
      flagged: (result["flagged"] as unknown[]).filter(isGateFlaggedView),
    };
  });

/** The Captain's release of one address — operator-verified. */
export const releaseDoorRestriction = createServerFn({ method: "POST" })
  .validator((input: unknown): ReleaseInput => {
    if (
      typeof input !== "object" ||
      input === null ||
      !isAccessToken((input as ReleaseInput).accessToken) ||
      !isDoorIpUsable((input as ReleaseInput).ip)
    ) {
      throw new Error("Invalid door release request.");
    }
    return input as ReleaseInput;
  })
  .handler(async ({ data }): Promise<{ authorized: boolean; released: boolean }> => {
    const verification = await verifySupabaseOperatorSession({
      data: { accessToken: data.accessToken },
    });
    if (!verification.authorized) return { authorized: false, released: false };
    const result = await callRegistry("/door-release", postJson({ ip: data.ip }));
    return { authorized: true, released: result?.["released"] === true };
  });

/**
 * A session that verified ALL the way through the operator
 * gate (registry + MFA) clears its own address's strike
 * record: the restriction guards the door against strangers,
 * and the house does not lock its verified keeper out. Called
 * by the gate right after an authorized verification.
 */
export const clearDoorStrikesForSession = createServerFn({ method: "POST" })
  .validator((input: unknown): AccessInput => {
    if (
      typeof input !== "object" ||
      input === null ||
      !isAccessToken((input as AccessInput).accessToken)
    ) {
      throw new Error("Invalid door clear request.");
    }
    return input as AccessInput;
  })
  .handler(async ({ data }): Promise<{ authorized: boolean; cleared: boolean }> => {
    const verification = await verifySupabaseOperatorSession({
      data: { accessToken: data.accessToken },
    });
    if (!verification.authorized) return { authorized: false, cleared: false };
    const ip = clientIpFromRequest(getRequest());
    if (!isDoorIpUsable(ip)) return { authorized: true, cleared: false };
    const current = await statusForIp(ip);
    if (!current.available || (current.strikes === 0 && !current.restricted)) {
      return { authorized: true, cleared: false };
    }
    const result = await callRegistry("/door-release", postJson({ ip }));
    return { authorized: true, cleared: result?.["released"] === true };
  });
