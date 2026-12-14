import { describe, expect, it } from "vitest";
import {
  applyDoorStrike,
  doorRestrictionsList,
  isDoorIpUsable,
  releaseDoorIp,
  sanitizeDoorStrikes,
  DOOR_STRIKE_LIMIT,
  type DoorStrikesMap,
} from "@/avatar/doorStrikes";
import { resolveGodKey } from "@/avatar/loginDoor";
import { OperatorRegistry } from "@/avatar/OperatorRegistry";
import { handleDoorRestriction, isDoorPageRequest } from "@/avatar/doorRestriction.server";

/**
 * DOOR STRIKES (owner order 2026-11-28; the gate watch,
 * owner order 2026-12-08): wrong god-names at the front door
 * are counted per address — and the count is ALL a strike
 * does now. The cube law that restricted the address at the
 * third strike is retired: nothing restricts, nothing blacks
 * out, at any count; and since the owner's orders of
 * 2026-12-14 ~17:11 CST the ladder that stood on the count
 * is removed too — the count stands for the Captain's
 * flagged review list (gateWatch.ts) and nothing else, and
 * an owner address is never counted at all (ownerIps.ts).
 * These tests
 * pin the count in the plain module, in the registry
 * endpoints that hold the record (the Durable Object online,
 * the local file on the core — the same class), and at the
 * server entry, where the retired restriction handler now
 * lets every request through.
 */

const IP = "203.0.113.7";
const NOW = "2026-11-28T06:50:00.000Z";
const LATER = "2026-11-28T06:51:00.000Z";

