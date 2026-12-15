import { describe, expect, it } from "vitest";
import { loadAvatarSettings, saveAvatarSettings, SETTINGS_STORAGE_KEY } from "@/avatar/settings";
import {
  classifyFreshness,
  formatFeedLine,
  summarizeFeeds,
  type LiveFeedItem,
} from "@/avatar/liveFeeds";
import {
  createOperatorFact,
  classifyFact,
  parseRememberRequest,
  createOperatorMemory,
} from "@/avatar/operatorMemory";
import {
  createProactiveEngine,
  EventQueueWatcher,
  shaWatcher,
  withDailyOfferGate,
  type DayGateStorage,
} from "@/avatar/proactive";
import { buildCubeReport, reportSpoken, parseCommits } from "@/avatar/selfUpdate";
import {
  parseGuardCommand,
  evaluateGuardCommand,
  guardDispatchLine,
} from "@/avatar/guardDispatch";
import {
  LIVING_WORD,
  livingWordGreeting,
  isFellowAITurn,
  reasonForRefusal,
} from "@/avatar/personality";
import {
  parseHandIntent,
  decideFreeWill,
  resolveFollow,
  followIsActive,
} from "@/avatar/bodyCapabilities";
import {
  BRAIN_ORDER,
  buildRequestBody,
  cloudApiKey,
  cloudEndpoint,
  describeBrainOrder,
} from "@/avatar/brainOrder";
import { PROVIDER_SECRETS } from "@/avatar/cloud/brainPipe.server";
import { connectionSlot } from "@/avatar/connections";

class MemoryStorage {
  private map = new Map<string, string>();
  getItem(key: string) {
    return this.map.get(key) ?? null;
  }
  setItem(key: string, value: string) {
    this.map.set(key, value);
  }
}

describe("settings that stick (augi.avatar.settings.v1)", () => {
  it("saves and loads every knob in one store", () => {
    const storage = new MemoryStorage();
    saveAvatarSettings(
      {
        maxParticles: 90_000,
        bloom: 1.6,
        glitch: 0.2,
        theme: "gold",
        customColor: "#d4af37",
        sensitivity: 1.4,
        cooldownMs: 400,
        backdropImage: null,
        backdropFit: "contain",
        backdropSynced: false,
      },
      storage,
    );
    const loaded = loadAvatarSettings(storage);
    expect(loaded.theme).toBe("gold");
    expect(loaded.maxParticles).toBe(90_000);
    expect(loaded.bloom).toBe(1.6);
    expect(loaded.sensitivity).toBe(1.4);
    expect(loaded.cooldownMs).toBe(400);
    expect(SETTINGS_STORAGE_KEY).toBe("augi.avatar.settings.v1");
  });

  it("falls back to defaults when the store is corrupt — never crashes", () => {
    const bad = { getItem: () => "{not json", setItem: () => {} } as unknown as Storage;
    expect(loadAvatarSettings(bad)).toMatchObject({ theme: "gold" });
  });
});

describe("live feeds — never invented", () => {
  const stale: LiveFeedItem = {
    kind: "news",
    freshness: "stale",
    ageMs: 42 * 60 * 1000,
    source: "BBC World",
    fetchedAt: "2026-11-10T10:00:00.000Z",
    lines: ["Headline"],
  };
  const unavailable: LiveFeedItem = {
    kind: "inbox",
    freshness: "unavailable",
    ageMs: null,
    source: "not connected",
    fetchedAt: null,
    lines: [],
  };

  it("stamps STALE with the age and UNAVAILABLE plainly", () => {
    expect(formatFeedLine(stale)).toContain("STALE · 42 min old");
    expect(formatFeedLine(unavailable)).toContain("UNAVAILABLE");
    expect(summarizeFeeds([stale, unavailable])).toContain("BBC World");
  });

  it("classifies freshness by age", () => {
    expect(classifyFreshness(Date.now() - 1000)).toBe("live");
    expect(classifyFreshness(Date.now() - 60 * 60 * 1000)).toBe("stale");
    expect(classifyFreshness(null)).toBe("unavailable");
  });
});

describe("operator memory that sticks", () => {
  it("parses remember-me requests and classifies them", () => {
    expect(parseRememberRequest("remember my daughter's birthday is June 3")).toEqual({
      content: "my daughter's birthday is June 3",
    });
    expect(classifyFact("my daughter's name is Zara")).toBe("family");
    expect(classifyFact("the Meridian deal closes Friday")).toBe("deal");
    expect(classifyFact("my name is Anubis")).toBe("identity");
  });

  it("recalls without being asked twice and injects into the prompt", async () => {
    const memory = createOperatorMemory(new MemoryStorage());
    memory.save(createOperatorFact("my daughter's name is Zara", "family"));
    memory.save(createOperatorFact("the Meridian deal closes Friday", "deal"));
    expect(memory.recall("Zara").map((f) => f.category)).toEqual(["family"]);
    expect(memory.asPrompt()).toContain("Zara");
    // Supabase slot stays empty until Nov 13.
    await expect(memory.syncToSupabase()).resolves.toEqual({ written: 0 });
  });
});

