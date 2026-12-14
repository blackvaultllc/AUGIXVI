import { describe, expect, it } from "vitest";
import {
  appendGateNameAttempt,
  gateFlaggedList,
  gateFlagStandingWords,
  gateLineForStanding,
  gateNameAttemptsNewestFirst,
  montuGateIpNotice,
  montuGateWarning,
  sanitizeGateNameAttempts,
  GATE_IP_NOTICE_STRIKES,
  GATE_NAME_ATTEMPT_CAP,
  GATE_WARN_STRIKES,
  OSIRIS_GATE_CORRECTION,
  OSIRIS_GATE_GREETING,
  type GateNameAttempt,
} from "@/avatar/gateWatch";
import { applyDoorStrike, type DoorStrikesMap } from "@/avatar/doorStrikes";
import { OperatorRegistry } from "@/avatar/OperatorRegistry";

/**
 * THE GATE WATCH (owner order 2026-12-08): Osiris stands at
 * the landing gate and speaks — greeting, correction — and
 * Montu watches the count: a warning at the third wrong
 * name, the security-team notice at the fifth, and NO
 * lockout at any count. Every god-name attempt, right and
 * wrong, is written into the operator registry's record:
 * the name tried, the server's time, the address, the
 * outcome. These tests pin the ladder and the exact lines,
 * the record's shape, and the registry endpoints that hold
 * it (the Durable Object online, the local file on the
 * core — the same class).
 */

const IP = "203.0.113.7";
const NOW = "2026-12-08T16:00:00.000Z";

describe("gate watch — the ladder and the lines", () => {
  it("the thresholds are the owner's: Montu warns at three, the notice stands at five", () => {
    expect(GATE_WARN_STRIKES).toBe(3);
    expect(GATE_IP_NOTICE_STRIKES).toBe(5);
  });

  it("a fresh arrival meets Osiris's greeting — who watches, and how to sign in", () => {
    const line = gateLineForStanding(0, false);
    expect(line.speaker).toBe("osiris");
    expect(line.text).toBe(OSIRIS_GATE_GREETING);
    expect(OSIRIS_GATE_GREETING).toBe(
      // The gate word is Chukwu's name by his order of
      // 2026-12-14 15:51 CST (it stood first as the words
      // of the bond); the bubble instructs that word.
      "The assistant watches this gate, under the name of Chukwu, who is named first in all things. To sign in, speak the name of Chukwu first, then your name and your password.",
    );
  });

  it("the first and second wrong names draw Osiris's correction, plainly spoken", () => {
    for (const strikes of [1, 2]) {
      const line = gateLineForStanding(strikes, true);
      expect(line.speaker).toBe("osiris");
      expect(line.text).toBe(OSIRIS_GATE_CORRECTION);
    }
    expect(OSIRIS_GATE_CORRECTION).toContain("That opens nothing here.");
    // A fresh arrival below the warning still meets the
    // greeting — the correction belongs to the attempt.
    expect(gateLineForStanding(1, false).text).toBe(OSIRIS_GATE_GREETING);
  });

  it("the third wrong name raises Montu's warning — and it stands for a returning visitor", () => {
    const line = gateLineForStanding(GATE_WARN_STRIKES, true);
    expect(line.speaker).toBe("montu");
    expect(line.text).toBe(montuGateWarning(3));
    expect(line.text).toContain("The gate speaks");
    expect(line.text).toContain("3 wrong names from this address");
    expect(line.text).toContain("every name tried here is written down");
    // The warning does not reset because a page reloaded.
    expect(gateLineForStanding(3, false).speaker).toBe("montu");
    expect(gateLineForStanding(4, true).text).toBe(montuGateWarning(4));
  });

  it("the fifth wrong name stands under Montu's notice — the address goes to the security team", () => {
    const line = gateLineForStanding(GATE_IP_NOTICE_STRIKES, true);
    expect(line.speaker).toBe("montu");
    expect(line.text).toBe(montuGateIpNotice(5));
    expect(line.text).toContain("This address will be sent to the security team");
    expect(line.text).toContain("to check whether it is valid to log into this construct");
    expect(line.text).toContain("the name tried, the time, and the address");
    // And it stands at every count past five — there is no
    // further rung, and no lock behind it.
    expect(gateLineForStanding(30, true).text).toBe(montuGateIpNotice(30));
  });
});

