/**
 * THE CAPTAIN'S DECK — owner-only endpoints (owner order
 * 2026-12-06 ~18:30 CST).
 *
 * The Captain's area is his command deck for the ship: live
 * statistics counted from the records that actually exist —
 * the gate log, the registry's door strikes, the sector
 * watch, the home brain's own answer — and the ship's real
 * levers, Juggernaut first among them. Every endpoint
 * re-verifies the operator session (verifySupabaseOperator
 * Session — the registry's owner check, the same wall as core
 * memory, the vault, and the Case Room) before a single byte
 * is read or written. Every other caller gets the closed
 * shape, with nothing in it.
 *
 * The records live on the home core (~/.local/share/augie).
 * Where they do not exist (the Cloudflare Worker), each source
 * reports itself unavailable on the deck's face — the deck
 * never seeds, simulates, or fabricates a number.
 *
 * JUGGERNAUT (his definition, 2026-12-06 ~18:28 CST): when he
 * activates it, the activation is recorded, the defense
 * picture is assembled from the real logs at that moment, and
 * the IC3 package is PREPARED for his review. Nothing is ever
 * filed automatically — filing at ic3.gov is his own act.
 */
import { createServerFn } from "@tanstack/react-start";
import { verifySupabaseOperatorSession } from "./operatorAuth.server";
import {
  buildDefensePicture,
  buildIc3Package,
  parseGateLog,
  summarizeGateLog,
  summarizeSectorWatch,
  summarizeStrikes,
  type DefenseFacts,
  type GateAttempt,
  type GateSummary,
  type JuggernautFile,
  type SectorSummary,
  type StrikeSummary,
} from "./captainDeck";
import { captainDeckDataDir, getCaptainDeckStore } from "./captainDeckStore.server";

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

async function authorize(
  accessToken: string,
): Promise<{ configured: boolean; authorized: boolean }> {
  const verification = await verifySupabaseOperatorSession({ data: { accessToken } });
  return { configured: verification.configured, authorized: verification.authorized };
}

export interface CaptainDeckView {
  configured: boolean;
  authorized: boolean;
  /** The deck's records exist on this copy (the home core). */
  available: boolean;
  generatedAt: string;
  gate: GateSummary | null;
  strikes: StrikeSummary | null;
  sector: SectorSummary | null;
  ollama: { version: string; models: number } | null;
  juggernaut: JuggernautFile | null;
}

const CLOSED_VIEW: CaptainDeckView = {
  configured: false,
  authorized: false,
  available: false,
  generatedAt: "",
  gate: null,
  strikes: null,
  sector: null,
  ollama: null,
  juggernaut: null,
};

async function readTextFile(path: string): Promise<string | null> {
  try {
    const fs = await import("node:fs/promises");
    return await fs.readFile(path, "utf8");
  } catch {
    return null;
  }
}

async function readOllama(): Promise<{ version: string; models: number } | null> {
  try {
    const versionRes = await fetch("http://127.0.0.1:11434/api/version", {
      signal: AbortSignal.timeout(3000),
    });
    if (!versionRes.ok) return null;
    const versionData = (await versionRes.json()) as { version?: unknown };
    const tagsRes = await fetch("http://127.0.0.1:11434/api/tags", {
      signal: AbortSignal.timeout(5000),
    });
    let models = 0;
    if (tagsRes.ok) {
      const tags = (await tagsRes.json()) as { models?: unknown };
      if (Array.isArray(tags.models)) models = tags.models.length;
    }
    return {
      version: typeof versionData.version === "string" ? versionData.version : "unknown",
      models,
    };
  } catch {
    return null;
  }
}

interface DeckFacts {
  gate: GateSummary | null;
  gateAttempts: GateAttempt[];
  strikes: StrikeSummary | null;
  sector: SectorSummary | null;
  ollama: { version: string; models: number } | null;
}

