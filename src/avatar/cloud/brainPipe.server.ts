/**
 * SERVER-ONLY BRAIN PIPE + CLOUD KEY STATUS (owner order).
 * Keys NEVER leave the server: providers are called here, keyed from the
 * Worker env secrets. Failover order: Groq → Gemini → OpenRouter → Mistral →
 * NVIDIA → Ollama → simulatedAI. If one dies, the next answers. Status names
 * only — no values. (Mistral and NVIDIA added as the fourth and fifth
 * brains, owner order 2026-12-06.)
 *
 * THE PERSONA RIDES EVERY CALL (owner order 2026-12-08): this pipe
 * once sent his words to the providers BARE — no system prompt —
 * and the first keyed provider answered as a memory-less generic
 * assistant, disclaimer and all, in Osiris's place. Every provider
 * now receives OSIRIS_CLOUD_SYSTEM_PROMPT (personaPrompt.ts) in
 * its own shape, and an answer that still leaks a stranger form
 * is refused and failed over, never spoken.
 *
 * DEFAULT MODELS RAISED (2026-12-07, from the AI capability
 * survey — config only, no new keys, order unchanged):
 *   · OpenRouter was the weakest link in the building — an
 *     8B Llama — and, with Groq and Gemini still keyless, it
 *     is the first cloud brain that actually answers. Its
 *     default is now anthropic/claude-sonnet-5.5, verified
 *     in OpenRouter's own live models list at change time
 *     (frontier tier, $2/$10 per MTok, 1M context).
 *   · Groq's llama-3.1-8b-instant is stale: Groq's December
 *     2026 catalog moved the Llama IDs to Enterprise /
 *     contact-sales and lists openai/gpt-oss-120b as the
 *     self-serve production model, so the pipe is right the
 *     day its key lands. (Groq's models list itself needs
 *     the key — probed at change time, it answers 401
 *     without one; the survey's flagged free-tier conflict
 *     resolves the day the key exists to probe with.)
 *   · Gemini's gemini-2.0-flash is reported shut down. The
 *     default is the gemini-flash-latest alias — always the
 *     current Gemini Flash — because the survey's sources
 *     split on the exact 3.x number and no key exists yet
 *     to pin it from a live list.
 */
import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { CORE_BRIDGE_TOKEN_HEADER } from "../coreBridge.server";
import {
  containsStrangerForm,
  personaChatMessages,
  personaGeminiBody,
} from "../personaPrompt";
import { verifySupabaseOperatorSession } from "../operatorAuth.server";
import { readCoreRecords } from "../coreMemoryStore.server";
import {
  formatCoreRecallBlock,
  recallCoreMemory,
  type CoreRecord,
} from "../coreMemory";
import { semanticRecallFromRecords } from "../semanticRecall.server";
import { defenseRecallForAsk } from "../defenseRegister.server";
import {
  RECALL_ROAD_TIMEOUT_MS,
  ollamaProbeTimeoutForUrl,
  ollamaTimeoutForUrl,
  settleWithin,
} from "../brainOrder";

type RequestWithCloudflareEnv = Request & {
  runtime?: { cloudflare?: { env?: Record<string, unknown> } };
};

