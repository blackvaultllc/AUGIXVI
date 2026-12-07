/**
 * UNIFIED SEARCH — THE BATCOMPUTER PULL (owner order
 * 2026-12-07, Part G-1): one search from the bar across
 * everything the construct holds — core memory (facts and
 * exchanges: the conversations and decisions record, LYLA /
 * HOMER in the comic amendment), the Ledger, the Case Room,
 * patrol and invoice records, and notifications. Every hit
 * names its source room; a room that cannot be reached on
 * this copy is named as unavailable, never silently skipped
 * and never filled with invented results (bridge law: the
 * core stores live on the home core; the online copy says
 * what it cannot reach).
 *
 * This module is the pure half: normalized records in,
 * ranked hits out. The gathering lives in
 * constructSearch.server.ts; the window is
 * UnifiedSearchWindow.tsx.
 */

export type SearchSourceRoom =
  | "Core memory"
  | "Conversations & decisions"
  | "The Ledger"
  | "Case Room"
  | "Patrol & invoices"
  | "Notifications";

export interface SearchRecord {
  room: SearchSourceRoom;
  /** The record's own title or first line. */
  title: string;
  /** The text the search reads (title included by the gatherer where apt). */
  text: string;
  /** ISO time of the record, when it carries one. */
  at: string | null;
  /** The record's confidence label (Part H-1), where the
   *  record carries a class — core memory records do. */
  label?: string;
}

export interface SearchHit extends SearchRecord {
  /** The matched excerpt, trimmed around the first match. */
  excerpt: string;
  /** How many query terms the record carries. */
  matchedTerms: number;
}

export interface UnifiedSearchResult {
  hits: SearchHit[];
  /** Rooms that were searched and answered (even with no hits). */
  searchedRooms: SearchSourceRoom[];
  /** Rooms this copy could not reach — stated, never hidden. */
  unavailableRooms: SearchSourceRoom[];
}

const MAX_HITS = 40;
const EXCERPT_RADIUS = 90;

export function searchTerms(query: string): string[] {
  return query
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((term) => term.length >= 2);
}

function excerptAround(text: string, term: string): string {
  const at = text.toLowerCase().indexOf(term);
  if (at < 0) return text.slice(0, EXCERPT_RADIUS * 2).trim();
  const start = Math.max(0, at - EXCERPT_RADIUS);
  const end = Math.min(text.length, at + term.length + EXCERPT_RADIUS);
  return `${start > 0 ? "…" : ""}${text.slice(start, end).trim()}${end < text.length ? "…" : ""}`;
}

/**
 * Rank records against the query: a record must carry at
 * least one term; more terms and a title match rank higher;
 * newer records win ties. Deterministic — the same pull
 * gives the same order on both copies.
 */
export function rankSearchRecords(records: readonly SearchRecord[], query: string): SearchHit[] {
  const terms = searchTerms(query);
  if (terms.length === 0) return [];
  const hits: (SearchHit & { titleHits: number })[] = [];
  for (const record of records) {
    const haystack = `${record.title} ${record.text}`.toLowerCase();
    const matched = terms.filter((term) => haystack.includes(term));
    if (matched.length === 0) continue;
    const titleHits = terms.filter((term) => record.title.toLowerCase().includes(term)).length;
    hits.push({
      ...record,
      excerpt: excerptAround(record.text || record.title, matched[0]!),
      matchedTerms: matched.length,
      titleHits,
    });
  }
  hits.sort((a, b) => {
    if (b.matchedTerms !== a.matchedTerms) return b.matchedTerms - a.matchedTerms;
    if (b.titleHits !== a.titleHits) return b.titleHits - a.titleHits;
    return (b.at ?? "").localeCompare(a.at ?? "");
  });
  return hits.slice(0, MAX_HITS).map(({ titleHits: _dropped, ...hit }) => hit);
}

export function buildUnifiedResult(
  records: readonly SearchRecord[],
  query: string,
  searchedRooms: readonly SearchSourceRoom[],
  unavailableRooms: readonly SearchSourceRoom[],
): UnifiedSearchResult {
  return {
    hits: rankSearchRecords(records, query),
    searchedRooms: [...searchedRooms],
    unavailableRooms: [...unavailableRooms],
  };
}