describe("door strikes — the law", () => {
  it("counts wrong names: strikes one and two restrict nothing", () => {
    let map: DoorStrikesMap = {};
    const first = applyDoorStrike(map, IP, NOW);
    map = first.map;
    expect(first).toMatchObject({ strikes: 1, restricted: false });
    const second = applyDoorStrike(map, IP, LATER);
    expect(second).toMatchObject({ strikes: 2, restricted: false });
    expect(second.map[IP]?.firstStrikeAt).toBe(NOW);
    expect(second.map[IP]?.lastStrikeAt).toBe(LATER);
    expect(second.map[IP]?.restrictedAt).toBeNull();
  });

  it("no count restricts: the third wrong name and every one after only count", () => {
    let map: DoorStrikesMap = {};
    for (let i = 0; i < DOOR_STRIKE_LIMIT; i += 1) {
      map = applyDoorStrike(map, IP, LATER).map;
    }
    const record = map[IP];
    expect(record?.strikes).toBe(DOOR_STRIKE_LIMIT);
    expect(record?.restrictedAt).toBeNull();
    // Further wrong names keep counting; nothing ever locks.
    const fourth = applyDoorStrike(map, IP, LATER);
    expect(fourth.restricted).toBe(false);
    expect(fourth.strikes).toBe(DOOR_STRIKE_LIMIT + 1);
    expect(fourth.map[IP]?.restrictedAt).toBeNull();
  });

  it("a legacy restriction is cleared by the address's next counted strike", () => {
    // A record written under the retired cube law carries a
    // restriction time; the gate watch writes it away — the
    // address stands counted, never locked.
    const legacy: DoorStrikesMap = {
      [IP]: { strikes: 3, firstStrikeAt: NOW, lastStrikeAt: NOW, restrictedAt: NOW },
    };
    const next = applyDoorStrike(legacy, IP, LATER);
    expect(next.map[IP]?.strikes).toBe(4);
    expect(next.map[IP]?.restrictedAt).toBeNull();
    expect(next.restricted).toBe(false);
  });

  it("the release strikes the record from the book", () => {
    let map: DoorStrikesMap = {};
    for (let i = 0; i < DOOR_STRIKE_LIMIT; i += 1) {
      map = applyDoorStrike(map, IP, NOW).map;
    }
    const released = releaseDoorIp(map, IP);
    expect(released.released).toBe(true);
    expect(released.map[IP]).toBeUndefined();
    // Releasing an address with no record releases nothing.
    expect(releaseDoorIp(released.map, IP).released).toBe(false);
  });

  it("the restriction list holds only legacy records — new strikes never join it", () => {
    let map: DoorStrikesMap = {
      [IP]: { strikes: 3, firstStrikeAt: NOW, lastStrikeAt: NOW, restrictedAt: NOW },
    };
    map = applyDoorStrike(map, "203.0.113.8", NOW).map;
    for (let i = 0; i < DOOR_STRIKE_LIMIT; i += 1) {
      map = applyDoorStrike(map, "203.0.113.9", NOW).map;
    }
    const list = doorRestrictionsList(map);
    expect(list).toHaveLength(1);
    expect(list[0]).toMatchObject({ ip: IP, strikes: DOOR_STRIKE_LIMIT, restrictedAt: NOW });
  });

  it("an address that cannot be named is never struck", () => {
    expect(isDoorIpUsable("unknown")).toBe(false);
    expect(isDoorIpUsable("")).toBe(false);
    expect(isDoorIpUsable("203.0.113.7")).toBe(true);
    expect(isDoorIpUsable("2001:db8::1")).toBe(true);
    expect(isDoorIpUsable("has space")).toBe(false);
    expect(isDoorIpUsable(42)).toBe(false);
  });

  it("sanitize drops malformed records and unusable addresses", () => {
    const cleaned = sanitizeDoorStrikes({
      [IP]: { strikes: 2, firstStrikeAt: NOW, lastStrikeAt: LATER, restrictedAt: null },
      unknown: { strikes: 9, firstStrikeAt: NOW, lastStrikeAt: NOW, restrictedAt: NOW },
      "198.51.100.3": { strikes: "three", firstStrikeAt: NOW, lastStrikeAt: NOW, restrictedAt: null },
      "198.51.100.4": null,
    });
    expect(Object.keys(cleaned)).toEqual([IP]);
    expect(sanitizeDoorStrikes(null)).toEqual({});
    expect(sanitizeDoorStrikes([1, 2])).toEqual({});
  });

  it("only registered god names are keys — every other name is a wrong name", () => {
    // The seated keys resolve — the operator door to the
    // gate's entry name Chukwu, the creator's name (his
    // word, 2026-12-14 ~17:11 CST)…
    expect(resolveGodKey("Chukwu")?.door).toBe("operator");
    expect(resolveGodKey("Hathor")?.door).toBe("violet");
    expect(resolveGodKey("Augie the Flower")?.door).toBe("learner");
    // …and nothing else does: gods registered to nobody (no
    // seat carries Montu as a key, and he holds no post at
    // this gate), Anubis (he stands in the back with Ma'at,
    // not at the front door), Osiris himself (his name opens
    // nothing here), the RETIRED entry name Ma'at (typed, it
    // opens nothing since 2026-12-14), other pantheons,
    // near-misses, and the Captain's own names — all open
    // nothing, so all count as wrong names.
    for (const name of ["Montu", "Anubis", "Osiris", "Ma'at", "Zeus", "Ra", "Anubis2", "Zero", "Domenick", "Horus", ""]) {
      expect(resolveGodKey(name), name).toBeNull();
    }
  });
});

/* ------------- the registry endpoints (the record itself) ------------- */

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

