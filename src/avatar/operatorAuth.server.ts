import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import {
  hasOperatorRegistry,
  requestOperatorRegistry,
  type RequestWithCloudflareEnv,
} from "./operatorRegistryAccess.server";
import { verifyOperatorSession } from "./operatorSession";

type OperatorTokenInput = { token: string };
type OperatorSessionInput = { accessToken: string };

function isOperatorTokenInput(input: unknown): input is OperatorTokenInput {
  return (
    typeof input === "object" &&
    input !== null &&
    "token" in input &&
    typeof input.token === "string" &&
    input.token.length > 0 &&
    input.token.length <= 512
  );
}

async function matchesSecret(provided: string, expected: string): Promise<boolean> {
  const encoder = new TextEncoder();
  const [providedDigest, expectedDigest] = await Promise.all([
    crypto.subtle.digest("SHA-256", encoder.encode(provided)),
    crypto.subtle.digest("SHA-256", encoder.encode(expected)),
  ]);
  const left = new Uint8Array(providedDigest);
  const right = new Uint8Array(expectedDigest);
  let difference = 0;
  for (let index = 0; index < left.length; index += 1) {
    difference |= left[index]! ^ right[index]!;
  }
  return difference === 0;
}

function isOperatorSessionInput(input: unknown): input is OperatorSessionInput {
  return (
    typeof input === "object" &&
    input !== null &&
    "accessToken" in input &&
    typeof input.accessToken === "string" &&
    input.accessToken.length > 0 &&
    input.accessToken.length <= 16_384
  );
}

function getSupabaseConfig() {
  // Cloudflare runtime env (dashboard variables/secrets) is authoritative on the
  // Worker; import.meta.env is only populated at build time and is empty in the
  // deployed server bundle.
  const request = getRequest() as RequestWithCloudflareEnv;
  const runtimeEnv = request.runtime?.cloudflare?.env ?? {};
  const readString = (name: string): string | undefined => {
    const value = runtimeEnv[name] ?? process.env[name] ?? import.meta.env[name];
    return typeof value === "string" ? value.trim() || undefined : undefined;
  };
  const url = readString("VITE_SUPABASE_URL")?.replace(/\/+$/, "");
  const publishableKey = readString("VITE_SUPABASE_PUBLISHABLE_KEY");
  return url && publishableKey ? { url, publishableKey } : null;
}

export const getSupabaseClientConfig = createServerFn({ method: "GET" }).handler(() => {
  const config = getSupabaseConfig();
  return config ? { url: config.url, publishableKey: config.publishableKey } : null;
});

export const verifyOperatorAccess = createServerFn({ method: "POST" })
  .validator((input: unknown): OperatorTokenInput => {
    if (!isOperatorTokenInput(input)) {
      throw new Error("Invalid operator verification request.");
    }
    return input;
  })
  .handler(async ({ data }) => {
    const request = getRequest() as RequestWithCloudflareEnv;
    const runtimeEnv = request.runtime?.cloudflare?.env ?? {};
    const rawExpected = runtimeEnv["AUGI_OPERATOR_TOKEN"] ?? process.env["AUGI_OPERATOR_TOKEN"];
    const expected = typeof rawExpected === "string" ? rawExpected : undefined;
    if (!expected || expected.length < 32) {
      return { configured: false, authorized: false, operatorName: null };
    }
    const authorized = await matchesSecret(data.token, expected);
    const rawOperatorName =
      runtimeEnv["OSIRIS_OPERATOR_NAME"] ?? process.env["OSIRIS_OPERATOR_NAME"];
    const operatorName = authorized
      ? (typeof rawOperatorName === "string" ? rawOperatorName.trim() : "") || null
      : null;
    return { configured: true, authorized, operatorName };
  });

