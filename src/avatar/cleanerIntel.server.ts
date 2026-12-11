/**
 * CLEANER INTELLIGENCE — THE DECK SIDE OF THE ROAD (owner
 * addition, voice call 2026-12-11 ~11:43 CST).
 *
 * His consent-based device cleaner (design on record;
 * being proven separately in its own sandbox — NOT built
 * here) feeds its analytics into K30: when the cleaner
 * exists, its VERIFIED findings land in the intelligence
 * store the construct learns from — the harmful file's
 * name, and how the threat got in — WITH THE CLIENT'S
 * RESEARCH CONSENT ONLY. A finding without consent on it
 * does not stand here: the sanitizer drops it at the door,
 * whatever wrote the store.
 *
 * THE STORE: ~/.local/share/augie/cleaner-findings.json on
 * the core (owner-only ground, the house pattern). The
 * cleaner will write it when it is proven; this module
 * only READS it for the deck. An absent or unreadable
 * store answers read: false — the deck then shows that
 * the store did not answer, never a guessed-at empty.
 *
 * THE LINK: from K30 he can send the cleaner link to a
 * person or open it on a system he is working on. The
 * link stands in the server store (env CLEANER_LINK_URL)
 * when the cleaner is proven; until then it answers null
 * and the deck's doors stand closed and say why. Nothing
 * here sends anything — the deck copies the link for HIM
 * to send (his engage law stands over every send).
 */
import { createServerFn } from "@tanstack/react-start";
import { readFile } from "node:fs/promises";
import { homedir } from "node:os";
import { join } from "node:path";

export interface CleanerFinding {
  /** When the finding was recorded (ISO, as written). */
  at: string;
  /** The harmful file's name, as the cleaner verified it. */
  fileName: string;
  /** How the threat got in, as the cleaner verified it. */
  vector: string;
  /** The client's research consent — only true stands. */
  consent: true;
}

function cleanText(v: unknown, max: number): string {
  return typeof v === "string" ? v.trim().slice(0, max) : "";
}

/**
 * The consent gate, enforced at the read: only well-formed
 * findings WITH research consent stand. Anything else in
 * the store — unconsented, malformed, oversized — is
 * dropped here and never reaches the deck or the learning
 * record this surface feeds.
 */
export function sanitizeFindings(raw: unknown): CleanerFinding[] {
  if (!Array.isArray(raw)) return [];
  const out: CleanerFinding[] = [];
  for (const entry of raw) {
    if (typeof entry !== "object" || entry === null) continue;
    const record = entry as Record<string, unknown>;
    if (record["consent"] !== true) continue;
    const fileName = cleanText(record["fileName"], 300);
    const vector = cleanText(record["vector"], 1000);
    const at = cleanText(record["at"], 64);
    if (!fileName || !vector) continue;
    out.push({ at, fileName, vector, consent: true });
    if (out.length >= 200) break;
  }
  return out;
}

/** The cleaner link, when it stands in the server store —
 *  an http(s) URL or nothing. */
export function cleanerLinkFromEnv(env: Record<string, string | undefined>): string | null {
  const raw = (env["CLEANER_LINK_URL"] ?? "").trim();
  if (!raw) return null;
  try {
    const url = new URL(raw);
    return url.protocol === "https:" || url.protocol === "http:" ? url.toString() : null;
  } catch {
    return null;
  }
}

export interface CleanerIntelState {
  /** The store answered (an absent store has not). */
  read: boolean;
  findings: CleanerFinding[];
  linkUrl: string | null;
}

export const getCleanerIntel = createServerFn({ method: "GET" }).handler(
  async (): Promise<CleanerIntelState> => {
    const linkUrl = cleanerLinkFromEnv(process.env);
    try {
      const raw = await readFile(
        join(homedir(), ".local", "share", "augie", "cleaner-findings.json"),
        "utf8",
      );
      const parsed: unknown = JSON.parse(raw);
      return { read: true, findings: sanitizeFindings(parsed), linkUrl };
    } catch {
      return { read: false, findings: [], linkUrl };
    }
  },
);
