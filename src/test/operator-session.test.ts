import { describe, expect, it, vi } from "vitest";
import { OperatorRegistry } from "@/avatar/OperatorRegistry";
import {
  verifyOperatorSession,
  type OperatorSessionLegs,
} from "@/avatar/operatorSession";

/**
 * THE OWNER FALLBACK (owner order 2026-12-14): the owner is never
 * locked out. These pins run the verify decision against the REAL
 * OperatorRegistry — the same stored operator-user-id the check
 * itself uses — with the registry's authorization leg scripted to
 * fail in each of its ways.
 */

const OWNER_ID = "11111111-1111-4111-8111-111111111111";
const OTHER_ID = "22222222-2222-4222-8222-222222222222";

interface TestStorageTransaction {
  get<T>(key: string): Promise<T | undefined>;
  put<T>(key: string, value: T): Promise<void>;
}

interface TestStorage extends TestStorageTransaction {
  transaction<T>(callback: (transaction: TestStorageTransaction) => Promise<T>): Promise<T>;
}

function createRegistry() {
  const values = new Map<string, unknown>();
  let transactionTail: Promise<void> = Promise.resolve();
  const storage: TestStorage = {
    async get<T>(key: string) {
      return values.get(key) as T | undefined;
    },
    async put<T>(key: string, value: T) {
      values.set(key, value);
    },
    transaction<T>(callback: (transaction: TestStorageTransaction) => Promise<T>): Promise<T> {
      const result = transactionTail.then(() => callback(storage));
      transactionTail = result.then(
        () => undefined,
        () => undefined,
      );
      return result;
    },
  };
  return { registry: new OperatorRegistry({ storage }), values };
}

function registryRequest(path: string, userId: string): Request {
  return new Request(`https://operator-registry${path}`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ userId }),
  });
}

async function claimOwnership(registry: OperatorRegistry, userId: string): Promise<void> {
  const response = await registry.fetch(registryRequest("/authorize", userId));
  const result = (await response.json()) as { authorized: boolean };
  expect(result.authorized).toBe(true);
}

function realRegistryLeg(registry: OperatorRegistry): OperatorSessionLegs["callRegistry"] {
  return (path, init) => registry.fetch(new Request(`https://operator-registry${path}`, init));
}

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json; charset=utf-8" },
  });
}

function accessTokenFor(subject: string): string {
  const encode = (value: unknown) =>
    Buffer.from(JSON.stringify(value), "utf8").toString("base64url");
  return `${encode({ alg: "none", typ: "JWT" })}.${encode({ sub: subject, aal: "aal1" })}.signature`;
}

function legsFor(input: {
  userId: string;
  callRegistry: OperatorSessionLegs["callRegistry"];
  recordOwnerFallback?: OperatorSessionLegs["recordOwnerFallback"];
  fetchUser?: OperatorSessionLegs["fetchUser"];
}): OperatorSessionLegs {
  const legs: OperatorSessionLegs = {
    fetchUser:
      input.fetchUser ??
      (async () => ({ status: 200, ok: true, user: { id: input.userId } })),
    callRegistry: input.callRegistry,
  };
  if (input.recordOwnerFallback) legs.recordOwnerFallback = input.recordOwnerFallback;
  return legs;
}

