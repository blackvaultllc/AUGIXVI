/**
 * BRAIN BENCHMARKING (owner order 2026-12-07, Part H-5):
 * "up to par" as a MEASUREMENT, not a claim. A run measures
 * the brain pipe as it is built — one real question through
 * the failover order, timed, the answering provider named —
 * and the home Ollama directly, timed. Providers without a
 * key on this copy are recorded as such, never as failures
 * they did not commit. The record lands in the core data
 * directory (brain-benchmark.json) and the Captain's Deck
 * reads it back. Operator-only, like the Deck itself.
 */
import { createServerFn } from "@tanstack/react-start";
import { verifySupabaseOperatorSession } from "./operatorAuth.server";
import { askCloudBrain } from "./cloud/brainPipe.server";
import { captainDeckDataDir } from "./captainDeckStore.server";
import type { BrainBenchmark } from "./captainDeck.server";

type TokenInput = { accessToken: string };

function isTokenInput(input: unknown): input is TokenInput {
  return (
    typeof input === "object" &&
    input !== null &&
    "accessToken" in input &&
    typeof (input as TokenInput).accessToken === "string" &&
    (input as TokenInput).accessToken.length > 0 &&
    (input as TokenInput).accessToken.length <= 16_384
  );
}

const ORDER = ["groq", "gemini", "openrouter", "mistral", "nvidia"] as const;
const KEY_ENV: Record<(typeof ORDER)[number], string[]> = {
  groq: ["GROQ_API_KEY"],
  gemini: ["GEMINI_API_KEY", "GOOGLE_API_KEY"],
  openrouter: ["OPENROUTER_API_KEY"],
  mistral: ["MISTRAL_API_KEY"],
  nvidia: ["NVIDIA_API_KEY"],
};
const NAMES: Record<(typeof ORDER)[number], string> = {
  groq: "Groq",
  gemini: "Gemini",
  openrouter: "OpenRouter",
  mistral: "Mistral",
  nvidia: "NVIDIA",
};

export interface BenchmarkRunView {
  authorized: boolean;
  benchmark: BrainBenchmark | null;
  note: string;
}

export const runBrainBenchmark = createServerFn({ method: "POST" })
  .validator((input: unknown): TokenInput => {
    if (!isTokenInput(input)) throw new Error("Invalid benchmark request.");
    return input;
  })
  .handler(async ({ data }): Promise<BenchmarkRunView> => {
    const verification = await verifySupabaseOperatorSession({ data: { accessToken: data.accessToken } });
    if (!verification.authorized) {
      return { authorized: false, benchmark: null, note: "The operator session is gone — sign in again." };
    }
    const rows: BrainBenchmark["rows"] = [];

    // The pipe, measured as built: one question, timed; the
    // provider that answered is named by the pipe itself.
    const pipeStart = Date.now();
    let pipeAnswer: { answer: string; provider: string } | null = null;
    try {
      pipeAnswer = await askCloudBrain({
        data: { message: "Answer with the single word: ready", history: [] },
      });
    } catch {
      pipeAnswer = null;
    }
    const pipeMs = Date.now() - pipeStart;
    const answeredBy = pipeAnswer?.provider ?? null;

    for (const id of ORDER) {
      const hasKey = KEY_ENV[id].some((name) => !!process.env[name]);
      if (!hasKey) {
        rows.push({ provider: NAMES[id], answered: false, latencyMs: null, note: "No key on this copy — not measured." });
      } else if (answeredBy && answeredBy.toLowerCase().includes(id)) {
        rows.push({ provider: NAMES[id], answered: true, latencyMs: pipeMs, note: "Answered the pipe's test question." });
      } else if (answeredBy) {
        rows.push({ provider: NAMES[id], answered: false, latencyMs: null, note: `Not reached — the pipe answered earlier in the order (${answeredBy}).` });
      } else {
        rows.push({ provider: NAMES[id], answered: false, latencyMs: null, note: "The pipe did not answer through this copy." });
      }
    }

    // The home brain, measured directly where it lives.
    const localStart = Date.now();
    let localOk = false;
    try {
      const res = await fetch("http://127.0.0.1:11434/api/chat", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          model: "sentinel:latest",
          messages: [{ role: "user", content: "Answer with the single word: ready" }],
          stream: false,
        }),
        signal: AbortSignal.timeout(60_000),
      });
      localOk = res.ok;
    } catch {
      localOk = false;
    }
    rows.push({
      provider: "Ollama (home)",
      answered: localOk,
      latencyMs: localOk ? Date.now() - localStart : null,
      note: localOk ? "Answered directly at home." : "Did not answer from this copy — off-core, or the model is cold.",
    });

    const benchmark: BrainBenchmark = { at: new Date().toISOString(), rows };
    const dir = captainDeckDataDir();
    if (dir) {
      try {
        const fs = await import("node:fs/promises");
        await fs.writeFile(`${dir}/brain-benchmark.json`, JSON.stringify(benchmark, null, 2), "utf8");
      } catch {
        // The measurement still returns; only its keeping failed.
      }
    }
    return {
      authorized: true,
      benchmark,
      note: dir
        ? "Measured and recorded — the Deck carries this run."
        : "Measured. This copy has no core directory to keep the record in — the run stands for this moment only.",
    };
  });
