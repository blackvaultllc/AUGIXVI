import { describe, expect, it } from "vitest";
import * as gateWatch from "@/avatar/gateWatch";
import {
  appendGateNameAttempt,
  gateFlaggedList,
  gateNameAttemptsNewestFirst,
  sanitizeGateNameAttempts,
  GATE_FLAG_REVIEW_STRIKES,
  GATE_NAME_ATTEMPT_CAP,
  type GateNameAttempt,
} from "@/avatar/gateWatch";
import { applyDoorStrike, type DoorStrikesMap } from "@/avatar/doorStrikes";
import { OperatorRegistry } from "@/avatar/OperatorRegistry";

/**
 * THE GATE RECORD (the gate watch of 2026-12-08, as amended
 * by the owner's orders of 2026-12-14 ~17:11–17:13 CST):
 * the gate keeps a RECORD and nothing else. Every name
 * attempt at the door, right and wrong, is written into the
 * operator registry: the name tried, the server's time, the
 * address, the outcome. Wrong names are counted per address
 * for the owner's review list. There is NO ladder — no
 * greeting, no correction, no warning, no notice stands at
 * the gate at any count, spoken or written — and no lockout.
 * Montu holds no post in this security (his order: "Montu
 * out of that security"). The owner's own addresses are
 * recognized from the log itself (ownerIps.ts): their
 * attempts are logged but NEVER counted, and a recognized
 * address's strike record is released on sight — the reset
 * he ordered after the door counted his own typing of the
 * creator's name wrong three times. These tests pin the
 * record's shape, the flagged list, the absent ladder, and
 * the registry endpoints that hold it (the Durable Object
 * online, the local file on the core — the same class).
 */

const IP = "203.0.113.7";
const STRANGER = "198.51.100.23";
const NOW = "2026-12-08T16:00:00.000Z";

describe("gate record — no ladder stands at the gate", () => {
  it("the module carries no lines, no speakers, and no one's watch (owner orders 2026-12-14 ~17:11 CST)", () => {
    const exports = gateWatch as Record<string, unknown>;
    expect(exports["OSIRIS_GATE_GREETING"]).toBeUndefined();
    expect(exports["OSIRIS_GATE_CORRECTION"]).toBeUndefined();
    expect(exports["montuGateWarning"]).toBeUndefined();
    expect(exports["montuGateIpNotice"]).toBeUndefined();
    expect(exports["gateLineForStanding"]).toBeUndefined();
    expect(exports["gateFlagStandingWords"]).toBeUndefined();
    expect(exports["gateFlagStandingForStrikes"]).toBeUndefined();
    expect(exports["GATE_WARN_STRIKES"]).toBeUndefined();
    expect(exports["GATE_IP_NOTICE_STRIKES"]).toBeUndefined();
  });

  it("the review mark is three — the count that caught the owner himself", () => {
    expect(GATE_FLAG_REVIEW_STRIKES).toBe(3);
  });
});

describe("gate record — the attempt record's shape", () => {
  const attempt = (overrides: Partial<GateNameAttempt> = {}): GateNameAttempt => ({
    ts: NOW,
    ip: IP,
    nameTried: "Zeus",
    outcome: "wrong",
    door: null,
    strikesAfter: 1,
    ...overrides,
  });

  it("keeps well-formed attempts and drops malformed ones", () => {
    const cleaned = sanitizeGateNameAttempts([
      attempt(),
      attempt({ nameTried: "Chukwu", outcome: "opened", door: "operator", strikesAfter: 0 }),
      attempt({ ip: "unknown" }),
      attempt({ nameTried: "" }),
      attempt({ nameTried: "x".repeat(65) }),
      attempt({ outcome: "sideways" as never }),
      attempt({ door: "cellar" as never }),
      attempt({ strikesAfter: -1 }),
      null,
      "nope",
    ]);
    expect(cleaned).toHaveLength(2);
    expect(cleaned[0]?.nameTried).toBe("Zeus");
    expect(cleaned[1]?.door).toBe("operator");
    expect(sanitizeGateNameAttempts(null)).toEqual([]);
    expect(sanitizeGateNameAttempts({})).toEqual([]);
  });

  it("the record is a ring: past the cap the oldest attempts fall off", () => {
    let attempts: GateNameAttempt[] = [];
    for (let i = 0; i < GATE_NAME_ATTEMPT_CAP + 5; i += 1) {
      attempts = appendGateNameAttempt(attempts, attempt({ nameTried: `Name${i}` }));
    }
    expect(attempts).toHaveLength(GATE_NAME_ATTEMPT_CAP);
    expect(attempts[0]?.nameTried).toBe("Name5");
    expect(attempts[attempts.length - 1]?.nameTried).toBe(`Name${GATE_NAME_ATTEMPT_CAP + 4}`);
  });

  it("the owner's read is newest first", () => {
    const attempts = [
      attempt({ nameTried: "First", ts: "2026-12-08T16:00:00.000Z" }),
      attempt({ nameTried: "Second", ts: "2026-12-08T16:01:00.000Z" }),
    ];
    const read = gateNameAttemptsNewestFirst(attempts);
    expect(read.map((entry) => entry.nameTried)).toEqual(["Second", "First"]);
  });
});