function registryRequest(path: string, body?: unknown): Request {
  return new Request(`https://operator-registry${path}`, {
    method: body === undefined ? "GET" : "POST",
    headers: { "content-type": "application/json" },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
}

describe("door strikes — the registry record", () => {
  it("counts through the endpoints and never restricts — not at the third, not at the fifth", async () => {
    const { registry } = createRegistry();
    const status = async () =>
      (await (
        await registry.fetch(registryRequest("/door-status", { ip: IP }))
      ).json()) as { strikes: number; restricted: boolean };
    const strike = async () =>
      (await (
        await registry.fetch(registryRequest("/door-strike", { ip: IP }))
      ).json()) as { strikes: number; restricted: boolean };

    await expect(status()).resolves.toEqual({ strikes: 0, restricted: false, owner: false });
    await expect(strike()).resolves.toEqual({ strikes: 1, restricted: false });
    await expect(strike()).resolves.toEqual({ strikes: 2, restricted: false });
    await expect(strike()).resolves.toEqual({ strikes: 3, restricted: false });
    await expect(strike()).resolves.toEqual({ strikes: 4, restricted: false });
    await expect(strike()).resolves.toEqual({ strikes: 5, restricted: false });
    await expect(status()).resolves.toEqual({ strikes: 5, restricted: false, owner: false });
  });

  it("the restrictions list stays empty under the new law, and the Captain's release clears the count", async () => {
    const { registry } = createRegistry();
    for (let i = 0; i < DOOR_STRIKE_LIMIT; i += 1) {
      await registry.fetch(registryRequest("/door-strike", { ip: IP }));
    }
    const list = (await (
      await registry.fetch(registryRequest("/door-restrictions"))
    ).json()) as { restrictions: Array<{ ip: string; strikes: number }> };
    expect(list.restrictions).toHaveLength(0);

    const release = (await (
      await registry.fetch(registryRequest("/door-release", { ip: IP }))
    ).json()) as { released: boolean };
    expect(release.released).toBe(true);

    const status = (await (
      await registry.fetch(registryRequest("/door-status", { ip: IP }))
    ).json()) as { strikes: number; restricted: boolean };
    expect(status).toEqual({ strikes: 0, restricted: false, owner: false });
  });

  it("refuses an address it cannot name, and records nothing for it", async () => {
    const { registry, values } = createRegistry();
    const response = await registry.fetch(registryRequest("/door-strike", { ip: "unknown" }));
    expect(response.status).toBe(400);
    expect(values.has("door-strikes")).toBe(false);
  });
});

/* ------------- the server entry (request-time enforcement) ------------- */

function pageRequest(ip: string, path = "/"): Request {
  return new Request(`https://augixvi.example${path}`, {
    headers: { "cf-connecting-ip": ip },
  });
}

function envWithRestriction(restricted: boolean) {
  return {
    OSIRIS_OPERATOR_REGISTRY: {
      idFromName: (name: string) => name,
      get: () => ({
        fetch: async () =>
          new Response(JSON.stringify({ strikes: restricted ? 3 : 0, restricted }), {
            headers: { "content-type": "application/json" },
          }),
      }),
    },
  };
}

describe("door restriction — the entry (retired)", () => {
  it("recognizes page requests and leaves files and calls alone", () => {
    expect(isDoorPageRequest(pageRequest(IP, "/"))).toBe(true);
    expect(isDoorPageRequest(pageRequest(IP, "/avatar"))).toBe(true);
    expect(isDoorPageRequest(pageRequest(IP, "/violet"))).toBe(true);
    expect(isDoorPageRequest(pageRequest(IP, "/assets/index-abc.js"))).toBe(false);
    expect(isDoorPageRequest(pageRequest(IP, "/favicon.ico"))).toBe(false);
    expect(isDoorPageRequest(pageRequest(IP, "/api/devices/bridge"))).toBe(false);
    expect(
      isDoorPageRequest(
        new Request("https://augixvi.example/", {
          method: "POST",
          headers: { "cf-connecting-ip": IP },
        }),
      ),
    ).toBe(false);
  });

  it("lets EVERY address through now — even one the old law restricted", async () => {
    // The gate watch retired the black page: the handler
    // answers null whatever the record holds, and the server
    // entry no longer calls it at all.
    await expect(
      handleDoorRestriction(pageRequest(IP), envWithRestriction(true)),
    ).resolves.toBeNull();
    await expect(
      handleDoorRestriction(pageRequest(IP), envWithRestriction(false)),
    ).resolves.toBeNull();
    await expect(
      handleDoorRestriction(pageRequest(IP, "/assets/index-abc.js"), envWithRestriction(true)),
    ).resolves.toBeNull();
  });
});