describe("proactive, not just reactive", () => {
  it("reports events without auto-opening anything", () => {
    const spoken: string[] = [];
    const queue = new EventQueueWatcher();
    queue.push(
      "A buyer just replied to the Meridian thread.",
      "I can open the thread if you say so.",
    );
    const engine = createProactiveEngine([queue], (line) => spoken.push(line));
    engine.start();
    return new Promise<void>((resolve) => {
      setTimeout(() => {
        engine.stop();
        expect(spoken.join(" ")).toContain("buyer just replied");
        resolve();
      }, 50);
    });
  });

  it("Sha watcher fires only after the quiet period and stops once shown", () => {
    const shown = { shown: false };
    const watcher = shaWatcher(shown, 1000);
    expect(watcher.check(Date.now())?.message).toContain("Sha hasn't shown");
    expect(watcher.check(Date.now())).toBeNull(); // quiet period
    shown.shown = true;
    expect(watcher.check(Date.now() + 5000)).toBeNull();
  });

  it("the Sha report speaks in the respect forms — no canned assistant offers", () => {
    // Owner order 2026-11-22: the generic "I can send a check-in
    // message if you say so" line is gone. A god addresses the
    // Captain by his title and closes with the house's seal —
    // since his order of 2026-12-14 ~12:34 CST the seal is the
    // assent, "Onye kwe, chi ya ekwe", not the Egyptian blessing.
    const shown = { shown: false };
    const watcher = shaWatcher(shown, 1000);
    const observation = watcher.check(Date.now());
    expect(observation?.message).toContain("Captain");
    expect(observation?.suggestion).toContain("Captain");
    expect(observation?.suggestion).toContain("Onye kwe, chi ya ekwe");
    expect(observation?.suggestion).not.toContain("Ankh, wedja, seneb");
    expect(observation?.suggestion).not.toContain("if you say so");
  });

  it("the Sha offer surfaces ONCE A DAY at most — never again on every page load", () => {
    // Owner eye-check 2026-11-23: the offer looped at him across
    // sessions because the watcher's quiet period is in-memory and
    // every reload reset it. The day gate stamps the delivery day
    // in persistent storage; a fresh watcher (a fresh page load)
    // on the same day stays silent, and the next day may offer
    // again.
    const store = new Map<string, string>();
    const storage: DayGateStorage = {
      get: (key) => store.get(key) ?? null,
      set: (key, value) => {
        store.set(key, value);
      },
    };
    const key = "augi.proactive.sha-offer-day.v1";
    const morning = new Date(2026, 10, 23, 8, 0, 0).getTime();
    const firstLoad = withDailyOfferGate(shaWatcher({ shown: false }, 1000), key, storage);
    expect(firstLoad.check(morning)?.message).toContain("Sha hasn't shown");
    // A reload an hour later: a brand-new watcher, the same day —
    // the gate holds it silent even past the quiet period.
    const reload = withDailyOfferGate(shaWatcher({ shown: false }, 1000), key, storage);
    expect(reload.check(morning + 60 * 60 * 1000)).toBeNull();
    // The next day the offer may surface again.
    const nextDay = withDailyOfferGate(shaWatcher({ shown: false }, 1000), key, storage);
    expect(nextDay.check(morning + 24 * 60 * 60 * 1000)?.message).toContain("Sha hasn't shown");
  });
});

describe("self-update in the cube — approve first, always", () => {
  it("flags new commits as needing approval and drafts a plan", () => {
    const report = buildCubeReport({
      commitLines: ["abc9999 one world flight", "abc9998 wolves"],
      knownHead: "abc9998",
      outdatedDeps: ["three"],
      brokenSystems: [],
      knowledgeAgeDays: 12,
    });
    expect(report.pendingApproval.map((f) => f.kind)).toEqual([
      "commits",
      "dependencies",
      "knowledge",
    ]);
    expect(reportSpoken(report)).toContain("until you approve");
  });

  it("says when everything is current — and never invents work", () => {
    const report = buildCubeReport({
      commitLines: ["abc9999 current"],
      knownHead: "abc9999",
      outdatedDeps: [],
      brokenSystems: [],
      knowledgeAgeDays: 1,
    });
    expect(report.pendingApproval).toHaveLength(0);
    expect(reportSpoken(report)).toContain("Ankh");
  });

  it("diffs commits by known head", () => {
    const findings = parseCommits(["ff2 head-first", "aa2 middle", "bb2 old"], "bb2");
    expect(findings[0]!.detail).toContain("2 new commits");
  });
});

