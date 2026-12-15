/**
 * OPERATOR SESSION — the verify decision behind the operator gate
 * (OperatorGate.tsx), written as a plain module with its legs
 * injected — the house pattern (gateLog.ts, doorStrikes.ts) — so
 * the law is unit-testable and operatorAuth.server.ts stays a thin
 * adapter that supplies the real legs: Supabase, the operator
 * registry, and the events record.
 *
 * THE OWNER FALLBACK (owner order 2026-12-14, after the sign-in
 * fault of that evening): the owner is never locked out. When
 * Supabase has already validated the session (its /auth/v1/user
 * leg answered and the token claims match the returned user) AND
 * the operator registry's own check has named that user as the
 * owner — the registry's stored operator-user-id, the same
 * identity the check itself uses — a registry AUTHORIZATION leg
 * that then fails (it throws, answers non-OK, answers malformed,
 * or cannot be reached) does not bar the door: the owner is
 * admitted through the fallback, and the use is written to the
 * events record with the reason the leg failed.
 *
 * THE LINE STAYS SHARP: a registry ANSWER is never a failure. A
 * check that answers "claimed, and not the owner" denies; an
 * authorization that answers false denies — for the owner exactly
 * as for anyone. A throw is not a deny, and a deny is not a throw.
 * And a failure that lands BEFORE the registry has named the
 * owner establishes nothing: it fails exactly as it always has,
 * because an outage must never become a road to claiming or
 * guessing ownership.
 */

export interface SupabaseUserAnswer {
  status: number;
  ok: boolean;
  /** Parsed /auth/v1/user body; the adapter reads it only on an OK answer, as the gate always has. */
  user: unknown;
}

export interface OperatorSessionLegs {
  /** The Supabase leg: GET /auth/v1/user with the session's access token. */
  fetchUser: (accessToken: string) => Promise<SupabaseUserAnswer>;
  /** The registry leg: the operator registry, identical semantics online and on the core. */
  callRegistry: (path: string, init?: RequestInit) => Promise<Response | null>;
  /**
   * Writes the fallback's use to the events record, with the
   * reason the registry leg failed. Best-effort by law: the
   * record never bars the owner's door, so a writer that cannot
   * write (or throws) changes nothing about the admission.
   */
  recordOwnerFallback?: (reason: string) => Promise<void>;
}

export type OperatorSessionVerdict =
  | { configured: false; authorized: false; ownerFallback: false }
  | { configured: true; authorized: false; ownerFallback: false }
  | { configured: true; authorized: true; ownerFallback: boolean };

async function readTokenClaims(
  token: string,
): Promise<{ subject: string; assuranceLevel: string } | null> {
  const encodedPayload = token.split(".")[1];
  if (!encodedPayload) return null;

  try {
    const base64 = encodedPayload.replace(/-/g, "+").replace(/_/g, "/");
    const binary = atob(base64.padEnd(Math.ceil(base64.length / 4) * 4, "="));
    const bytes = Uint8Array.from(binary, (character) => character.charCodeAt(0));
    const claims: unknown = JSON.parse(new TextDecoder().decode(bytes));
    if (
      typeof claims !== "object" ||
      claims === null ||
      !("sub" in claims) ||
      typeof claims.sub !== "string" ||
      !("aal" in claims) ||
      typeof claims.aal !== "string"
    ) {
      return null;
    }
    return { subject: claims.sub, assuranceLevel: claims.aal };
  } catch (error) {
    if (error instanceof SyntaxError || error instanceof DOMException) return null;
    throw error;
  }
}

function postJson(body: unknown): RequestInit {
  return {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  };
}

export type RegistryAuthorization =
  | { kind: "authorized" }
  | { kind: "denied" }
  | { kind: "unconfigured" }
  | { kind: "owner-fallback"; reason: string };

type AuthorizeFailure =
  | { kind: "unreachable" }
  | { kind: "http"; status: number }
  | { kind: "threw"; error: unknown }
  | { kind: "malformed" };

function authorizeFailureReason(failure: AuthorizeFailure): string {
  switch (failure.kind) {
    case "unreachable":
      return "the operator registry could not be reached for authorization";
    case "http":
      return `the operator registry authorization failed with status ${failure.status}`;
    case "threw":
      return failure.error instanceof Error
        ? failure.error.message
        : "the operator registry authorization threw an unknown error";
    case "malformed":
      return "the operator registry returned an invalid authorization";
  }
}

/**
 * The registry leg of the verification: the identity check, then
 * the authorization. Answers are honored exactly; only failures
 * after the check has named the owner open the fallback.
 */
