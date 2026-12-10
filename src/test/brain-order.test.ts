import { describe, expect, it } from "vitest";
import {
  BRAIN_ORDER,
  OLLAMA_BRIDGE_PROBE_TIMEOUT_MS,
  OLLAMA_BRIDGE_TIMEOUT_MS,
  OLLAMA_LOCAL_PROBE_TIMEOUT_MS,
  OLLAMA_LOCAL_TIMEOUT_MS,
  RECALL_ROAD_TIMEOUT_MS,
  isLoopbackBrainUrl,
  ollamaProbeTimeoutForUrl,
  ollamaTimeoutForUrl,
  settleWithin,
} from "@/avatar/brainOrder";

/**
 * THE DEAD-BRIDGE LAW (owner field report 2026-12-09 ~20:13 CST):
 * the standing brain order is keys first — Groq → Gemini →
 * OpenRouter → Mistral → NVIDIA — and Ollama, the home core, LAST
 * as the fallback. He had turned the main PC off, so a home core
 * that is unreachable must never stall or swallow a reply: the
 * bridged Ollama attempt is capped short, and the recall road that
 * crosses the bridge before the provider loop is capped shorter
 * still. On the core machine itself (loopback) the full local
 * budgets stand untouched — a cold home 8B needs them.
 */
describe("the standing brain order", () => {
  it("runs the keys first and Ollama last", () => {
    expect([...BRAIN_ORDER]).toEqual([
      "groq",
      "gemini",
      "openrouter",
      "mistral",
      "nvidia",
      "ollama",
    ]);
  });
});

describe("the dead-bridge caps", () => {
  it("gives a loopback home core the full local chat budget", () => {
    expect(ollamaTimeoutForUrl("http://localhost:11434/api/chat")).toBe(OLLAMA_LOCAL_TIMEOUT_MS);
    expect(ollamaTimeoutForUrl("http://127.0.0.1:11434/api/chat")).toBe(OLLAMA_LOCAL_TIMEOUT_MS);
    expect(OLLAMA_LOCAL_TIMEOUT_MS).toBe(90_000);
  });

  it("caps a bridged home core short, so a powered-off PC can never hold a reply", () => {
    expect(ollamaTimeoutForUrl("https://parrot.tailc08cb4.ts.net/api/core-bridge/ollama/api/chat")).toBe(
      OLLAMA_BRIDGE_TIMEOUT_MS,
    );
    expect(OLLAMA_BRIDGE_TIMEOUT_MS).toBeLessThanOrEqual(20_000);
    expect(OLLAMA_BRIDGE_TIMEOUT_MS).toBeLessThan(OLLAMA_LOCAL_TIMEOUT_MS);
  });

  it("caps the bridged status probe shorter than the local one", () => {
    expect(ollamaProbeTimeoutForUrl("http://localhost:11434/api/chat")).toBe(
      OLLAMA_LOCAL_PROBE_TIMEOUT_MS,
    );
    expect(ollamaProbeTimeoutForUrl("https://parrot.tailc08cb4.ts.net/api/chat")).toBe(
      OLLAMA_BRIDGE_PROBE_TIMEOUT_MS,
    );
    expect(OLLAMA_BRIDGE_PROBE_TIMEOUT_MS).toBeLessThan(OLLAMA_LOCAL_PROBE_TIMEOUT_MS);
  });

  it("treats only loopback addresses as local", () => {
    expect(isLoopbackBrainUrl("http://localhost:11434")).toBe(true);
    expect(isLoopbackBrainUrl("http://192.168.12.229:11434")).toBe(false);
    expect(isLoopbackBrainUrl("not a url")).toBe(false);
  });

  it("caps the recall road below the bridge relay's own 15s timeout", () => {
    expect(RECALL_ROAD_TIMEOUT_MS).toBeLessThan(15_000);
  });

  it("settleWithin returns the value when the road answers in time", async () => {
    await expect(settleWithin(Promise.resolve("records"), 50, "")).resolves.toBe("records");
  });

  it("settleWithin returns the fallback when the road never answers — the dead bridge", async () => {
    const never = new Promise<string>(() => {});
    await expect(settleWithin(never, 20, "")).resolves.toBe("");
  });

  it("settleWithin returns the fallback when the road fails", async () => {
    await expect(settleWithin(Promise.reject(new Error("bridge down")), 50, "")).resolves.toBe("");
  });
});
