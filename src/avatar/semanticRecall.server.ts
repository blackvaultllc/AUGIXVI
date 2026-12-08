/**
 * SEMANTIC MEMORY SEARCH (owner order 2026-12-07, Part
 * H-2): core memory recalled by MEANING, not just by date or
 * by the exact word — the home core's own embedding models
 * (nomic-embed-text first, mxbai-embed-large behind it)
 * turn the query and the records into vectors, and cosine
 * closeness ranks them. The models live on the home core:
 * where no embedding model answers (the online copy until
 * the bridge carries this road), the answer says so plainly
 * and the word search (Part G-1) still stands. Memory
 * classes ride every hit (Part H-1): what kind of record
 * answered is never hidden.
 */
import { createServerFn } from "@tanstack/react-start";
import { verifySupabaseOperatorSession } from "./operatorAuth.server";
import { readCoreRecords } from "./coreMemoryStore.server";
import { classOfCoreRecord, gradeOfClass } from "./confidence";
import type { CoreRecord } from "./coreMemory";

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

const EMBED_MODELS = ["nomic-embed-text", "mxbai-embed-large"] as const;
const RECORD_CAP = 150;
const HIT_CAP = 20;

async function embed(
  texts: string[],
  timeoutMs = 60_000,
): Promise<{ model: string; vectors: number[][] } | null> {
  for (const model of EMBED_MODELS) {
    try {
      const res = await fetch("http://127.0.0.1:11434/api/embed", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ model, input: texts }),
        signal: AbortSignal.timeout(timeoutMs),
      });
      if (!res.ok) continue;
      const data = (await res.json()) as { embeddings?: unknown };
      if (Array.isArray(data.embeddings) && data.embeddings.length === texts.length) {
        return { model, vectors: data.embeddings as number[][] };
      }
    } catch {
      // The next model is tried; none answering is a stated result, below.
    }
  }
  return null;
}

function cosine(a: number[], b: number[]): number {
  let dot = 0;
  let na = 0;
  let nb = 0;
  for (let i = 0; i < Math.min(a.length, b.length); i++) {
    dot += a[i]! * b[i]!;
    na += a[i]! * a[i]!;
    nb += b[i]! * b[i]!;
  }
  if (na === 0 || nb === 0) return 0;
  return dot / (Math.sqrt(na) * Math.sqrt(nb));
}

function recordText(record: CoreRecord): string {
  return record.kind === "fact" ? record.content : `${record.question} ${record.answer}`;
}

export interface SemanticRecordHit {
  record: CoreRecord;
  score: number;
}

/**
 * The ranking itself, lifted out of the search endpoint so the
 * brain pipe can recall by meaning too (owner order 2026-12-08):
 * embed the query and the records with the home core's models,
 * rank by cosine, keep what clears the same 0.3 bar the search
 * uses. Null when no embedding model answers — the caller falls
 * back to the word search, exactly as the search window does.
 * The timeout is the caller's: a search window can wait for a
 * cold model; a live conversation cannot.
 */
export async function semanticRecallFromRecords(
  records: CoreRecord[],
  query: string,
  timeoutMs = 60_000,
): Promise<{ model: string; hits: SemanticRecordHit[] } | null> {
  if (records.length === 0) return null;
  const embedded = await embed([query, ...records.map(recordText)], timeoutMs);
  if (!embedded) return null;
  const [queryVector, ...recordVectors] = embedded.vectors;
  const hits = records
    .map((record, index) => ({
      record,
      score: Math.round(cosine(queryVector!, recordVectors[index]!) * 1000) / 1000,
    }))
    .filter((hit) => hit.score > 0.3)
    .sort((a, b) => b.score - a.score)
    .slice(0, HIT_CAP);
  return { model: embedded.model, hits };
}

export interface SemanticHit {
  title: string;
  at: string;
  score: number;
  memoryClass: string;
  grade: string;
}

export interface SemanticView {
  authorized: boolean;
  available: boolean;
  model: string | null;
  hits: SemanticHit[];
  note: string;
}

export const semanticSearch = createServerFn({ method: "POST" })
  .validator((input: unknown): TokenInput & { query: string } => {
    if (!isTokenInput(input)) throw new Error("Invalid semantic search request.");
    const query = (input as { query?: unknown }).query;
    if (typeof query !== "string" || query.length === 0 || query.length > 300) {
      throw new Error("Invalid semantic search query.");
    }
    return { accessToken: (input as TokenInput).accessToken, query };
  })
  .handler(async ({ data }): Promise<SemanticView> => {
    const verification = await verifySupabaseOperatorSession({ data: { accessToken: data.accessToken } });
    if (!verification.authorized) {
      return { authorized: false, available: false, model: null, hits: [], note: "The operator session is gone — sign in again." };
    }
    const core = await readCoreRecords(data.accessToken).catch(() => null);
    if (!core || !core.available) {
      return {
        authorized: true,
        available: false,
        model: null,
        hits: [],
        note: "Core memory is not reachable on this copy — the meaning search lives with the memory, at home.",
      };
    }
    const records = core.records.slice(-RECORD_CAP);
    if (records.length === 0) {
      return { authorized: true, available: true, model: null, hits: [], note: "Core memory holds nothing yet to recall." };
    }
    const ranked = await semanticRecallFromRecords(records, data.query);
    if (!ranked) {
      return {
        authorized: true,
        available: false,
        model: null,
        hits: [],
        note: "No embedding model answered on the home core — the meaning search is unavailable here; the word search still stands.",
      };
    }
    const hits = ranked.hits.map(({ record, score }) => {
      const memoryClass = classOfCoreRecord(record);
      return {
        title: recordText(record).slice(0, 140),
        at: record.at,
        score,
        memoryClass,
        grade: gradeOfClass(memoryClass),
      };
    });
    return {
      authorized: true,
      available: true,
      model: ranked.model,
      hits,
      note: `Recalled by meaning (${ranked.model}) over ${records.length} records.`,
    };
  });
