/**
 * SUPERINTELLIGENCE WATCH (owner order 2026-12-07): AUGI
 * keeps watch on the field — and adds NOTHING on its own.
 * What it finds becomes a PROPOSAL: what was found, why it
 * matters to the construct, what exactly it would add, and
 * where it would sit. Montu reviews first and flags his
 * concerns with his reasoning (he advises and flags; he
 * never silently blocks the owner). The owner decides; he
 * can bypass Montu at any time — that right is written
 * here, in the type itself. Approved proposals are added
 * through the normal one-build path; denied ones stay on
 * the record as denied, with the reason.
 *
 * The proposal pipeline is built. The autonomous scanner
 * that would trawl the field on its own is NOT built — a
 * proposal is filed by the watch's operator-side process
 * and graded honestly as such.
 */

export type ProposalStatus = "proposed" | "approved" | "denied";

export interface WatchProposal {
  id: string;
  at: string;
  /** What was found, in plain words. */
  found: string;
  /** Why it is relevant to the construct. */
  relevance: string;
  /** What exactly would be added. */
  addition: string;
  /** Where it would sit in the construct. */
  seat: string;
  /** Montu's flag: the law/protection concern and his
   *  reasoning, or null when he raised none. A flag advises;
   *  it never blocks the owner's decision. */
  montuFlag: string | null;
  status: ProposalStatus;
  /** The owner's reason, recorded when he decides. */
  decisionReason: string | null;
  decidedAt: string | null;
}

export interface WatchFile {
  proposals: WatchProposal[];
}

export function emptyWatchFile(): WatchFile {
  return { proposals: [] };
}

export function sanitizeWatchFile(raw: unknown): WatchFile {
  if (typeof raw !== "object" || raw === null) return emptyWatchFile();
  const proposals = (raw as { proposals?: unknown }).proposals;
  if (!Array.isArray(proposals)) return emptyWatchFile();
  const clean: WatchProposal[] = [];
  for (const item of proposals) {
    if (typeof item !== "object" || item === null) continue;
    const p = item as Partial<WatchProposal>;
    if (
      typeof p.id !== "string" ||
      typeof p.at !== "string" ||
      typeof p.found !== "string" ||
      typeof p.relevance !== "string" ||
      typeof p.addition !== "string" ||
      typeof p.seat !== "string"
    ) {
      continue;
    }
    clean.push({
      id: p.id,
      at: p.at,
      found: p.found,
      relevance: p.relevance,
      addition: p.addition,
      seat: p.seat,
      montuFlag: typeof p.montuFlag === "string" ? p.montuFlag : null,
      status: p.status === "approved" || p.status === "denied" ? p.status : "proposed",
      decisionReason: typeof p.decisionReason === "string" ? p.decisionReason : null,
      decidedAt: typeof p.decidedAt === "string" ? p.decidedAt : null,
    });
  }
  return { proposals: clean.slice(-100) };
}

/** Decide a proposal — the owner's word only. Approval
 *  records the decision for the one-build path; it builds
 *  nothing by itself, and the record says so. */
export function decideProposal(
  file: WatchFile,
  id: string,
  decision: "approved" | "denied",
  reason: string,
  at: string,
): WatchFile {
  return {
    proposals: file.proposals.map((p) =>
      p.id === id ? { ...p, status: decision, decisionReason: reason, decidedAt: at } : p,
    ),
  };
}