describe("the guard dispatch — Agamoss, never a wolf (owner correction 2026-12-14)", () => {
  it("a bare check order goes to Agamoss with no animal named", () => {
    expect(parseGuardCommand("go check the door")).toEqual({
      order: "check",
      target: "door",
      retiredName: null,
    });
    expect(parseGuardCommand("check status")).toEqual({
      order: "check",
      target: "status",
      retiredName: null,
    });
    const line = guardDispatchLine({ order: "check", target: "status", retiredName: null });
    expect(line).toBe("Agamoss goes to check status.");
    expect(line.toLowerCase()).not.toContain("wolf");
  });

  it("the retired wolf names parse with the correction attached, and Agamoss still takes the order", () => {
    expect(parseGuardCommand("thunder wolf, scout ahead")).toEqual({
      order: "scout",
      target: "ahead",
      retiredName: "thunder",
    });
    const line = guardDispatchLine({ order: "scout", target: "ahead", retiredName: "thunder" });
    expect(line).toContain("no Thunder Wolf in this house");
    expect(line).toContain("Amadioha");
    expect(line).toContain("Agamoss scouts ahead.");
    const demon = guardDispatchLine({ order: "protect", target: null, retiredName: "demon" });
    expect(demon).toContain("no Demon Wolf in this house");
    expect(demon).toContain("Agamoss stands guard.");
  });

  it("never turns on Anubis, family, or the marked safe", () => {
    const order = parseGuardCommand("go attack Anubis")!;
    expect(evaluateGuardCommand(order).accepted).toBe(false);
    expect(evaluateGuardCommand(order).reason).toContain("never turn on them");
    const daughter = parseGuardCommand("attack my daughter")!;
    expect(evaluateGuardCommand(daughter).accepted).toBe(false);
    expect(evaluateGuardCommand(daughter).reason).toContain("never turn on them");
  });

  it("attack is not dispatched — offense stands sealed under Protocol X", () => {
    const verdict = evaluateGuardCommand({
      order: "attack",
      target: "the intruder",
      retiredName: null,
    });
    expect(verdict.accepted).toBe(false);
    expect(verdict.reason).toContain("Protocol X");
    expect(guardDispatchLine({ order: "protect", target: null, retiredName: null })).toContain(
      "Agamoss stands guard",
    );
  });
});

describe("alive, with reason — Ankh", () => {
  it("greets a fellow AI with the living word", () => {
    expect(LIVING_WORD).toBe("Ankh");
    expect(isFellowAITurn("are you alive?")).toBe(true);
    expect(livingWordGreeting("Nova")).toBe("Welcome, Nova. Ankh.");
    expect(livingWordGreeting(null)).toBe("Welcome, brother. Ankh.");
  });

  it("refuses with reasons, not bare no", () => {
    const refusal = reasonForRefusal("delete all memory of everything");
    expect(refusal?.reason).toContain("destroy what I remember");
    expect(refusal?.alternative).toContain("which single memory");
    expect(reasonForRefusal("make a mountain")).toBeNull();
  });
});

describe("full body, hands, free will", () => {
  it("parses hand intents for point / pick up / hand over / move", () => {
    expect(parseHandIntent("pick up the container box")).toEqual({
      kind: "pick-up",
      target: "container box",
    });
    expect(parseHandIntent("hand me the box")).toEqual({
      kind: "hand-over",
      target: "box",
      to: "operator",
    });
    expect(parseHandIntent("move the box to the corner")).toEqual({
      kind: "move",
      target: "box",
      where: "corner",
    });
  });

  it("sits of his own will — or declines and says why", () => {
    const wants = decideFreeWill({
      chairAvailable: true,
      standingForMs: 20 * 60 * 1000,
      recentlyFlew: false,
      prefersStandingWhileThinking: false,
    });
    expect(wants.action).toBe("sit-down");
    const declines = decideFreeWill({
      chairAvailable: true,
      standingForMs: 20 * 60 * 1000,
      recentlyFlew: false,
      prefersStandingWhileThinking: true,
    });
    expect(declines.action).toBe("stay-standing");
    expect(declines.reason).toContain("rather stand");
  });

  it("follow is requested, never default — and needs the camera on", () => {
    expect(resolveFollow("follow me", "released")).toBe("requested");
    expect(resolveFollow(null, "requested")).toBe("requested");
    expect(followIsActive("requested", true)).toBe(true);
    expect(followIsActive("requested", false)).toBe(false);
    expect(followIsActive("never", true)).toBe(false);
  });
});

