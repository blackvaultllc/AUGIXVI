/**
 * THE BODY REPAIR LIBRARY — THE DECK SIDE OF THE ROAD
 * (owner addition, voice call 2026-12-11 ~11:57 CST).
 *
 * His study library on the human body as a whole organism
 * — cell regeneration, nanobots and nanomedicine, DNA
 * reconstruction and rejuvenation research — published
 * research, analytics, charts and visuals, with the source
 * NAMED ON EVERY ENTRY. It stands owner-only with his
 * office and records surfaces.
 *
 * THE TRUTH LAW STANDS OVER THIS LIBRARY (his standing
 * law): material at proof-of-concept stands in the library
 * proper; anything not POC stands in the science lab area
 * labeled THEORY / SIMULATION — never mixed, never
 * presented as fact. The separation is enforced HERE, at
 * the read: the sanitizer sorts every entry by the status
 * its record carries into one of two lists, and an entry
 * whose status is missing or anything else is DROPPED —
 * never guessed into the proven list. An entry without a
 * named source is dropped too: sources named on every
 * entry is the library's own law.
 *
 * THE STORE: the content set is built as his library
 * (~/workspace/body-repair-library/ — an index and one file
 * per area) and compiled to ~/.local/share/augie/
 * body-repair-library.json on the core (owner-only ground,
 * the house pattern). This module only READS the compiled
 * store for the deck. An absent or unreadable store
 * answers read: false — the surfaces then say the store
 * did not answer, never a guessed-at empty.
 */
import { createServerFn } from "@tanstack/react-start";
import { readFile } from "node:fs/promises";
import { homedir } from "node:os";
import { join } from "node:path";

export type BodyRepairStatus = "proven" | "theory";

export interface BodyRepairPoint {
  label: string;
  value: number;
}

export interface BodyRepairEntry {
  /** The library area the entry stands in, as written. */
  area: string;
  title: string;
  /** The research summary — the entry's analytics. */
  summary: string;
  /** The named source — required; no source, no entry. */
  source: string;
  sourceUrl?: string;
  /** Optional chart points, rendered as bars in the window. */
  points?: BodyRepairPoint[];
  status: BodyRepairStatus;
}

function cleanText(v: unknown, max: number): string {
  return typeof v === "string" ? v.trim().slice(0, max) : "";
}

function cleanPoints(v: unknown): BodyRepairPoint[] | undefined {
  if (!Array.isArray(v)) return undefined;
  const out: BodyRepairPoint[] = [];
  for (const entry of v) {
    if (typeof entry !== "object" || entry === null) continue;
    const record = entry as Record<string, unknown>;
    const label = cleanText(record["label"], 60);
    const value = record["value"];
    if (!label || typeof value !== "number" || !Number.isFinite(value)) continue;
    out.push({ label, value });
    if (out.length >= 24) break;
  }
  return out.length ? out : undefined;
}

export interface BodyRepairLibrary {
  proven: BodyRepairEntry[];
  theory: BodyRepairEntry[];
}

/**
 * The truth law, enforced at the read: only well-formed
 * entries with a named source stand, each in the list its
 * own status names. A status that is neither "proven" nor
 * "theory" drops the entry whole — the two lists are never
 * mixed, and nothing unproven is ever dressed as fact.
 */
export function sanitizeLibrary(raw: unknown): BodyRepairLibrary {
  const proven: BodyRepairEntry[] = [];
  const theory: BodyRepairEntry[] = [];
  if (!Array.isArray(raw)) return { proven, theory };
  for (const entry of raw) {
    if (typeof entry !== "object" || entry === null) continue;
    const record = entry as Record<string, unknown>;
    const status = record["status"];
    if (status !== "proven" && status !== "theory") continue;
    const area = cleanText(record["area"], 80);
    const title = cleanText(record["title"], 200);
    const summary = cleanText(record["summary"], 4000);
    const source = cleanText(record["source"], 300);
    if (!area || !title || !summary || !source) continue;
    const sourceUrl = cleanText(record["sourceUrl"], 500);
    const points = cleanPoints(record["points"]);
    const clean: BodyRepairEntry = { area, title, summary, source, status };
    if (sourceUrl) clean.sourceUrl = sourceUrl;
    if (points) clean.points = points;
    if (status === "proven") {
      if (proven.length < 300) proven.push(clean);
    } else if (theory.length < 300) {
      theory.push(clean);
    }
  }
  return { proven, theory };
}

export interface BodyRepairLibraryState {
  /** The store answered (an absent store has not). */
  read: boolean;
  proven: BodyRepairEntry[];
  theory: BodyRepairEntry[];
}

export const getBodyRepairLibrary = createServerFn({ method: "GET" }).handler(
  async (): Promise<BodyRepairLibraryState> => {
    try {
      const raw = await readFile(
        join(homedir(), ".local", "share", "augie", "body-repair-library.json"),
        "utf8",
      );
      const parsed: unknown = JSON.parse(raw);
      const { proven, theory } = sanitizeLibrary(parsed);
      return { read: true, proven, theory };
    } catch {
      return { read: false, proven: [], theory: [] };
    }
  },
);
