/**
 * THE STARTUP LINE — L.Y.L.A. (owner order 2026-12-07,
 * Part G-4): on operator sign-in, Osiris's first bubble is
 * ONE short "what changed" line — new notifications by
 * category, the brain on duty, the sector status — computed
 * FRESH from the records at that moment. It never replays
 * old conversation data: the owner reported the construct
 * "said a bunch of things at one time... pulling up old
 * data" at startup (2026-12-07), and this line is the
 * replacement — counts and states, no transcripts. If
 * nothing changed, the line says so in a few words.
 */

export interface StartupFacts {
  /** Unread notifications per tab. */
  unreadDeities: number;
  unreadContracts: number;
  unreadAgents: number;
  /** The brain first in the order that can answer here. */
  brainOnDuty: string | null;
  /** Sector state in a few words, or null when unrecorded. */
  sectorStatus: string | null;
}

export function composeStartupLine(facts: StartupFacts): string {
  const parts: string[] = [];
  const total = facts.unreadDeities + facts.unreadContracts + facts.unreadAgents;
  if (total === 0) {
    parts.push("Nothing new since you were last here");
  } else {
    const byCategory: string[] = [];
    if (facts.unreadAgents > 0) byCategory.push(`${facts.unreadAgents} from your agents`);
    if (facts.unreadContracts > 0) byCategory.push(`${facts.unreadContracts} from contracts`);
    if (facts.unreadDeities > 0) byCategory.push(`${facts.unreadDeities} from the house`);
    parts.push(`New word: ${byCategory.join(", ")}`);
  }
  if (facts.brainOnDuty) parts.push(`${facts.brainOnDuty} is on duty`);
  if (facts.sectorStatus) parts.push(`the sector is ${facts.sectorStatus}`);
  return `${parts.join(" — ")}.`;
}
