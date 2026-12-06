import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import {
  hasOperatorRegistry,
  requestOperatorRegistry,
  type RequestWithCloudflareEnv,
} from "./operatorRegistryAccess.server";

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

    const response = await fetch(new URL("/auth/v1/user", config.url), {
      method: "GET",
      headers: {
        apikey: config.publishableKey,
        Authorization: `Bearer ${data.accessToken}`,
      },
    });
    if (response.status === 401 || response.status === 403) {
      return { configured: true, authorized: false, requiresMfa: false };
    }
    if (!response.ok) {
      throw new Error(`Supabase Auth session verification failed with status ${response.status}.`);
    }

    const user: unknown = await response.json();
    const userId =
      typeof user === "object" && user !== null && "id" in user && typeof user.id === "string"
        ? user.id
        : "";
    const claims = await readTokenClaims(data.accessToken);
    if (!userId || !claims || claims.subject !== userId) {
      return { configured: true, authorized: false, requiresMfa: false };
    }

    const checkResponse = await requestOperatorRegistry("/check", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ userId }),
    });
    if (!checkResponse) {
      return {
        configured: false,
        authorized: false,
        requiresMfa: false,
        operatorName: null,
        operatorFullName: null,
      };
    }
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
      return { configured: true, authorized: false, requiresMfa: false };
    }
    // THE AUTHENTICATOR IS OPTIONAL (owner order 2026-12-06
    // ~15:20 CST): email and password are the door. A password
    // session (aal1) is authorized on credentials + this registry
    // alone — the server never sends a keeper to the code screen,
    // so requiresMfa is never returned from this door again. An
    // enrolled authenticator still raises a session to aal2 when
    // its owner chooses to use one; nothing here objects to it.
    // It is simply never required.

    const registryResponse = await requestOperatorRegistry("/authorize", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ userId }),
    });
    if (!registryResponse) {
      return {
        configured: false,
        authorized: false,
        requiresMfa: false,
        operatorName: null,
        operatorFullName: null,
      };
    }
    if (!registryResponse.ok) {
      throw new Error(
        `Operator registry authorization failed with status ${registryResponse.status}.`,
      );
    }
    const registryResult: unknown = await registryResponse.json();
    const authorized =
      typeof registryResult === "object" &&
      registryResult !== null &&
      "authorized" in registryResult &&
      registryResult.authorized === true;
    return {
      configured: true,
      authorized,
      requiresMfa: false,
      operatorName: authorized ? (readEnvName("OSIRIS_OPERATOR_NAME") ?? null) : null,
      operatorFullName: authorized ? (readEnvName("OSIRIS_OPERATOR_FULL_NAME") ?? null) : null,
    };
  });
