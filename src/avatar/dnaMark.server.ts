/**
 * THE BINARY MARK — THE DECK SIDE OF THE ROAD
 * (owner order 2026-12-14).
 *
 * His DNA, written in binary by his own document's method
 * (DNA_vs_Binary_Code: A=00, C=01, G=10, T=11, concatenated
 * in file order, no-calls excluded): 2,368,308 bits from
 * 592,077 valid calls. The mark is his seal. Its ONLY home
 * is the core store — ~/.local/share/augie/
 * owner-dna-mark.json on the home core, owner-only ground,
 * mode 0600 — and this module is the only road to it.
 *
 * CONTAINMENT, absolute: the bit string itself is never
 * copied into this repo, never shipped whole to the
 * browser, never written anywhere else. What crosses this
 * road is the mark's shape — its length, its hash, its
 * method, its provenance — and, for his eyes in his own
 * owner-only area, bounded windows of the code itself,
 * read live from the core at the offset he asks for, at
 * most SEGMENT_BITS at a time. A copy of this construct
 * away from the home core does not hold the mark: the
 * read answers read: false and the area says so, plainly,
 * rather than show a guess.
 */
import { createServerFn } from "@tanstack/react-start";
import { readFile } from "node:fs/promises";
import { homedir } from "node:os";
import { join } from "node:path";
import { MARK_SEGMENT_BITS } from "./dnaArea";

/** The most of the code any single read may carry. */
export const SEGMENT_BITS = MARK_SEGMENT_BITS;

export interface DnaMarkSummary {
  /** The store answered (an absent store has not). */
  read: boolean;
  /** Total bits in the mark. */
  bits: number;
  /** Valid calls the mark was built from. */
  markers: number;
  /** The mark's SHA-256, full. */
  sha256: string;
  /** The encoding method, as the store carries it. */
  method: string;
  /** The provenance line, as the store carries it. */
  provenance: string;
  /** The head of the code — the first SEGMENT_BITS bits. */
  head: string;
}

const EMPTY: DnaMarkSummary = {
  read: false,
  bits: 0,
  markers: 0,
  sha256: "",
  method: "",
  provenance: "",
  head: "",
};

function cleanText(v: unknown, max: number): string {
  return typeof v === "string" ? v.trim().slice(0, max) : "";
}

function cleanCount(v: unknown): number {
  return typeof v === "number" && Number.isFinite(v) && v > 0 ? Math.floor(v) : 0;
}

function cleanBits(v: unknown, max: number): string {
  if (typeof v !== "string") return "";
  return /^[01]+$/.test(v) ? v.slice(0, max) : "";
}

/**
 * The containment, enforced at the read: only the mark's
 * shape and a bounded head cross to the deck — the whole
 * string never does. A store whose mark is missing or is
 * not clean binary answers as unread.
 */
export function sanitizeMarkSummary(raw: unknown): DnaMarkSummary {
  if (typeof raw !== "object" || raw === null) return EMPTY;
  const record = raw as Record<string, unknown>;
  const head = cleanBits(record["mark"], SEGMENT_BITS);
  const bits = cleanCount(record["bits"]);
  const sha256 = cleanText(record["sha256"], 64);
  if (!head || !bits || !/^[0-9a-f]{64}$/i.test(sha256)) return EMPTY;
  return {
    read: true,
    bits,
    markers: cleanCount(record["markers"]),
    sha256: sha256.toLowerCase(),
    method: cleanText(record["method"], 300),
    provenance: cleanText(record["provenance"], 300),
    head,
  };
}

/** One bounded window of the code, at a clamped offset. */
export function markSegment(raw: unknown, offset: unknown): { read: boolean; offset: number; bits: string } {
  if (typeof raw !== "object" || raw === null) return { read: false, offset: 0, bits: "" };
  const record = raw as Record<string, unknown>;
  const mark = record["mark"];
  if (typeof mark !== "string" || !/^[01]+$/.test(mark)) return { read: false, offset: 0, bits: "" };
  const wanted = typeof offset === "number" && Number.isFinite(offset) ? Math.floor(offset) : 0;
  const clamped = Math.min(Math.max(0, wanted), Math.max(0, mark.length - 1));
  return { read: true, offset: clamped, bits: mark.slice(clamped, clamped + SEGMENT_BITS) };
}

async function readMarkStore(): Promise<unknown> {
  const raw = await readFile(
    join(homedir(), ".local", "share", "augie", "owner-dna-mark.json"),
    "utf8",
  );
  return JSON.parse(raw) as unknown;
}

export const getDnaMark = createServerFn({ method: "GET" }).handler(
  async (): Promise<DnaMarkSummary> => {
    try {
      return sanitizeMarkSummary(await readMarkStore());
    } catch {
      return EMPTY;
    }
  },
);

export const getDnaMarkSegment = createServerFn({ method: "GET" })
  .validator((input: unknown): { offset: number } => {
    const record = (typeof input === "object" && input !== null ? input : {}) as Record<
      string,
      unknown
    >;
    const offset = record["offset"];
    return { offset: typeof offset === "number" && Number.isFinite(offset) ? Math.floor(offset) : 0 };
  })
  .handler(async ({ data }): Promise<{ read: boolean; offset: number; bits: string }> => {
    try {
      return markSegment(await readMarkStore(), data.offset);
    } catch {
      return { read: false, offset: 0, bits: "" };
    }
  });
