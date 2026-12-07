/**
 * CONFIDENCE LABELING + CONTRADICTION FLAGS (owner order
 * 2026-12-07, Part H-1, from the master-prompt review — the
 * construct is anchored; only these additions were taken):
 *
 * Every answer and every memory carries its grade, in the
 * owner's own doctrine: PROVEN / THEORETICAL / NOT POC.
 * Memory entries keep their class: verified fact /
 * owner-provided / hypothesis / generated. And when new
 * information CONFLICTS with a stored core-memory fact, the
 * conflict is flagged to the owner — never a silent
 * overwrite. The flag rides the Ledger (an events-log note),
 * where his unified search finds it like everything else.
 *
 * The contradiction check is a heuristic, and says so: same
 * category, heavy subject overlap, and a flipped sign — a
 * negation appearing or disappearing, or a number that
 * changed. It flags for his eye; it decides nothing.
 */
import type { CoreFact, CoreRecord } from "./coreMemory";

export type ConfidenceGrade = "PROVEN" | "THEORETICAL" | "NOT POC";

export type MemoryClass = "verified fact" | "owner-provided" | "hypothesis" | "generated";

/** The class of a core record, from what the record itself is. */
export function classOfCoreRecord(record: CoreRecord): MemoryClass {
  if (record.kind === "exchange") return "generated";
  // Facts extracted from his own "remember" statements and
  // his recorded commitments are his word, entered by him.
  return record.category === "conversation" ? "generated" : "owner-provided";
}

/** The grade a class carries until stronger proof lands. */
export function gradeOfClass(memoryClass: MemoryClass): ConfidenceGrade {
  switch (memoryClass) {
    case "verified fact":
      return "PROVEN";
    case "owner-provided":
      return "PROVEN";
    case "hypothesis":
      return "THEORETICAL";
    case "generated":
      return "NOT POC";
  }
}

/** The visible label an answer or record carries. */
export function confidenceLabel(record: CoreRecord): string {
  const memoryClass = classOfCoreRecord(record);
  return `${gradeOfClass(memoryClass)} — ${memoryClass}`;
}

const NEGATIONS = ["not", "no", "never", "isn't", "aren't", "wasn't", "don't", "doesn't", "cannot", "can't"];

function terms(text: string): string[] {
  return text
    .toLowerCase()
    .split(/[^a-z0-9']+/)
    .filter((t) => t.length >= 3);
}

function numbers(text: string): string[] {
  return text.match(/\d+(?:\.\d+)?/g) ?? [];
}

function hasNegation(text: string): boolean {
  const lower = ` ${text.toLowerCase()} `;
  return NEGATIONS.some((n) => lower.includes(` ${n} `) || lower.includes(` ${n}'`));
}

export interface ContradictionFlag {
  existingId: string;
  existingContent: string;
  reason: string;
}

/**
 * Flag a candidate fact that conflicts with a stored one:
 * same category, the subjects substantially the same, and
 * the sign flipped (negation) or a number changed. Returns
 * the first conflict found, or null. Heuristic — the flag
 * asks the owner's eye; it never rewrites the record.
 */
export function detectContradiction(
  existing: readonly CoreFact[],
  candidate: CoreFact,
): ContradictionFlag | null {
  const candidateTerms = new Set(terms(candidate.content));
  if (candidateTerms.size === 0) return null;
  for (const fact of existing) {
    if (fact.category !== candidate.category) continue;
    if (fact.content === candidate.content) continue;
    const factTerms = terms(fact.content);
    if (factTerms.length === 0) continue;
    const shared = factTerms.filter((t) => candidateTerms.has(t)).length;
    const overlap = shared / Math.min(factTerms.length, candidateTerms.size);
    if (overlap < 0.6) continue;
    if (hasNegation(fact.content) !== hasNegation(candidate.content)) {
      return {
        existingId: fact.id,
        existingContent: fact.content,
        reason: "the new statement reverses the stored one (a negation flipped)",
      };
    }
    const a = numbers(fact.content);
    const b = numbers(candidate.content);
    if (a.length > 0 && b.length > 0 && a.join(",") !== b.join(",")) {
      return {
        existingId: fact.id,
        existingContent: fact.content,
        reason: `the numbers differ (stored: ${a.join(", ")}; new: ${b.join(", ")})`,
      };
    }
  }
  return null;
}