describe("gate record — the flagged list, the owner's review queue", () => {
  it("holds only addresses at or past the review mark, worst first, with no standing and no one's name", () => {
    let map: DoorStrikesMap = {};
    map = applyDoorStrike(map, "203.0.113.8", NOW).map; // 1 — below the mark
    for (let i = 0; i < 3; i += 1) map = applyDoorStrike(map, IP, NOW).map; // 3 — at the mark
    for (let i = 0; i < 5; i += 1) map = applyDoorStrike(map, "203.0.113.9", NOW).map; // 5
    const flagged = gateFlaggedList(map);
    expect(flagged.map((entry) => entry.ip)).toEqual(["203.0.113.9", IP]);
    expect(flagged[0]).toEqual({
      ip: "203.0.113.9",
      strikes: 5,
      firstStrikeAt: NOW,
      lastStrikeAt: NOW,
    });
    expect("standing" in (flagged[0] as object)).toBe(false);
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

describe("gate record — the registry record", () => {
  it("writes every attempt — a stranger's wrong name strikes and records; a right name records without a strike", async () => {
    const { registry } = createRegistry();
    const post = async (body: unknown) =>
      (await (await registry.fetch(registryRequest("/door-attempt", body))).json()) as {
        recorded: boolean;
        strikes: number;
      };

    await expect(
      post({ ip: STRANGER, nameTried: "Zeus", outcome: "wrong", door: null }),
    ).resolves.toEqual({ recorded: true, strikes: 1 });
    await expect(
      post({ ip: STRANGER, nameTried: "Hathor", outcome: "opened", door: "violet" }),
    ).resolves.toEqual({ recorded: true, strikes: 1 });
    await expect(
      post({ ip: STRANGER, nameTried: "Montu", outcome: "wrong", door: null }),
    ).resolves.toEqual({ recorded: true, strikes: 2 });

    const read = (await (
      await registry.fetch(registryRequest("/door-attempts"))
    ).json()) as { attempts: GateNameAttempt[] };
    expect(read.attempts).toHaveLength(3);
    // Newest first: the last wrong name leads.
    expect(read.attempts[0]).toMatchObject({
      ip: STRANGER,
      nameTried: "Montu",
      outcome: "wrong",
      door: null,
      strikesAfter: 2,
    });
    expect(read.attempts[1]).toMatchObject({
      nameTried: "Hathor",
      outcome: "opened",
      door: "violet",
      strikesAfter: 1,
    });
    // The registry stamps its own time on every record.
    for (const entry of read.attempts) {
      expect(typeof entry.ts).toBe("string");
      expect(entry.ts.length).toBeGreaterThan(0);
    }
  });

  it("THE RESET (owner order 2026-12-14 ~17:13 CST): an operator opening recognizes the address, releases its strikes, and its later wrong names are logged but never counted", async () => {
    const { registry, values } = createRegistry();
    const post = async (body: unknown) =>
      (await (await registry.fetch(registryRequest("/door-attempt", body))).json()) as {
        recorded: boolean;
        strikes: number;
      };

    // The owner's own story of 2026-12-14, replayed: three
    // wrong names from his address stand counted...
    for (const strikes of [1, 2, 3]) {
      await expect(
        post({ ip: IP, nameTried: "Chukwu", outcome: "wrong", door: null }),
      ).resolves.toEqual({ recorded: true, strikes });
    }
    // ...until the door opens for the operator from that
    // address. Recognition is immediate: the strike record
    // is released in the same transaction.
    await expect(
      post({ ip: IP, nameTried: "Chukwu", outcome: "opened", door: "operator" }),
    ).resolves.toEqual({ recorded: true, strikes: 0 });
    expect(values.get("door-strikes")).toEqual({});
    const ownerIps = values.get("owner-ips") as Record<string, { ip: string }>;
    expect(ownerIps[IP]?.ip).toBe(IP);

    // From then on his wrong names are written into the
    // record like every attempt — and counted NEVER.
    await expect(
      post({ ip: IP, nameTried: "Zeus", outcome: "wrong", door: null }),
    ).resolves.toEqual({ recorded: true, strikes: 0 });
    expect(values.get("door-strikes")).toEqual({});
    const read = (await (
      await registry.fetch(registryRequest("/door-attempts"))
    ).json()) as { attempts: GateNameAttempt[] };
    expect(read.attempts).toHaveLength(5);
    expect(read.attempts[0]).toMatchObject({ nameTried: "Zeus", outcome: "wrong", strikesAfter: 0 });

    // And the flagged list never carries his address.
    const flagged = (await (
      await registry.fetch(registryRequest("/door-flagged"))
    ).json()) as { flagged: Array<{ ip: string }> };
    expect(flagged.flagged).toEqual([]);
  });

  it("the log itself seeds recognition: an address the stored log already shows opening the operator door is never counted (owner order 2026-12-14 ~17:13 CST)", async () => {
    const { registry, values } = createRegistry();
    // A store written by the old build: the log holds an
    // operator opening from IP, and a strike record stands
    // against it (written before the entry-name fix).
    values.set("gate-name-attempts", [
      {
        ts: "2026-12-10T12:00:00.000Z",
        ip: IP,
        nameTried: "Ma'at",
        outcome: "opened",
        door: "operator",
        strikesAfter: 0,
      },
    ]);
    values.set("door-strikes", {
      [IP]: { strikes: 3, firstStrikeAt: NOW, lastStrikeAt: NOW, restrictedAt: null },
    });
    const status = (await (
      await registry.fetch(registryRequest("/door-status", { ip: IP }))
    ).json()) as { strikes: number; restricted: boolean; owner: boolean };
    expect(status).toEqual({ strikes: 0, restricted: false, owner: true });
    // The status read itself healed the store: the strike
    // record is gone, the address stands recognized.
    expect(values.get("door-strikes")).toEqual({});
    expect(values.has("owner-ips")).toBe(true);
  });

  it("the flagged endpoint lists a stranger at the review mark — and carries no standing", async () => {
    const { registry } = createRegistry();
    const flagged = async () =>
      (await (await registry.fetch(registryRequest("/door-flagged"))).json()) as {
        flagged: Array<{ ip: string; strikes: number }>;
      };
    const wrong = () =>
      registry.fetch(
        registryRequest("/door-attempt", {
          ip: STRANGER,
          nameTried: "Zeus",
          outcome: "wrong",
          door: null,
        }),
      );

    await wrong();
    await wrong();
    await expect(flagged()).resolves.toEqual({ flagged: [] });
    await wrong();
    const atThree = await flagged();
    expect(atThree.flagged).toHaveLength(1);
    expect(atThree.flagged[0]).toEqual({
      ip: STRANGER,
      strikes: 3,
      firstStrikeAt: expect.any(String),
      lastStrikeAt: expect.any(String),
    });
  });

  it("refuses claims the record will not carry — and records nothing for them", async () => {
    const { registry, values } = createRegistry();
    const bad = [
      { ip: "unknown", nameTried: "Zeus", outcome: "wrong", door: null },
      { ip: IP, nameTried: "", outcome: "wrong", door: null },
      { ip: IP, nameTried: "Zeus", outcome: "opened", door: null }, // opened with no door
      { ip: IP, nameTried: "Zeus", outcome: "wrong", door: "operator" }, // wrong, yet a door
      { ip: IP, nameTried: "Zeus", outcome: "sideways", door: null },
    ];
    for (const body of bad) {
      const response = await registry.fetch(registryRequest("/door-attempt", body));
      expect(response.status).toBe(400);
    }
    expect(values.has("gate-name-attempts")).toBe(false);
    expect(values.has("door-strikes")).toBe(false);
  });
});