async function gatherFacts(now: Date): Promise<DeckFacts> {
  const dir = captainDeckDataDir();
  let gate: GateSummary | null = null;
  let gateAttempts: GateAttempt[] = [];
  let strikes: StrikeSummary | null = null;
  let sector: SectorSummary | null = null;
  if (dir) {
    const gateText = await readTextFile(`${dir}/gate-log.jsonl`);
    if (gateText !== null) {
      gateAttempts = parseGateLog(gateText);
      gate = summarizeGateLog(gateAttempts, now);
    }
    const registryText = await readTextFile(`${dir}/operator-registry.json`);
    if (registryText !== null) {
      try {
        const registry = JSON.parse(registryText) as Record<string, unknown>;
        strikes = summarizeStrikes(registry["door-strikes"]);
      } catch {
        strikes = null;
      }
    }
    const sectorText = await readTextFile(`${dir}/sector-watch.json`);
    if (sectorText !== null) {
      try {
        sector = summarizeSectorWatch(JSON.parse(sectorText));
      } catch {
        sector = null;
      }
    }
  }
  const ollama = await readOllama();
  return { gate, gateAttempts, strikes, sector, ollama };
}

async function buildView(auth: { configured: boolean; authorized: boolean }): Promise<CaptainDeckView> {
  if (!auth.authorized) return { ...CLOSED_VIEW, configured: auth.configured };
  const now = new Date();
  const facts = await gatherFacts(now);
  const store = await getCaptainDeckStore();
  const juggernaut = store ? await store.readJuggernaut() : null;
  const available = captainDeckDataDir() !== null && (facts.gate !== null || juggernaut !== null);
  return {
    configured: true,
    authorized: true,
    available,
    generatedAt: now.toISOString(),
    gate: facts.gate,
    strikes: facts.strikes,
    sector: facts.sector,
    ollama: facts.ollama,
    juggernaut,
  };
}

export const getCaptainDeck = createServerFn({ method: "POST" })
  .validator((input: unknown): TokenInput => {
    if (!isTokenInput(input)) throw new Error("Invalid captain's deck request.");
    return input;
  })
  .handler(async ({ data }): Promise<CaptainDeckView> => {
    const auth = await authorize(data.accessToken);
    return buildView(auth);
  });

type JuggernautInput = { accessToken: string; active: boolean };

function isJuggernautInput(input: unknown): input is JuggernautInput {
  return (
    isTokenInput(input) &&
    typeof (input as JuggernautInput).active === "boolean"
  );
}

export const setJuggernaut = createServerFn({ method: "POST" })
  .validator((input: unknown): JuggernautInput => {
    if (!isJuggernautInput(input)) throw new Error("Invalid Juggernaut request.");
    return input;
  })
  .handler(async ({ data }): Promise<CaptainDeckView> => {
    const auth = await authorize(data.accessToken);
    if (!auth.authorized) return { ...CLOSED_VIEW, configured: auth.configured };
    const store = await getCaptainDeckStore();
    if (!store) return buildView(auth);
    const now = new Date();
    const current = await store.readJuggernaut();
    if (data.active && !current.active) {
      // ACTIVATION (his definition): pull up the full defense —
      // assemble the picture from the real logs at this moment
      // and prepare the IC3 package for his review. The record
      // is the act; nothing is filed anywhere.
      const facts = await gatherFacts(now);
      const defenseFacts: DefenseFacts = {
        at: now.toISOString(),
        gate: facts.gate,
        strikes: facts.strikes,
        sector: facts.sector,
        ollama: facts.ollama,
      };
      const activation = {
        at: now.toISOString(),
        picture: buildDefensePicture(defenseFacts),
        ic3Package: buildIc3Package(defenseFacts, facts.gateAttempts),
      };
      await store.saveJuggernaut({
        active: true,
        activatedAt: now.toISOString(),
        activations: [...current.activations, activation].slice(-20),
      });
    } else if (!data.active && current.active) {
      await store.saveJuggernaut({ ...current, active: false, activatedAt: null });
    }
    return buildView(auth);
  });