export async function resolveRegistryAuthorization(
  callRegistry: OperatorSessionLegs["callRegistry"],
  userId: string,
): Promise<RegistryAuthorization> {
  const checkResponse = await callRegistry("/check", postJson({ userId }));
  if (!checkResponse) return { kind: "unconfigured" };
  if (!checkResponse.ok) {
    throw new Error(`Operator registry check failed with status ${checkResponse.status}.`);
  }
  const checkResult: unknown = await checkResponse.json();
  const registryState =
    typeof checkResult === "object" &&
    checkResult !== null &&
    "claimed" in checkResult &&
    typeof checkResult.claimed === "boolean" &&
    "isOwner" in checkResult &&
    typeof checkResult.isOwner === "boolean"
      ? { claimed: checkResult.claimed, isOwner: checkResult.isOwner }
      : null;
  if (!registryState) throw new Error("Operator registry returned an invalid identity check.");
  if (registryState.claimed && !registryState.isOwner) {
    // An ANSWERED deny: the registry is claimed by another. This is
    // not a failure and never reaches the authorization leg.
    return { kind: "denied" };
  }

  let failure: AuthorizeFailure | null = null;
  let answer: boolean | null = null;
  try {
    const registryResponse = await callRegistry("/authorize", postJson({ userId }));
    if (!registryResponse) {
      failure = { kind: "unreachable" };
    } else if (!registryResponse.ok) {
      failure = { kind: "http", status: registryResponse.status };
    } else {
      const registryResult: unknown = await registryResponse.json();
      if (
        typeof registryResult === "object" &&
        registryResult !== null &&
        "authorized" in registryResult &&
        typeof registryResult.authorized === "boolean"
      ) {
        answer = registryResult.authorized;
      } else {
        failure = { kind: "malformed" };
      }
    }
  } catch (error) {
    failure = { kind: "threw", error };
  }

  if (answer === true) return { kind: "authorized" };
  if (answer === false) {
    // An ANSWERED deny — sharp line: a deny is not a failure, and
    // the fallback never overrules one, not even for the owner.
    return { kind: "denied" };
  }

  // The authorization leg failed without answering. (answer is
  // null here, so failure is always set.)
  const authorizeFailure = failure as AuthorizeFailure;
  if (registryState.isOwner) {
    // THE OWNER FALLBACK: Supabase validated this session and the
    // registry's own check named its owner; only the machinery
    // after that point failed. The owner is never locked out.
    return { kind: "owner-fallback", reason: authorizeFailureReason(authorizeFailure) };
  }
  // Ownership was never established (the unclaimed bootstrap —
  // the authorization would have been the claim itself): the
  // failure fails exactly as it always has.
  switch (authorizeFailure.kind) {
    case "unreachable":
      return { kind: "unconfigured" };
    case "http":
      throw new Error(
        `Operator registry authorization failed with status ${authorizeFailure.status}.`,
      );
    case "threw":
      throw authorizeFailure.error;
    case "malformed":
      return { kind: "denied" };
  }
}

/**
 * The full verification: Supabase validates the session first —
 * an unvalidated token is out before the registry is ever asked —
 * then the registry leg decides, with the owner fallback standing
 * exactly where resolveRegistryAuthorization places it.
 */
export async function verifyOperatorSession(
  legs: OperatorSessionLegs,
  accessToken: string,
): Promise<OperatorSessionVerdict> {
  const { status, ok, user } = await legs.fetchUser(accessToken);
  if (status === 401 || status === 403) {
    return { configured: true, authorized: false, ownerFallback: false };
  }
  if (!ok) {
    throw new Error(`Supabase Auth session verification failed with status ${status}.`);
  }

  const userId =
    typeof user === "object" && user !== null && "id" in user && typeof user.id === "string"
      ? user.id
      : "";
  const claims = await readTokenClaims(accessToken);
  if (!userId || !claims || claims.subject !== userId) {
    return { configured: true, authorized: false, ownerFallback: false };
  }

  const authorization = await resolveRegistryAuthorization(legs.callRegistry, userId);
  switch (authorization.kind) {
    case "unconfigured":
      return { configured: false, authorized: false, ownerFallback: false };
    case "denied":
      return { configured: true, authorized: false, ownerFallback: false };
    case "authorized":
      return { configured: true, authorized: true, ownerFallback: false };
    case "owner-fallback": {
      // The use is written to the events record with its reason.
      // The write is best-effort by law: a record that cannot be
      // written never bars the owner's door.
      try {
        await legs.recordOwnerFallback?.(authorization.reason);
      } catch {
        // The record never bars the door.
      }
      return { configured: true, authorized: true, ownerFallback: true };
    }
  }
}