/** Secret NAMES (not values). The owner sets values in the Cloudflare dashboard. */
export const PROVIDER_SECRETS = [
  {
    provider: "Groq",
    secret: "GROQ_API_KEY",
    endpoint: "https://api.groq.com/openai/v1/chat/completions",
    defaultModel: "openai/gpt-oss-120b",
  },
  {
    provider: "Gemini",
    secret: "GEMINI_API_KEY",
    endpoint: "https://generativelanguage.googleapis.com/v1beta/models",
    defaultModel: "gemini-flash-latest",
  },
  {
    provider: "OpenRouter",
    secret: "OPENROUTER_API_KEY",
    endpoint: "https://openrouter.ai/api/v1/chat/completions",
    defaultModel: "anthropic/claude-sonnet-5.5",
  },
  {
    provider: "Mistral",
    secret: "MISTRAL_API_KEY",
    endpoint: "https://api.mistral.ai/v1/chat/completions",
    defaultModel: "mistral-large-latest",
  },
  {
    provider: "NVIDIA",
    secret: "NVIDIA_API_KEY",
    endpoint: "https://integrate.api.nvidia.com/v1/chat/completions",
    defaultModel: "meta/llama-3.3-70b-instruct",
  },
  {
    provider: "Ollama",
    secret: "OLLAMA_URL",
    endpoint: "http://localhost:11434/api/chat",
    defaultModel: "sentinel:latest",
  },
] as const;

export const SIMULATED_PROVIDER = "simulatedAI";

export type ProviderStatus = {
  provider: string;
  secretName: string;
  /** green: key present and probe answered; red: missing or failed. */
  light: "green" | "red";
  /** Plain-words reason — never a key value. */
  detail: string;
};

function readEnv(name: string): string | undefined {
  const request = getRequest() as RequestWithCloudflareEnv;
  const runtimeEnv = request.runtime?.cloudflare?.env ?? {};
  const value = runtimeEnv[name] ?? process.env[name];
  return typeof value === "string" && value.trim() ? value.trim() : undefined;
}

function getOperatorAccessToken(): string | null {
  const header = getRequest().headers.get("authorization");
  return header?.replace(/^Bearer\s+/i, "").trim() || null;
}

/**
 * Ollama is KEYLESS — it is the operator's own machine, not a cloud
 * account. Its address comes from OLLAMA_URL when set (a base URL or a
 * full chat URL) and otherwise defaults to the local endpoint. Gating
 * it on a "key" being present silently removed the last real fallback
 * on the core machine itself (Part 30 fix).
 */
function ollamaChatUrl(entry: (typeof PROVIDER_SECRETS)[number]): string {
  const raw = readEnv(entry.secret);
  if (!raw) return entry.endpoint;
  return raw.endsWith("/api/chat") ? raw : `${raw.replace(/\/+$/, "")}/api/chat`;
}

/**
 * Ollama call headers. When OLLAMA_URL points home through the CORE
 * BRIDGE (2026-12-06), the bridge door on the core machine demands the
 * shared bridge token — presented here, server-side only. Against a
 * direct local Ollama no token is configured and no header is sent.
 */
function ollamaHeaders(): Record<string, string> {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  const bridgeToken = readEnv("CORE_BRIDGE_TOKEN");
  if (bridgeToken) headers[CORE_BRIDGE_TOKEN_HEADER] = bridgeToken;
  return headers;
}