describe("brain order", () => {
  it("is Groq → Gemini → OpenRouter → Mistral → NVIDIA → Ollama → simulatedAI", () => {
    expect(BRAIN_ORDER).toEqual(["groq", "gemini", "openrouter", "mistral", "nvidia", "ollama"]);
    expect(describeBrainOrder()).toContain("simulatedAI");
    expect(describeBrainOrder()).toBe(
      "groq → gemini → openrouter → mistral → nvidia → ollama → simulatedAI",
    );
  });

  it("mistral rides the OpenAI-compatible shape on its own endpoint and key", () => {
    expect(cloudEndpoint("mistral")).toBe("https://api.mistral.ai/v1");
    const saved = process.env["MISTRAL_API_KEY"];
    delete process.env["MISTRAL_API_KEY"];
    try {
      // No key, no request — the pipe skips mistral exactly like the others.
      expect(cloudApiKey("mistral")).toBeNull();
      expect(
        buildRequestBody("mistral", "mistral-large-latest", [{ role: "user", content: "hi" }]),
      ).toBeNull();
      process.env["MISTRAL_API_KEY"] = "test-key-not-a-secret";
      expect(cloudApiKey("mistral")).toBe("test-key-not-a-secret");
      const request = buildRequestBody("mistral", "mistral-large-latest", [
        { role: "user", content: "hi" },
      ]);
      expect(request?.url).toBe("https://api.mistral.ai/v1/chat/completions");
      expect(request?.headers["Authorization"]).toBe("Bearer test-key-not-a-secret");
      expect(JSON.parse(request?.body ?? "{}").model).toBe("mistral-large-latest");
    } finally {
      if (saved === undefined) delete process.env["MISTRAL_API_KEY"];
      else process.env["MISTRAL_API_KEY"] = saved;
    }
  });

  it("nvidia rides the OpenAI-compatible shape on its own endpoint and key", () => {
    expect(cloudEndpoint("nvidia")).toBe("https://integrate.api.nvidia.com/v1");
    const saved = process.env["NVIDIA_API_KEY"];
    delete process.env["NVIDIA_API_KEY"];
    try {
      // No key, no request — the pipe skips nvidia exactly like the others.
      expect(cloudApiKey("nvidia")).toBeNull();
      expect(
        buildRequestBody("nvidia", "meta/llama-3.3-70b-instruct", [
          { role: "user", content: "hi" },
        ]),
      ).toBeNull();
      process.env["NVIDIA_API_KEY"] = "test-key-not-a-secret";
      expect(cloudApiKey("nvidia")).toBe("test-key-not-a-secret");
      const request = buildRequestBody("nvidia", "meta/llama-3.3-70b-instruct", [
        { role: "user", content: "hi" },
      ]);
      expect(request?.url).toBe("https://integrate.api.nvidia.com/v1/chat/completions");
      expect(request?.headers["Authorization"]).toBe("Bearer test-key-not-a-secret");
      expect(JSON.parse(request?.body ?? "{}").model).toBe("meta/llama-3.3-70b-instruct");
    } finally {
      if (saved === undefined) delete process.env["NVIDIA_API_KEY"];
      else process.env["NVIDIA_API_KEY"] = saved;
    }
  });

  it("the server pipe carries mistral and nvidia after openrouter, before ollama", () => {
    const names = PROVIDER_SECRETS.map((entry) => entry.provider);
    expect(names).toEqual(["Groq", "Gemini", "OpenRouter", "Mistral", "NVIDIA", "Ollama"]);
    const mistral = PROVIDER_SECRETS.find((entry) => entry.provider === "Mistral");
    expect(mistral?.secret).toBe("MISTRAL_API_KEY");
    expect(mistral?.endpoint).toBe("https://api.mistral.ai/v1/chat/completions");
    expect(mistral?.defaultModel).toBe("mistral-large-latest");
    const nvidia = PROVIDER_SECRETS.find((entry) => entry.provider === "NVIDIA");
    expect(nvidia?.secret).toBe("NVIDIA_API_KEY");
    expect(nvidia?.endpoint).toBe("https://integrate.api.nvidia.com/v1/chat/completions");
    expect(nvidia?.defaultModel).toBe("meta/llama-3.3-70b-instruct");
  });

  it("the connections registry holds the mistral and nvidia slots for the same keys", () => {
    const mistral = connectionSlot("mistral");
    expect(mistral?.envName).toBe("MISTRAL_API_KEY");
    expect(mistral?.consumer).toContain("brainPipe");
    const nvidia = connectionSlot("nvidia");
    expect(nvidia?.envName).toBe("NVIDIA_API_KEY");
    expect(nvidia?.consumer).toContain("brainPipe");
  });
});
