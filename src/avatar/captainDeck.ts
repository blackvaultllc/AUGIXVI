/**
 * THE CAPTAIN'S DECK — pure record law (owner order 2026-12-06
 * ~18:30 CST): "put a section in there where I can control the
 * ship... my captain area... to look at live statistics and
 * things... my Batman computer area."
 *
 * This module holds the deck's shapes and its summarizers —
 * plain TS, no fs, no framework, so the law is unit-testable.
 * The law above all: REAL DATA ONLY. Every number the deck
 * shows is counted from a record that exists (the gate log,
 * the sector watch, the registry's door strikes, the brain's
 * own answer). A source that does not exist or cannot be
 * reached reports itself unavailable — the deck never seeds,
 * simulates, or rounds a guess into a fact.
 *
 * JUGGERNAUT (his definition, 2026-12-06 ~18:28 CST): one of
 * Agamoss's powers. When the Captain activates it, Juggernaut
 * pulls up the full defense, collects any loose data, blocks
 * out, and prepares real reports for ic3.gov. In this build
 * the activation is recorded, the defense picture is assembled
 * from the real logs at that moment, and the IC3 package is
 * PREPARED for his review — it is never filed automatically.
 */

export interface GateAttempt {
  ts: string;
  ip: string;
  method: string;
  path: string;
  userAgent: string;
}

export interface GateSummary {
  total: number;
  last24h: number;
  uniqueIps: number;
  /** Attempts at paths a working site never serves to strangers. */
  probePaths: number;
  recent: GateAttempt[];
}

const PROBE_MARKERS = ["/.env", "/wp-", "/.git", "/phpmyadmin", "/admin", "/.aws", "/config."];

function isProbePath(path: string): boolean {
  const lower = path.toLowerCase();
  return PROBE_MARKERS.some((marker) => lower.includes(marker));
}

/** Parse the gate log's JSONL — malformed lines are skipped, never invented. */
export function parseGateLog(text: string): GateAttempt[] {
  const attempts: GateAttempt[] = [];
  for (const line of text.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    try {
      const raw = JSON.parse(trimmed) as Record<string, unknown>;
      attempts.push({
        ts: typeof raw["ts"] === "string" ? raw["ts"] : "",
        ip: typeof raw["ip"] === "string" ? raw["ip"] : "",
        method: typeof raw["method"] === "string" ? raw["method"] : "",
        path: typeof raw["path"] === "string" ? raw["path"] : "",
        userAgent: typeof raw["userAgent"] === "string" ? raw["userAgent"] : "",
      });
    } catch {
      /* a torn line is skipped — the count stays honest */
    }
  }
  return attempts;
}

export function summarizeGateLog(attempts: GateAttempt[], now: Date): GateSummary {
  const dayAgo = now.getTime() - 24 * 60 * 60 * 1000;
  return {
    total: attempts.length,
    last24h: attempts.filter((a) => {
      const t = Date.parse(a.ts);
      return Number.isFinite(t) && t >= dayAgo;
    }).length,
    uniqueIps: new Set(attempts.map((a) => a.ip).filter(Boolean)).size,
    probePaths: attempts.filter((a) => isProbePath(a.path)).length,
    recent: [...attempts].slice(-8).reverse(),
  };
}

export interface SectorSummary {
  logEntries: number;
  events: number;
  judgments: number;
  latestTs: string | null;
}

/** The sector watch record's shape is the watch's own; count what stands in it. */
export function summarizeSectorWatch(raw: unknown): SectorSummary | null {
  if (typeof raw !== "object" || raw === null) return null;
  const record = raw as Record<string, unknown>;
  const count = (value: unknown) => (Array.isArray(value) ? value.length : 0);
  let latestTs: string | null = null;
  const consider = (value: unknown) => {
    if (Array.isArray(value)) {
      for (const entry of value) {
        if (typeof entry === "object" && entry !== null) {
          const ts = (entry as Record<string, unknown>)["ts"] ?? (entry as Record<string, unknown>)["at"];
          if (typeof ts === "string" && (latestTs === null || ts > latestTs)) latestTs = ts;
        }
      }
    }
  };
  consider(record["log"]);
  consider(record["events"]);
  return {
    logEntries: count(record["log"]),
    events: count(record["events"]),
    judgments: count(record["judgments"]),
    latestTs,
  };
}

export interface StrikeSummary {
  addresses: number;
  totalStrikes: number;
  restricted: number;
}