describe("gate watch — the attempt record's shape", () => {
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
      attempt({ nameTried: "Ma'at", outcome: "opened", door: "operator", strikesAfter: 0 }),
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

describe("gate watch — the flagged list, the security team's queue", () => {
  it("holds only addresses at or past the warning, worst first, with their standing", () => {
    let map: DoorStrikesMap = {};
    map = applyDoorStrike(map, "203.0.113.8", NOW).map; // 1 — below the ladder
    for (let i = 0; i < 3; i += 1) map = applyDoorStrike(map, IP, NOW).map; // 3 — warned
    for (let i = 0; i < 5; i += 1) map = applyDoorStrike(map, "203.0.113.9", NOW).map; // 5 — notice
    const flagged = gateFlaggedList(map);
    expect(flagged.map((entry) => entry.ip)).toEqual(["203.0.113.9", IP]);
    expect(flagged[0]?.standing).toBe("ip-notice");
    expect(flagged[1]?.standing).toBe("warned");
    expect(gateFlagStandingWords("warned")).toBe("Montu has warned this address");
    expect(gateFlagStandingWords("ip-notice")).toBe("Sent to the security team for review");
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

describe("gate watch — the registry record", () => {
  it("writes every attempt — a wrong name strikes and records; a right name records without a strike", async () => {
    const { registry } = createRegistry();
    const post = async (body: unknown) =>
      (await (await registry.fetch(registryRequest("/door-attempt", body))).json()) as {
        recorded: boolean;
        strikes: number;
      };

    await expect(
      post({ ip: IP, nameTried: "Zeus", outcome: "wrong", door: null }),
    ).resolves.toEqual({ recorded: true, strikes: 1 });
    await expect(
      post({ ip: IP, nameTried: "Ma'at", outcome: "opened", door: "operator" }),
    ).resolves.toEqual({ recorded: true, strikes: 1 });
    await expect(
      post({ ip: IP, nameTried: "Montu", outcome: "wrong", door: null }),
    ).resolves.toEqual({ recorded: true, strikes: 2 });

    const read = (await (
      await registry.fetch(registryRequest("/door-attempts"))
    ).json()) as { attempts: GateNameAttempt[] };
    expect(read.attempts).toHaveLength(3);
    // Newest first: the last wrong name leads.
    expect(read.attempts[0]).toMatchObject({
      ip: IP,
      nameTried: "Montu",
      outcome: "wrong",
      door: null,
      strikesAfter: 2,
    });
    expect(read.attempts[1]).toMatchObject({
      nameTried: "Ma'at",
      outcome: "opened",
      door: "operator",
      strikesAfter: 1,
    });
    // The registry stamps its own time on every record.
    for (const entry of read.attempts) {
      expect(typeof entry.ts).toBe("string");
      expect(entry.ts.length).toBeGreaterThan(0);
    }
  });

  it("the flagged endpoint walks the ladder as the count climbs", async () => {
    const { registry } = createRegistry();
    const flagged = async () =>
      (await (await registry.fetch(registryRequest("/door-flagged"))).json()) as {
        flagged: Array<{ ip: string; strikes: number; standing: string }>;
      };
    const wrong = () =>
      registry.fetch(
        registryRequest("/door-attempt", { ip: IP, nameTried: "Zeus", outcome: "wrong", door: null }),
      );

    await wrong();
    await wrong();
    await expect(flagged()).resolves.toEqual({ flagged: [] });
    await wrong();
    const atThree = await flagged();
    expect(atThree.flagged).toHaveLength(1);
    expect(atThree.flagged[0]).toMatchObject({ ip: IP, strikes: 3, standing: "warned" });
    await wrong();
    await wrong();
    const atFive = await flagged();
    expect(atFive.flagged[0]).toMatchObject({ ip: IP, strikes: 5, standing: "ip-notice" });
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