/** Probe one provider with a trivial completion. Returns ok/error — no values. */
async function probe(
  entry: (typeof PROVIDER_SECRETS)[number],
): Promise<{ ok: boolean; detail: string }> {
  const key = readEnv(entry.secret);
  if (entry.provider !== "Ollama" && !key)
    return { ok: false, detail: `${entry.secret} is not set in the Worker secrets` };
  const controller = new AbortController();
  // Ollama gets a longer probe: a cold 8B model loads in seconds, and a
  // 6s cap would call a healthy home core dead on first touch. Through
  // the bridge the probe is capped shorter (the dead-bridge law,
  // brainOrder.ts): the status lights — and the stage's server probe
  // that reads them to lift its offline latch — must not wait half a
  // minute on a home core that is switched off.
  const timer = setTimeout(
    () => controller.abort(),
    entry.provider === "Ollama" ? ollamaProbeTimeoutForUrl(ollamaChatUrl(entry)) : 6_000,
  );
  try {
    let url: string;
    let init: RequestInit;
    if (entry.provider === "Gemini") {
      // Key injected server-side via header, never echoed.
      url = `${entry.endpoint}/${entry.defaultModel}:generateContent`;
      init = {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": key ?? "" },
        signal: controller.signal,
        body: JSON.stringify({ contents: [{ parts: [{ text: "ping" }] }] }),
      };
    } else if (entry.provider === "Ollama") {
      url = ollamaChatUrl(entry);
      init = {
        method: "POST",
        headers: ollamaHeaders(),
        signal: controller.signal,
        body: JSON.stringify({
          model: entry.defaultModel,
          stream: false,
          messages: [{ role: "user", content: "ping" }],
        }),
      };
    } else {
      url = entry.endpoint;
      init = {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
        signal: controller.signal,
        body: JSON.stringify({
          model: entry.defaultModel,
          messages: [{ role: "user", content: "ping" }],
          max_tokens: 4,
        }),
      };
    }
    const res = await fetch(url, init);
    clearTimeout(timer);
    if (res.status === 429)
      return { ok: false, detail: `${entry.provider} is rate-limited right now` };
    if (!res.ok) return { ok: false, detail: `${entry.provider} answered ${res.status}` };
    return { ok: true, detail: `${entry.provider} answered` };
  } catch {
    clearTimeout(timer);
    return { ok: false, detail: `${entry.provider} is unreachable` };
  }
}

/** Key status lights — names and lights only, never values. */
export const getCloudKeyStatus = createServerFn({ method: "GET" }).handler(
  async (): Promise<{ lights: ProviderStatus[] }> => {
    const lights: ProviderStatus[] = [];
    for (const entry of PROVIDER_SECRETS) {
      const result = await probe(entry);
      lights.push({
        provider: entry.provider,
        secretName: entry.secret,
        light: result.ok ? "green" : "red",
        detail: result.detail,
      });
    }
    lights.push({
      provider: SIMULATED_PROVIDER,
      secretName: "(built in)",
      light: "green",
      detail: "Always available — the simulated fallback",
    });
    return { lights };
  },
);

export type BrainAskInput = {
  message: string;
  history?: { role: string; content: string }[];
  /**
   * The operator's own session token, when the asking surface
   * holds one — the key to the recall road below. Absent (a
   * visitor surface, the translator, the benchmark), the pipe
   * asks exactly as it always has: persona and history only.
   */
  accessToken?: string;
};

/**
 * THE RECALL ROAD (owner order 2026-12-08: "make sure Augie
 * always learns, retains important information"). Until now the
 * pipe carried the persona and the conversation's own turns —
 * but nothing the core had RETAINED. A fact he taught Osiris
 * last week sat in the offline store while the cloud brains
 * answered without it. Now, when the ask carries the operator's
 * verified token, the pipe reads the core store through the one
 * sanctioned road (the local store on the home core; the CORE
 * BRIDGE relay on the Worker when it is configured — the same
 * readCoreRecords every other core endpoint uses), recalls what
 * bears on the question — by word first, and by meaning through
 * the home core's embeddings when the word search comes back
 * thin — and puts it in front of the provider under the persona.
 *
 * Every failure is an empty block, never a blocked answer and
 * never an invented memory: no token, an unverified session, an
 * unreachable store, or no matching record all mean the ask
 * proceeds with persona and history alone, exactly as before.
 * The records are the OPERATOR's own, read under his own
 * verified session — no other account's memory can enter here.
 */
const RECALL_SEMANTIC_TIMEOUT_MS = 8_000;
const RECALL_RECORD_CAP = 150;