export const getOperatorBootstrapStatus = createServerFn({ method: "GET" }).handler(async () => {
  if (!getSupabaseConfig()) return { configured: false, claimed: false };

  const response = await requestOperatorRegistry("/status");
  if (!response) return { configured: false, claimed: false };
  if (!response.ok) {
    throw new Error(`Operator registry status failed with status ${response.status}.`);
  }
  const result: unknown = await response.json();
  const claimed =
    typeof result === "object" &&
    result !== null &&
    "claimed" in result &&
    typeof result.claimed === "boolean"
      ? result.claimed
      : null;
  if (claimed === null) throw new Error("Operator registry returned an invalid status.");
  return { configured: true, claimed };
});

export const verifySupabaseOperatorSession = createServerFn({ method: "POST" })
  .validator((input: unknown): OperatorSessionInput => {
    if (!isOperatorSessionInput(input)) {
      throw new Error("Invalid operator session request.");
    }
    return input;
  })
  .handler(async ({ data }) => {
    const request = getRequest() as RequestWithCloudflareEnv;
    const runtimeEnv = request.runtime?.cloudflare?.env ?? {};
    const readEnvName = (name: string): string | undefined => {
      const value = runtimeEnv[name] ?? process.env[name];
      return typeof value === "string" ? value.trim() || undefined : undefined;
    };
    const config = getSupabaseConfig();
    if (!config || !(await hasOperatorRegistry())) {
      return {
        configured: false,
        authorized: false,
        requiresMfa: false,
        operatorName: null,
        operatorFullName: null,
      };
    }

    // The decision itself lives in operatorSession.ts (plain,
    // unit-tested): Supabase validates the session, the registry
    // check names the owner, and — the owner's order of
    // 2026-12-14 — when only the registry's authorization leg
    // then fails, the OWNER FALLBACK admits the owner the check
    // already named and writes the use to the events record. A
    // registry ANSWER of deny still denies, owner and stranger
    // alike; a failure before the check names the owner fails
    // exactly as it always has.
    const verdict = await verifyOperatorSession(
      {
        fetchUser: async (accessToken) => {
          const response = await fetch(new URL("/auth/v1/user", config.url), {
            method: "GET",
            headers: {
              apikey: config.publishableKey,
              Authorization: `Bearer ${accessToken}`,
            },
          });
          return {
            status: response.status,
            ok: response.ok,
            user: response.ok ? await response.json() : null,
          };
        },
        callRegistry: requestOperatorRegistry,
        recordOwnerFallback: async (reason) => {
          try {
            const { appendAugieEvent } = await import("./eventsLog.server");
            await appendAugieEvent({
              type: "owner-fallback",
              summary: "Owner fallback used at the operator gate.",
              detail:
                `Supabase had verified the owner's session and the registry's own check ` +
                `named the owner, but the registry authorization leg failed — ${reason}. ` +
                `The owner was admitted under the standing law: the owner is never ` +
                `locked out. The registry gave no answer of deny.`,
            });
          } catch {
            // Best-effort: where the events record cannot be
            // written (no node filesystem, e.g. the Worker build),
            // the fallback still stands — the record never bars
            // the owner's door.
          }
        },
      },
      data.accessToken,
    );

    if (!verdict.configured) {
      return {
        configured: false,
        authorized: false,
        requiresMfa: false,
        operatorName: null,
        operatorFullName: null,
      };
    }
    if (!verdict.authorized) {
      return {
        configured: true,
        authorized: false,
        requiresMfa: false,
        operatorName: null,
        operatorFullName: null,
      };
    }
    // THE AUTHENTICATOR IS OPTIONAL (owner order 2026-12-06
    // ~15:20 CST): email and password are the door. A password
    // session (aal1) is authorized on credentials + this registry
    // alone — the server never sends a keeper to the code screen,
    // so requiresMfa is never returned from this door again. An
    // enrolled authenticator still raises a session to aal2 when
    // its owner chooses to use one; nothing here objects to it.
    // It is simply never required.
    return {
      configured: true,
      authorized: true,
      requiresMfa: false,
      operatorName: readEnvName("OSIRIS_OPERATOR_NAME") ?? null,
      operatorFullName: readEnvName("OSIRIS_OPERATOR_FULL_NAME") ?? null,
      ownerFallback: verdict.ownerFallback,
    };
  });