describe("operator session — the owner fallback", () => {
  it("admits the owner when the authorization leg throws after the check named him, and records the use", async () => {
    const { registry } = createRegistry();
    await claimOwnership(registry, OWNER_ID);
    const real = realRegistryLeg(registry);
    const recordOwnerFallback = vi.fn(async (_reason: string): Promise<void> => undefined);
    const callRegistry: OperatorSessionLegs["callRegistry"] = (path, init) => {
      if (path === "/authorize") throw new Error("registry authorization exploded");
      return real(path, init);
    };

    const verdict = await verifyOperatorSession(
      legsFor({ userId: OWNER_ID, callRegistry, recordOwnerFallback }),
      accessTokenFor(OWNER_ID),
    );

    expect(verdict).toEqual({ configured: true, authorized: true, ownerFallback: true });
    expect(recordOwnerFallback).toHaveBeenCalledTimes(1);
    expect(recordOwnerFallback.mock.calls[0]?.[0]).toContain("registry authorization exploded");
  });

  it("admits the owner when the authorization leg answers non-OK", async () => {
    const { registry } = createRegistry();
    await claimOwnership(registry, OWNER_ID);
    const real = realRegistryLeg(registry);
    const recordOwnerFallback = vi.fn(async (_reason: string): Promise<void> => undefined);
    const callRegistry: OperatorSessionLegs["callRegistry"] = (path, init) => {
      if (path === "/authorize") return Promise.resolve(jsonResponse({ error: "down" }, 500));
      return real(path, init);
    };

    const verdict = await verifyOperatorSession(
      legsFor({ userId: OWNER_ID, callRegistry, recordOwnerFallback }),
      accessTokenFor(OWNER_ID),
    );

    expect(verdict).toEqual({ configured: true, authorized: true, ownerFallback: true });
    expect(recordOwnerFallback).toHaveBeenCalledTimes(1);
    expect(recordOwnerFallback.mock.calls[0]?.[0]).toContain("status 500");
  });

  it("admits the owner when the authorization leg cannot be reached or answers malformed", async () => {
    const { registry } = createRegistry();
    await claimOwnership(registry, OWNER_ID);
    const real = realRegistryLeg(registry);

    const unreachable: OperatorSessionLegs["callRegistry"] = (path, init) => {
      if (path === "/authorize") return Promise.resolve(null);
      return real(path, init);
    };
    await expect(
      verifyOperatorSession(
        legsFor({ userId: OWNER_ID, callRegistry: unreachable }),
        accessTokenFor(OWNER_ID),
      ),
    ).resolves.toEqual({ configured: true, authorized: true, ownerFallback: true });

    const malformed: OperatorSessionLegs["callRegistry"] = (path, init) => {
      if (path === "/authorize") return Promise.resolve(jsonResponse({ unexpected: true }));
      return real(path, init);
    };
    await expect(
      verifyOperatorSession(
        legsFor({ userId: OWNER_ID, callRegistry: malformed }),
        accessTokenFor(OWNER_ID),
      ),
    ).resolves.toEqual({ configured: true, authorized: true, ownerFallback: true });
  });

  it("still admits the owner when the fallback record itself cannot be written", async () => {
    const { registry } = createRegistry();
    await claimOwnership(registry, OWNER_ID);
    const real = realRegistryLeg(registry);
    const callRegistry: OperatorSessionLegs["callRegistry"] = (path, init) => {
      if (path === "/authorize") throw new Error("registry authorization exploded");
      return real(path, init);
    };

    const verdict = await verifyOperatorSession(
      legsFor({
        userId: OWNER_ID,
        callRegistry,
        recordOwnerFallback: async () => {
          throw new Error("the record is not writable here");
        },
      }),
      accessTokenFor(OWNER_ID),
    );

    expect(verdict).toEqual({ configured: true, authorized: true, ownerFallback: true });
  });

  it("denies a non-owner the registry has claimed against, and never reaches the authorization leg", async () => {
    const { registry } = createRegistry();
    await claimOwnership(registry, OWNER_ID);
    const real = realRegistryLeg(registry);
    const recordOwnerFallback = vi.fn(async (_reason: string): Promise<void> => undefined);
    let authorizeCalls = 0;
    const callRegistry: OperatorSessionLegs["callRegistry"] = (path, init) => {
      if (path === "/authorize") {
        authorizeCalls += 1;
        throw new Error("must never be reached for a claimed non-owner");
      }
      return real(path, init);
    };

    const verdict = await verifyOperatorSession(
      legsFor({ userId: OTHER_ID, callRegistry, recordOwnerFallback }),
      accessTokenFor(OTHER_ID),
    );

    expect(verdict).toEqual({ configured: true, authorized: false, ownerFallback: false });
    expect(authorizeCalls).toBe(0);
    expect(recordOwnerFallback).not.toHaveBeenCalled();
  });

  it("admits no one when the identity check itself fails — ownership was never established", async () => {
    const { registry } = createRegistry();
    await claimOwnership(registry, OWNER_ID);
    const recordOwnerFallback = vi.fn(async (_reason: string): Promise<void> => undefined);
    const callRegistry: OperatorSessionLegs["callRegistry"] = () => {
      throw new Error("the registry is down");
    };

    // Even the owner's own validated session: a check that never
    // answered named no owner, so the failure stands as it always
    // has and the fallback does not open.
    await expect(
      verifyOperatorSession(
        legsFor({ userId: OWNER_ID, callRegistry, recordOwnerFallback }),
        accessTokenFor(OWNER_ID),
      ),
    ).rejects.toThrow("the registry is down");
    expect(recordOwnerFallback).not.toHaveBeenCalled();
  });

  it("fails the unclaimed bootstrap exactly as before when the claim leg throws — no claim is made", async () => {
    const { registry, values } = createRegistry();
    const real = realRegistryLeg(registry);
    const recordOwnerFallback = vi.fn(async (_reason: string): Promise<void> => undefined);
    const callRegistry: OperatorSessionLegs["callRegistry"] = (path, init) => {
      if (path === "/authorize") throw new Error("claim leg exploded");
      return real(path, init);
    };

    await expect(
      verifyOperatorSession(
        legsFor({ userId: OTHER_ID, callRegistry, recordOwnerFallback }),
        accessTokenFor(OTHER_ID),
      ),
    ).rejects.toThrow("claim leg exploded");
    expect(values.get("operator-user-id")).toBeUndefined();
    expect(recordOwnerFallback).not.toHaveBeenCalled();
  });

  it("denies the owner when the registry ANSWERS deny — a deny is not a failure", async () => {
    const { registry } = createRegistry();
    await claimOwnership(registry, OWNER_ID);
    const real = realRegistryLeg(registry);
    const recordOwnerFallback = vi.fn(async (_reason: string): Promise<void> => undefined);
    const callRegistry: OperatorSessionLegs["callRegistry"] = (path, init) => {
      if (path === "/authorize") return Promise.resolve(jsonResponse({ authorized: false }));
      return real(path, init);
    };

    const verdict = await verifyOperatorSession(
      legsFor({ userId: OWNER_ID, callRegistry, recordOwnerFallback }),
      accessTokenFor(OWNER_ID),
    );

    expect(verdict).toEqual({ configured: true, authorized: false, ownerFallback: false });
    expect(recordOwnerFallback).not.toHaveBeenCalled();
  });

  it("denies an unvalidated session before the registry is ever asked", async () => {
    const { registry } = createRegistry();
    await claimOwnership(registry, OWNER_ID);
    const callRegistry = vi.fn(realRegistryLeg(registry));

    // Supabase rejected the token outright.
    const rejected = await verifyOperatorSession(
      legsFor({
        userId: OWNER_ID,
        callRegistry,
        fetchUser: async () => ({ status: 401, ok: false, user: null }),
      }),
      accessTokenFor(OWNER_ID),
    );
    expect(rejected).toEqual({ configured: true, authorized: false, ownerFallback: false });

    // The token's claims do not match the user Supabase returned.
    const mismatched = await verifyOperatorSession(
      legsFor({ userId: OTHER_ID, callRegistry }),
      accessTokenFor(OWNER_ID),
    );
    expect(mismatched).toEqual({ configured: true, authorized: false, ownerFallback: false });

    expect(callRegistry).not.toHaveBeenCalled();
  });

  it("fails as it always has when Supabase itself answers with an error", async () => {
    const callRegistry = vi.fn(async () => null);
    await expect(
      verifyOperatorSession(
        legsFor({
          userId: OWNER_ID,
          callRegistry,
          fetchUser: async () => ({ status: 500, ok: false, user: null }),
        }),
        accessTokenFor(OWNER_ID),
      ),
    ).rejects.toThrow("Supabase Auth session verification failed with status 500.");
    expect(callRegistry).not.toHaveBeenCalled();
  });

  it("keeps the healthy roads standing: owner admitted plainly, bootstrap claims, absence reads unconfigured", async () => {
    const { registry, values } = createRegistry();
    const recordOwnerFallback = vi.fn(async (_reason: string): Promise<void> => undefined);

    // Bootstrap: the first verified account claims the registry.
    const claimed = await verifyOperatorSession(
      legsFor({ userId: OWNER_ID, callRegistry: realRegistryLeg(registry), recordOwnerFallback }),
      accessTokenFor(OWNER_ID),
    );
    expect(claimed).toEqual({ configured: true, authorized: true, ownerFallback: false });
    expect(values.get("operator-user-id")).toBe(OWNER_ID);

    // The owner on a healthy registry: admitted, no fallback.
    const healthy = await verifyOperatorSession(
      legsFor({ userId: OWNER_ID, callRegistry: realRegistryLeg(registry), recordOwnerFallback }),
      accessTokenFor(OWNER_ID),
    );
    expect(healthy).toEqual({ configured: true, authorized: true, ownerFallback: false });
    expect(recordOwnerFallback).not.toHaveBeenCalled();

    // No registry reachable at the check: the unconfigured path.
    const absent = await verifyOperatorSession(
      legsFor({ userId: OWNER_ID, callRegistry: async () => null }),
      accessTokenFor(OWNER_ID),
    );
    expect(absent).toEqual({ configured: false, authorized: false, ownerFallback: false });
  });
});
