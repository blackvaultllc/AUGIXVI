/**
 * BRAIN DEFAULT MODELS (2026-12-07, from the AI capability
 * survey — config only, no new keys): the three stale pipe
 * defaults are raised, in BOTH tables that carry them (the
 * pipe itself, and the yes/no road's mirror of it), and the
 * brain ORDER does not move. Evidence at change time:
 * anthropic/claude-sonnet-5.5 stood in OpenRouter's own live
 * models list ($2/$10 per MTok, 1M context); Groq's catalog
 * lists openai/gpt-oss-120b as the self-serve production
 * model (its models list needs the key — 401 without one);
 * Gemini's exact 3.x Flash number split across the survey's
 * sources, so the pipe takes the gemini-flash-latest alias,
 * the survey's sanctioned pin.
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { PROVIDER_SECRETS } from "../avatar/cloud/brainPipe.server";

const runtime = readFileSync(
  resolve(process.cwd(), "src/avatar/cameraPresenceRuntime.server.ts"),
  "utf8",
);
const pipe = readFileSync(
  resolve(process.cwd(), "src/avatar/cloud/brainPipe.server.ts"),
  "utf8",
);

function pipeDefault(provider: string): string {
  const entry = PROVIDER_SECRETS.find((p) => p.provider === provider);
  if (!entry) throw new Error(`provider missing: ${provider}`);
  return entry.defaultModel;
}

describe("the raised brain defaults", () => {
  it("OpenRouter — the first cloud brain that answers — is a frontier model now, not the 8B", () => {
    expect(pipeDefault("OpenRouter")).toBe("anthropic/claude-sonnet-5.5");
  });

  it("Groq is right the day its key lands: the current self-serve production model", () => {
    expect(pipeDefault("Groq")).toBe("openai/gpt-oss-120b");
  });

  it("Gemini is off the shut-down 2.0 Flash, on the current-Flash alias", () => {
    expect(pipeDefault("Gemini")).toBe("gemini-flash-latest");
  });

  it("the yes/no road's mirror carries the same three defaults", () => {
    expect(runtime).toContain('groq: "openai/gpt-oss-120b"');
    expect(runtime).toContain('gemini: "gemini-flash-latest"');
    expect(runtime).toContain('openrouter: "anthropic/claude-sonnet-5.5"');
  });

  it("the stale strings stand nowhere in either table (the header's history aside)", () => {
    for (const stale of ["llama-3.1-8b-instant", "gemini-2.0-flash", "meta-llama/llama-3.1-8b-instruct"]) {
      expect(pipe).not.toContain(`defaultModel: "${stale}"`);
      expect(runtime).not.toContain(`: "${stale}"`);
    }
  });

  it("the brain order does not move, and the untouched pipes keep their defaults", () => {
    expect(PROVIDER_SECRETS.map((p) => p.provider)).toEqual([
      "Groq",
      "Gemini",
      "OpenRouter",
      "Mistral",
      "NVIDIA",
      "Ollama",
    ]);
    expect(pipeDefault("Mistral")).toBe("mistral-large-latest");
    expect(pipeDefault("NVIDIA")).toBe("meta/llama-3.3-70b-instruct");
    expect(pipeDefault("Ollama")).toBe("sentinel:latest");
  });
});