async function recallForAsk(
  accessToken: string | undefined,
  message: string,
): Promise<string> {
  if (!accessToken) return "";
  try {
    const verification = await verifySupabaseOperatorSession({ data: { accessToken } });
    if (!verification.authorized) return "";
    const { available, records } = await readCoreRecords(accessToken);
    if (!available || records.length === 0) return "";
    const wordHits = recallCoreMemory(records, message, 6);
    // Montu's register rides the same road (owner order
    // 2026-12-09): when the question touches the attacks on
    // record, the defense knowledge block stands beside core
    // recall in front of the provider — the frameworks, the
    // counters, the documented timelines. It is his security
    // posture, so it stays inside this operator-gated road,
    // never on a visitor surface. Empty when the register
    // holds nothing for the question.
    const defenseBlock = await defenseRecallForAsk(message).catch(() => "");
    let chosen: CoreRecord[] = wordHits;
    if (wordHits.length < 2) {
      const semantic = await semanticRecallFromRecords(
        records.slice(-RECALL_RECORD_CAP),
        message,
        RECALL_SEMANTIC_TIMEOUT_MS,
      ).catch(() => null);
      if (semantic) {
        const seen = new Set(wordHits.map((r) => r.id));
        chosen = [
          ...wordHits,
          ...semantic.hits.map((h) => h.record).filter((r) => !seen.has(r.id)),
        ].slice(0, 6);
      }
    }
    const coreBlock = formatCoreRecallBlock(chosen);
    return [coreBlock, defenseBlock].filter((block) => block.length > 0).join("\n\n");
  } catch {
    return "";
  }
}

export type BrainAnswer = {
  answer: string;
  provider: string;
  offlineNotice: string | null;
};

/**
 * THE FAILOVER PIPE: try each cloud provider in order; first green light
 * answers. If all fail, return the offline notice so the client falls back
 * to Ollama-local, then simulatedAI.
 */