/** The registry's door-strikes record: { ip: { strikes, restrictedAt } }. */
export function summarizeStrikes(raw: unknown): StrikeSummary | null {
  if (typeof raw !== "object" || raw === null) return null;
  const entries = Object.values(raw as Record<string, unknown>);
  let totalStrikes = 0;
  let restricted = 0;
  for (const entry of entries) {
    if (typeof entry === "object" && entry !== null) {
      const record = entry as Record<string, unknown>;
      if (typeof record["strikes"] === "number") totalStrikes += record["strikes"];
      if (typeof record["restrictedAt"] === "string") restricted += 1;
    }
  }
  return { addresses: entries.length, totalStrikes, restricted };
}

/* ---------------- Juggernaut ---------------- */

export interface JuggernautActivation {
  at: string;
  /** The defense picture assembled from the real logs at activation. */
  picture: string;
  /** The IC3 package prepared for his review at activation. */
  ic3Package: string;
}

export interface JuggernautFile {
  active: boolean;
  activatedAt: string | null;
  activations: JuggernautActivation[];
}

export const JUGGERNAUT_ACTIVATIONS_MAX = 20;

export function emptyJuggernautFile(): JuggernautFile {
  return { active: false, activatedAt: null, activations: [] };
}

export function parseJuggernautFile(text: string): JuggernautFile {
  try {
    const raw = JSON.parse(text) as Record<string, unknown>;
    const activations: JuggernautActivation[] = [];
    if (Array.isArray(raw["activations"])) {
      for (const entry of raw["activations"]) {
        if (typeof entry === "object" && entry !== null) {
          const record = entry as Record<string, unknown>;
          if (
            typeof record["at"] === "string" &&
            typeof record["picture"] === "string" &&
            typeof record["ic3Package"] === "string"
          ) {
            activations.push({
              at: record["at"],
              picture: record["picture"],
              ic3Package: record["ic3Package"],
            });
          }
        }
      }
    }
    return {
      active: raw["active"] === true,
      activatedAt: typeof raw["activatedAt"] === "string" ? raw["activatedAt"] : null,
      activations: activations.slice(-JUGGERNAUT_ACTIVATIONS_MAX),
    };
  } catch {
    return emptyJuggernautFile();
  }
}

export function serializeJuggernautFile(file: JuggernautFile): string {
  return JSON.stringify(file, null, 2);
}

export interface DefenseFacts {
  at: string;
  gate: GateSummary | null;
  strikes: StrikeSummary | null;
  sector: SectorSummary | null;
  ollama: { version: string; models: number } | null;
}

/** The defense picture: the real counts, in plain lines. Null sources say so. */
export function buildDefensePicture(facts: DefenseFacts): string {
  const lines: string[] = [`JUGGERNAUT DEFENSE PICTURE — assembled ${facts.at}`];
  lines.push(
    facts.gate
      ? `Gate log: ${facts.gate.total} recorded attempts (${facts.gate.last24h} in the last 24h), ${facts.gate.uniqueIps} distinct addresses, ${facts.gate.probePaths} probe paths at secrets/admin surfaces.`
      : "Gate log: unavailable on this copy.",
  );
  lines.push(
    facts.strikes
      ? `Door strikes: ${facts.strikes.totalStrikes} strikes across ${facts.strikes.addresses} addresses; ${facts.strikes.restricted} restricted.`
      : "Door strikes: unavailable on this copy.",
  );
  lines.push(
    facts.sector
      ? `Sector watch: ${facts.sector.logEntries} log entries, ${facts.sector.events} events, ${facts.sector.judgments} judgments on record.`
      : "Sector watch: unavailable on this copy.",
  );
  lines.push(
    facts.ollama
      ? `Home brain: Ollama ${facts.ollama.version}, ${facts.ollama.models} models on the core.`
      : "Home brain: not answering from this copy.",
  );
  return lines.join("\n");
}

/**
 * The IC3 package — PREPARED for his review, never filed.
 * It carries only what the logs prove: counts, addresses,
 * paths, and times. He files it himself at ic3.gov if he
 * decides it should go.
 */
export function buildIc3Package(facts: DefenseFacts, gateAttempts: GateAttempt[]): string {
  const lines: string[] = [
    "IC3 REPORT PACKAGE — PREPARED FOR THE OPERATOR'S REVIEW — NOT FILED",
    `Prepared: ${facts.at}`,
    "Source: the construct's own gate log, door strikes, and sector watch (home core).",
    "",
    buildDefensePicture(facts),
    "",
    "RECORDED GATE ATTEMPTS (most recent first):",
  ];
  const recent = [...gateAttempts].slice(-25).reverse();
  if (recent.length === 0) lines.push("(none recorded)");
  for (const attempt of recent) {
    lines.push(
      `- ${attempt.ts} ${attempt.method} ${attempt.path} from ${attempt.ip} (${attempt.userAgent})`,
    );
  }
  lines.push("");
  lines.push("Filing, if he chooses it, is his own act at https://www.ic3.gov — nothing was sent.");
  return lines.join("\n");
}
