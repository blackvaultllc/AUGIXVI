import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  bridgeTokenMatches,
  getCoreBridgeConfig,
  parseRelayRecordsView,
  relayAppendCoreRecords,
  relayReadCoreRecords,
} from "@/avatar/coreBridge.server";
import type { CoreRecord } from "@/avatar/coreMemory";

const exchange: CoreRecord = {
  kind: "exchange",
  id: "ex-1",
  at: "2026-12-06T16:00:00.000Z",
  surface: "phone",
  question: "status?",
  answer: "online",
  provider: "Ollama",
};

const fact: CoreRecord = {
  kind: "fact",
  id: "fact-1",
  at: "2026-12-06T16:00:00.000Z",
  category: "identity",
  content: "The operator is King Zero.",
  sourceExchangeId: "ex-1",
};

describe("parseRelayRecordsView", () => {
  it("accepts an authorized, available answer and keeps only real records", () => {
    const view = parseRelayRecordsView({
      authorized: true,
      available: true,
      records: [exchange, fact, { kind: "exchange" }, "junk", null],
    });
    expect(view).toEqual({ available: true, records: [exchange, fact] });
  });

  it("refuses unauthorized, unavailable, or malformed answers wholesale", () => {
    expect(parseRelayRecordsView({ authorized: false, available: false, records: [] })).toBeNull();
    expect(parseRelayRecordsView({ authorized: true, available: false, records: [] })).toBeNull();
    expect(parseRelayRecordsView({ authorized: true, available: true, records: "nope" })).toBeNull();
    expect(parseRelayRecordsView(null)).toBeNull();
    expect(parseRelayRecordsView("records")).toBeNull();
  });
});

describe("bridge configuration + token", () => {
  beforeEach(() => {
    process.env["CORE_BRIDGE_URL"] = "https://core.example.test/";
    process.env["CORE_BRIDGE_TOKEN"] = "test-bridge-token";
  });
  afterEach(() => {
    delete process.env["CORE_BRIDGE_URL"];
    delete process.env["CORE_BRIDGE_TOKEN"];
  });

  it("reads the config from the server env and trims the URL", () => {
    expect(getCoreBridgeConfig()).toEqual({
      url: "https://core.example.test",
      token: "test-bridge-token",
    });
  });

  it("matches only the exact bridge token", () => {
    expect(bridgeTokenMatches("test-bridge-token")).toBe(true);
    expect(bridgeTokenMatches("test-bridge-tokem")).toBe(false);
    expect(bridgeTokenMatches("short")).toBe(false);
    expect(bridgeTokenMatches(null)).toBe(false);
    expect(bridgeTokenMatches(undefined)).toBe(false);
  });

  it("is unarmed and unconfigured when the env is absent", () => {
    delete process.env["CORE_BRIDGE_URL"];
    delete process.env["CORE_BRIDGE_TOKEN"];
    expect(getCoreBridgeConfig()).toBeNull();
    expect(bridgeTokenMatches("test-bridge-token")).toBe(false);
  });
});

describe("relay client", () => {
  beforeEach(() => {
    process.env["CORE_BRIDGE_URL"] = "https://core.example.test";
    process.env["CORE_BRIDGE_TOKEN"] = "test-bridge-token";
  });
  afterEach(() => {
    delete process.env["CORE_BRIDGE_URL"];
    delete process.env["CORE_BRIDGE_TOKEN"];
  });

  it("reads records through the bridge, presenting the token header", async () => {
    const fetchFn = vi.fn(async (_url: string, _init?: RequestInit) => ({
      ok: true,
      json: async () => ({ authorized: true, available: true, records: [exchange] }),
    })) as unknown as typeof fetch;
    const view = await relayReadCoreRecords("operator-token", fetchFn);
    expect(view).toEqual({ available: true, records: [exchange] });
    const [url, init] = (fetchFn as unknown as ReturnType<typeof vi.fn>).mock.calls[0] as [
      string,
      RequestInit,
    ];
    expect(url).toBe("https://core.example.test/api/core-bridge/records");
    expect((init.headers as Record<string, string>)["x-core-bridge-token"]).toBe(
      "test-bridge-token",
    );
    expect(JSON.parse(init.body as string)).toEqual({ accessToken: "operator-token" });
  });

  it("returns null when the bridge refuses or cannot answer", async () => {
    const refused = vi.fn(async () => ({
      ok: false,
      json: async () => ({}),
    })) as unknown as typeof fetch;
    await expect(relayReadCoreRecords("operator-token", refused)).resolves.toBeNull();
    const down = vi.fn(async () => {
      throw new Error("tunnel down");
    }) as unknown as typeof fetch;
    await expect(relayReadCoreRecords("operator-token", down)).resolves.toBeNull();
  });

  it("appends only on the home core's written word", async () => {
    const written = vi.fn(async () => ({
      ok: true,
      json: async () => ({ authorized: true, available: true, written: true }),
    })) as unknown as typeof fetch;
    await expect(relayAppendCoreRecords("operator-token", [exchange], written)).resolves.toBe(
      true,
    );
    const notWritten = vi.fn(async () => ({
      ok: true,
      json: async () => ({ authorized: true, available: true, written: false }),
    })) as unknown as typeof fetch;
    await expect(relayAppendCoreRecords("operator-token", [exchange], notWritten)).resolves.toBe(
      false,
    );
    await expect(relayAppendCoreRecords("operator-token", [], written)).resolves.toBe(false);
  });
});