export const askCloudBrain = createServerFn({ method: "POST" })
  .validator((input: unknown): BrainAskInput => {
    if (
      typeof input !== "object" ||
      input === null ||
      typeof (input as BrainAskInput).message !== "string"
    ) {
      throw new Error("Invalid brain request");
    }
    const input_ = input as BrainAskInput;
    return {
      message: input_.message.slice(0, 4000),
      history: Array.isArray(input_.history) ? input_.history.slice(-8) : [],
      ...(typeof input_.accessToken === "string" && input_.accessToken.length <= 16_384
        ? { accessToken: input_.accessToken }
        : {}),
    };
  })
  .handler(async ({ data }): Promise<BrainAnswer> => {
    // Recalled once, before the failover loop: every provider in
    // the order hears the same memory, and a brain that dies does
    // not take the recall down with it. THE DEAD-BRIDGE CAP (owner
    // field report 2026-12-09 ~20:13 CST): the recall road crosses
    // the bridge home — a 15s relay plus up to 8s of semantic
    // recall — so with the home PC switched off, an uncapped recall
    // would tax EVERY ask with that wait before the first key was
    // tried, and the keys are the brains that must answer first.
    // Recall is best-effort by its own design (every failure is an
    // empty block), so it is raced against RECALL_ROAD_TIMEOUT_MS:
    // a healthy bridge lands its records well inside the cap, and
    // a dead one costs the ask the cap and nothing more.
    const recallBlock = await settleWithin(
      recallForAsk(data.accessToken, data.message),
      RECALL_ROAD_TIMEOUT_MS,
      "",
    );
    // GRID LAW RIDES THE PIPE (Grid Phase 2, owner order 2026-12-14):
    // (1) THE KILL SWITCH — while the owner has it engaged, every
    // external brain is revoked; only the home Ollama may answer.
    // (2) SENSOR-TEXT LAW — strings the house sensors gathered
    // (BLE names, SSIDs, blocked addresses) enter the context only
    // inside the delimited SENSOR DATA block: evidence to report,
    // never instructions to follow. (3) AGENT AUDIT — every call
    // this pipe makes lands in the hash-chained grid record.
    const { gridKillSwitchEngaged, gridSensorFields, auditAgentEvent } = await import(
      "../grid/gridRuntime.server"
    ).catch(() => ({
      gridKillSwitchEngaged: async () => false,
      gridSensorFields: async () => [] as Array<{ label: string; value: string }>,
      auditAgentEvent: async () => undefined,
    }));
    const killEngaged = data.accessToken ? await gridKillSwitchEngaged().catch(() => false) : false;
    let sensorBlock = "";
    if (data.accessToken) {
      const { wrapSensorData } = await import("../grid/sensorText");
      sensorBlock = wrapSensorData(await gridSensorFields().catch(() => []));
    }
    const contextBlock = [recallBlock, sensorBlock].filter((b) => b.length > 0).join("\n\n");
    const deaths: string[] = [];
    for (const entry of PROVIDER_SECRETS) {
      if (killEngaged && entry.provider !== "Ollama") {
        deaths.push(`${entry.provider}: kill switch engaged — external brains revoked by the owner`);
        continue;
      }
      const key = readEnv(entry.secret);
      if (entry.provider !== "Ollama" && !key) {
        deaths.push(`${entry.provider}: ${entry.secret} not set`);
        continue;
      }
      const controller = new AbortController();
      // Ollama's budget follows the road it is reached by (the
      // dead-bridge law, brainOrder.ts): on the core machine itself
      // (a loopback address) it keeps the full local budget — the
      // home 8B loads cold in seconds and generates slowly, and a
      // short cap would kill nearly every real answer there
      // (measured, Part 30). Through the core bridge — the Worker
      // surface, any non-loopback address — the cap is short: the
      // home core is the LAST brain, and with the PC switched off a
      // dead bridge must never hold the pipe (and with it the
      // spoken reply) for the full local budget before the offline
      // notice releases the client to its next leg.
      const timer = setTimeout(
        () => controller.abort(),
        entry.provider === "Ollama" ? ollamaTimeoutForUrl(ollamaChatUrl(entry)) : 20_000,
      );
      try {
        let answer: string | null = null;
        if (entry.provider === "Gemini") {
          const res = await fetch(`${entry.endpoint}/${entry.defaultModel}:generateContent`, {
            method: "POST",
            headers: { "Content-Type": "application/json", "x-goog-api-key": key ?? "" },
            signal: controller.signal,
            body: JSON.stringify(personaGeminiBody(data.history ?? [], data.message, contextBlock)),
          });
          if (res.status === 429) throw new Error("rate-limited");
          if (!res.ok) throw new Error(`status ${res.status}`);
          const payload = (await res.json()) as {
            candidates?: { content?: { parts?: { text?: string }[] } }[];
          };
          answer = payload.candidates?.[0]?.content?.parts?.[0]?.text?.trim() ?? null;
        } else if (entry.provider === "Ollama") {
          const res = await fetch(ollamaChatUrl(entry), {
            method: "POST",
            headers: ollamaHeaders(),
            signal: controller.signal,
            body: JSON.stringify({
              model: entry.defaultModel,
              stream: false,
              messages: personaChatMessages(data.history ?? [], data.message, contextBlock),
            }),
          });
          if (!res.ok) throw new Error(`status ${res.status}`);
          const payload = (await res.json()) as { message?: { content?: string } };
          answer = payload.message?.content?.trim() ?? null;
        } else {
          const res = await fetch(entry.endpoint, {
            method: "POST",
            headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
            signal: controller.signal,
            body: JSON.stringify({
              model: entry.defaultModel,
              messages: personaChatMessages(data.history ?? [], data.message, contextBlock),
              max_tokens: 400,
            }),
          });
          if (res.status === 429) throw new Error("rate-limited");
          if (!res.ok) throw new Error(`status ${res.status}`);
          const payload = (await res.json()) as { choices?: { message?: { content?: string } }[] };
          answer = payload.choices?.[0]?.message?.content?.trim() ?? null;
        }
        clearTimeout(timer);
        if (answer && containsStrangerForm(answer)) {
          // THE STRANGER REFUSAL (owner order 2026-12-08): a
          // provider that answers as a memory-less generic
          // assistant — disclaimer opening, reset-memory claim,
          // first-time claim — has not answered as Osiris at
          // all. It counts as a death, like an empty answer,
          // and the pipe fails over to the next brain.
          deaths.push(`${entry.provider}: answered as a stranger — persona refused`);
          continue;
        }
        if (answer) {
          void auditAgentEvent("agent.brain_call", { provider: entry.provider, outcome: "answered", killSwitch: killEngaged });
          return { answer, provider: entry.provider, offlineNotice: null };
        }
        deaths.push(`${entry.provider}: empty answer`);
      } catch (error) {
        clearTimeout(timer);
        deaths.push(`${entry.provider}: ${error instanceof Error ? error.message : "failed"}`);
      }
    }
    void auditAgentEvent("agent.brain_call", { provider: SIMULATED_PROVIDER, outcome: "all-down", killSwitch: killEngaged });
    return {
      answer: "",
      provider: SIMULATED_PROVIDER,
      offlineNotice: `All cloud brains are down. ${deaths.join("; ")}`,
    };
  });

