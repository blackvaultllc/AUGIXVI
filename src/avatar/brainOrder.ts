/**
 * BRAIN ORDER — cloud first, offline always (owner order 2026-11-10).
 * Order: Groq → Gemini → OpenRouter → Mistral → NVIDIA → Ollama → simulatedAI.
 * (Mistral and NVIDIA wired in as the fourth and fifth brains,
 * owner order 2026-12-06.)
 * Keys live SERVER-ONLY (process.env) — never shipped in client code.
 * When the internet drops or Cloudflare is down, Ollama on the operator's
 * PC keeps Osiris working from the knowledge stored on this device.
 */

export type BrainName =
  | "groq"
  | "gemini"
  | "openrouter"
  | "mistral"
  | "nvidia"
  | "ollama"
  | "simulated";

export type BrainAttempt = {
  brain: BrainName;
  ok: boolean;
  status?: number;
};

/** The strict order, evaluated top to bottom. */
export const BRAIN_ORDER: readonly Exclude<BrainName, "simulated">[] = [
  "groq",
  "gemini",
  "openrouter",
  "mistral",
  "nvidia",
  "ollama",
];

export function cloudEndpoint(brain: Exclude<BrainName, "simulated">): string | null {
  switch (brain) {
    case "groq":
      return process.env["GROQ_API_BASE_URL"] ?? "https://api.groq.com/openai/v1";
    case "gemini":
      return (
        process.env["GEMINI_API_BASE_URL"] ?? "https://generativelanguage.googleapis.com/v1beta"
      );
    case "openrouter":
      return process.env["OPENROUTER_API_BASE_URL"] ?? "https://openrouter.ai/api/v1";
    case "mistral":
      return process.env["MISTRAL_API_BASE_URL"] ?? "https://api.mistral.ai/v1";
    case "nvidia":
      return process.env["NVIDIA_API_BASE_URL"] ?? "https://integrate.api.nvidia.com/v1";
    case "ollama":
      return process.env["OLLAMA_API_BASE_URL"] ?? null; // operator PC, no public default
  }
}

export function cloudApiKey(brain: Exclude<BrainName, "simulated">): string | null {
  switch (brain) {
    case "groq":
      return process.env["GROQ_API_KEY"] ?? null;
    case "gemini":
      return process.env["GEMINI_API_KEY"] ?? null;
    case "openrouter":
      return process.env["OPENROUTER_API_KEY"] ?? null;
    case "mistral":
      return process.env["MISTRAL_API_KEY"] ?? null;
    case "nvidia":
      return process.env["NVIDIA_API_KEY"] ?? null;
    case "ollama":
      return null; // local, keyless
  }
}

/** Chat-completions shape shared by Groq/OpenRouter/Mistral/NVIDIA; Gemini translated below. */
export function buildRequestBody(
  brain: Exclude<BrainName, "simulated">,
  model: string,
  messages: Array<{ role: string; content: string }>,
): { url: string; headers: Record<string, string>; body: string } | null {
  const endpoint = cloudEndpoint(brain);
  if (!endpoint) return null;
  const key = cloudApiKey(brain);
  if (brain !== "ollama" && !key) return null;
  if (brain === "gemini") {
    return {
      url: `${endpoint}/models/${encodeURIComponent(model)}:generateContent`,
      headers: { "Content-Type": "application/json", "x-goog-api-key": key ?? "" },
      body: JSON.stringify({
        contents: messages
          .filter((message) => message.role !== "system")
          .map((message) => ({
            role: message.role === "assistant" ? "model" : "user",
            parts: [{ text: message.content }],
          })),
        systemInstruction: {
          parts: [{ text: messages.find((message) => message.role === "system")?.content ?? "" }],
        },
      }),
    };
  }
  return {
    url: brain === "ollama" ? `${endpoint}/api/chat` : `${endpoint}/chat/completions`,
    headers: {
      "Content-Type": "application/json",
      ...(key ? { Authorization: `Bearer ${key}` } : {}),
    },
    body: JSON.stringify({ model, messages, stream: false }),
  };
}

/** Which brain answered, in order — for the HUD source label. */
export function describeBrainOrder(): string {
  return `${BRAIN_ORDER.join(" → ")} → simulatedAI`;
}

/* ------------------------------------------------------------------ */
/* THE DEAD-BRIDGE LAW (owner field report 2026-12-09 ~20:13 CST: he  */
/* talked to Ma'at on augi.space, she never talked back — "remember    */
/* Ollama is last, everything else is first, keys first and then the   */
/* fallback is the Ollama; right now I turned off the main PC"). The   */
/* home core is the LAST brain in the order, and a powered-off home    */
/* must never be able to stall or swallow a reply the keys could have  */
/* answered. These are the caps that keep the last leg last in TIME    */
/* as well as in order.                                                */
/* ------------------------------------------------------------------ */

/** A brain answering on the core machine itself (a loopback address). */
export function isLoopbackBrainUrl(raw: string): boolean {
  try {
    const host = new URL(raw).hostname.toLowerCase();
    return host === "localhost" || host === "127.0.0.1" || host === "::1" || host === "[::1]";
  } catch {
    return false;
  }
}

/** The local chat budget: the home 8B loads cold in seconds and generates slowly. */
export const OLLAMA_LOCAL_TIMEOUT_MS = 90_000;
/**
 * The bridged chat budget: when Ollama is reached through the core
 * bridge (any non-loopback address), the attempt is capped short —
 * long enough for a healthy home core to answer through the tunnel,
 * short enough that a dead bridge can never hold a reply hostage.
 */
export const OLLAMA_BRIDGE_TIMEOUT_MS = 20_000;

export function ollamaTimeoutForUrl(url: string): number {
  return isLoopbackBrainUrl(url) ? OLLAMA_LOCAL_TIMEOUT_MS : OLLAMA_BRIDGE_TIMEOUT_MS;
}

/** Probe budgets for the key-status lights: local 30s (a cold model loads), bridged 10s. */
export const OLLAMA_LOCAL_PROBE_TIMEOUT_MS = 30_000;
export const OLLAMA_BRIDGE_PROBE_TIMEOUT_MS = 10_000;

export function ollamaProbeTimeoutForUrl(url: string): number {
  return isLoopbackBrainUrl(url)
    ? OLLAMA_LOCAL_PROBE_TIMEOUT_MS
    : OLLAMA_BRIDGE_PROBE_TIMEOUT_MS;
}

/**
 * The recall road's cap in the brain pipe. Recall crosses the bridge
 * home (a 15s relay, then up to 8s of semantic recall) BEFORE the
 * provider loop; uncapped, a dead bridge would tax every ask with
 * that whole wait before the first key is tried. Recall is
 * best-effort by design — an empty block is its standing failure
 * shape — so the pipe races it against this cap and asks the keys
 * either way. A healthy bridge answers recall well inside it.
 */
export const RECALL_ROAD_TIMEOUT_MS = 5_000;

/** Resolve with `fallback` when `promise` has not settled within `ms`. Never rejects. */
export function settleWithin<T>(promise: Promise<T>, ms: number, fallback: T): Promise<T> {
  return Promise.race([
    promise.catch(() => fallback),
    new Promise<T>((resolve) => {
      setTimeout(() => resolve(fallback), ms);
    }),
  ]);
}