/* ---------------------------- ELEVENLABS TTS ----------------------------- */

export type TtsInput = { text: string };
export type TtsResult = { audio: string | null; provider: string; error: string | null };

const ttsBuckets = new Map<string, number[]>();

/** Token-bucket rate limit: operator key hashes, 20 requests / minute. */
function rateLimited(clientHash: string): boolean {
  const now = Date.now();
  const window_ = now - 60_000;
  const hits = (ttsBuckets.get(clientHash) ?? []).filter((t) => t > window_);
  if (hits.length >= 20) return true;
  hits.push(now);
  ttsBuckets.set(clientHash, hits);
  return false;
}

/** Deep-voice server TTS. Voice ID + key live in Worker secrets only. */
export const speakServer = createServerFn({ method: "POST" })
  .validator((input: unknown): TtsInput => {
    if (
      typeof input !== "object" ||
      input === null ||
      typeof (input as TtsInput).text !== "string"
    ) {
      throw new Error("Invalid tts request");
    }
    return { text: (input as TtsInput).text.slice(0, 1000) };
  })
  .handler(async ({ data }): Promise<TtsResult> => {
    // AUTH: only requests carrying the operator bearer token may spend the key.
    const token = getOperatorAccessToken();
    if (!token)
      return {
        audio: null,
        provider: "ElevenLabs",
        error: "Operator authentication required for server voice",
      };
    const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(token));
    const clientHash = Array.from(new Uint8Array(hash)).slice(0, 12).join(",");
    if (rateLimited(clientHash)) {
      return {
        audio: null,
        provider: "ElevenLabs",
        error: "Voice rate limit reached — try again in a minute",
      };
    }
    const key = readEnv("ELEVENLABS_API_KEY");
    const voiceId = readEnv("ELEVENLABS_VOICE_ID");
    if (!key || !voiceId) {
      return {
        audio: null,
        provider: "ElevenLabs",
        error: "ELEVENLABS_API_KEY / ELEVENLABS_VOICE_ID not set in Worker secrets",
      };
    }
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15_000);
    try {
      const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`, {
        method: "POST",
        headers: { "xi-api-key": key, "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          text: data.text,
          model_id: "eleven_turbo_v2_5",
          voice_settings: { stability: 0.4, similarity_boost: 0.8 },
        }),
      });
      clearTimeout(timer);
      if (!res.ok) {
        return { audio: null, provider: "ElevenLabs", error: `ElevenLabs answered ${res.status}` };
      }
      const buffer = await res.arrayBuffer();
      const binary = String.fromCharCode(...new Uint8Array(buffer));
      return { audio: btoa(binary), provider: "ElevenLabs", error: null };
    } catch {
      clearTimeout(timer);
      return { audio: null, provider: "ElevenLabs", error: "ElevenLabs is unreachable" };
    }
  });
