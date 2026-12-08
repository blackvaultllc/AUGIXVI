/**
 * CORE MEMORY — the durable memory store on the operator's core machine
 * (Part 30, operator order 2026-11-21).
 *
 * The phone is a face; the core is the memory. Every surface the operator
 * talks to Augie from appends its exchanges HERE — on the Parrot's disk,
 * in the same protected directory as the operator registry and the gate
 * log — so a conversation survives the device, the browser, and the app
 * restart. Facts are extracted from exchanges (explicit "remember …"
 * statements, classified by the operator-memory rules) and LINKED back to
 * the exchange they came from.
 *
 * This module is the pure part: record shapes, JSONL shaping, recall.
 * The file store lives in coreMemoryStore.server.ts; the operator-gated
 * endpoints live in coreMemory.server.ts. Plain TS, unit-testable.
 */
import { classifyFact, createOperatorFact, parseRememberRequest } from "./operatorMemory";
import type { OperatorFactCategory } from "./operatorMemory";

export type CoreExchange = {
  kind: "exchange";
  id: string;
  at: string;
  /** Which surface the exchange happened on (stage, phone, test-area…). */
  surface: string;
  question: string;
  answer: string;
  /** The provider/source that actually answered — named, never hidden. */
  provider: string;
};

export type CoreFact = {
  kind: "fact";
  id: string;
  at: string;
  category: OperatorFactCategory;
  content: string;
  /** The exchange this fact was extracted from — the link. */
  sourceExchangeId: string;
};

export type CoreRecord = CoreExchange | CoreFact;

export const CORE_MEMORY_MAX_QUESTION = 2_000;
export const CORE_MEMORY_MAX_ANSWER = 24_000;

function isExchange(value: unknown): value is CoreExchange {
  if (!value || typeof value !== "object") return false;
  const r = value as Partial<CoreExchange>;
  return (
    r.kind === "exchange" &&
    typeof r.id === "string" &&
    typeof r.at === "string" &&
    typeof r.surface === "string" &&
    typeof r.question === "string" &&
    typeof r.answer === "string" &&
    typeof r.provider === "string"
  );
}

function isFact(value: unknown): value is CoreFact {
  if (!value || typeof value !== "object") return false;
  const r = value as Partial<CoreFact>;
  return (
    r.kind === "fact" &&
    typeof r.id === "string" &&
    typeof r.at === "string" &&
    typeof r.category === "string" &&
    typeof r.content === "string" &&
    typeof r.sourceExchangeId === "string"
  );
}

export function isCoreRecord(value: unknown): value is CoreRecord {
  return isExchange(value) || isFact(value);
}

/** One JSONL line → one record, or null when the line is torn/foreign. */
export function parseCoreMemoryLine(line: string): CoreRecord | null {
  try {
    const parsed: unknown = JSON.parse(line);
    return isCoreRecord(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export function parseCoreMemory(text: string): CoreRecord[] {
  return text
    .split("\n")
    .map((line) => parseCoreMemoryLine(line))
    .filter((r): r is CoreRecord => r !== null);
}

export function serializeCoreRecord(record: CoreRecord): string {
  return `${JSON.stringify(record)}\n`;
}

export function createCoreExchange(input: {
  question: string;
  answer: string;
  provider: string;
  surface: string;
  now?: Date;
  id?: string;
}): CoreExchange {
  const now = input.now ?? new Date();
  return {
    kind: "exchange",
    id:
      input.id ??
      `ex-${now.getTime()}-${Math.random().toString(36).slice(2, 8)}`,
    at: now.toISOString(),
    surface: input.surface.slice(0, 60),
    question: input.question.trim().slice(0, CORE_MEMORY_MAX_QUESTION),
    answer: input.answer.trim().slice(0, CORE_MEMORY_MAX_ANSWER),
    provider: input.provider.slice(0, 80) || "unknown",
  };
}

/**
 * Fact extraction from one exchange. Deliberately conservative: only an
 * explicit "remember …" statement in the operator's own words becomes a
 * fact — Augie never invents facts out of small talk. The fact links
 * back to its exchange.
 */
export function extractFacts(exchange: CoreExchange): CoreFact[] {
  const remember = parseRememberRequest(exchange.question);
  if (remember) {
    const fact = createOperatorFact(remember.content, classifyFact(remember.content), new Date(exchange.at));
    return [
      {
        kind: "fact",
        id: fact.id.replace(/^fact-/, "corefact-"),
        at: exchange.at,
        category: fact.category,
        content: fact.content,
        sourceExchangeId: exchange.id,
      },
    ];
  }
  // THE IMPORTANCE PASS (owner order 2026-12-08: "make sure Augie
  // always learns, retains important information, so the offline
  // database can build"). The remember-only rule above meant an
  // order, a decision, a correction, or a teaching stated plainly
  // in conversation was kept only as raw exchange text and never
  // distilled into the memory the brain actually recalls from.
  // This pass catches those — and only those: the operator's own
  // declarative statements carrying an unmistakable marker of the
  // classes the construct knowledge already uses (teachings and
  // standing orders, decisions, corrections, commitments, facts
  // about his people). Questions never teach. Small talk never
  // teaches. At most one fact per exchange, linked like any other.
  const important = parseImportantStatement(exchange.question);
  if (!important) return [];
  const fact = createOperatorFact(important.content, important.category, new Date(exchange.at));
  return [
    {
      kind: "fact",
      id: fact.id.replace(/^fact-/, "corefact-"),
      at: exchange.at,
      category: fact.category,
      content: fact.content,
      sourceExchangeId: exchange.id,
    },
  ];
}

type ImportantStatement = { content: string; category: OperatorFactCategory };

/**
 * The importance markers, strongest first. Each returns the fact's
 * content (the operator's own words, marker prefix stripped where
 * the marker is a label rather than part of the statement) or null.
 * Pure and pinned by tests: a statement with no marker is not a
 * fact, however interesting it sounds — the pass never guesses.
 */
export function parseImportantStatement(raw: string): ImportantStatement | null {
  const text = raw.trim().replace(/\s+/g, " ");
  if (text.length < 15) return null;
  // A question asks; it does not teach, decide, or correct.
  if (text.endsWith("?")) return null;
  // Dictated speech often drops the question mark — a request or
  // question stem at the head is still a question, never a fact.
  if (
    /^(?:what|who|whom|when|where|why|how|which|tell me|show me|give me|find me|can you|could you|would you|do you|does it|is there|are there|is it|are you)\b/i.test(
      text,
    )
  ) {
    return null;
  }

  const classified = (content: string, directive: boolean): ImportantStatement => {
    const category = classifyFact(content);
    return {
      content,
      // A teaching, order, decision, or correction the word-based
      // classifier cannot place is a standing obligation on the
      // house — the same class the owner's seeded teachings carry.
      category: category === "conversation" && directive ? "commitment" : category,
    };
  };

  // "remember" spoken mid-sentence ("Osiris, remember the gate…").
  const midRemember = text.match(/\bremember\b\s*(?:that\s+|this\s*[:,]?\s*)?(.+)$/i);
  if (midRemember && midRemember[1]!.trim().length >= 10) {
    return classified(midRemember[1]!.trim(), false);
  }
  // Corrections: his word against what stood before.
  const correction =
    text.match(/^(?:no|nope)[,!.]\s+(.+)$/is) ??
    text.match(/^actually[,!.]?\s+(.+)$/is) ??
    text.match(/\bcorrection\s*:\s*(.+)$/is);
  if (correction) return classified(correction[1]!.trim(), true);
  // Decisions: named as such, or stated as made.
  const decisionLabel = text.match(/\bdecision\s*:\s*(.+)$/is);
  if (decisionLabel) return classified(decisionLabel[1]!.trim(), true);
  if (/^(?:i|we)(?:'ve| have)? decided\b/i.test(text) || /\bgoing with\b/i.test(text)) {
    return classified(text, true);
  }
  // Standing orders and teachings: the rule from this moment on.
  if (
    /\bfrom now on\b/i.test(text) ||
    /\bthe rule is\b/i.test(text) ||
    /\bstanding (?:order|rule)\b/i.test(text) ||
    /^(?:never|always)\s+\w+/i.test(text)
  ) {
    return classified(text, true);
  }
  // Commitments in his own voice: "I will …", "I'll …", "we will …".
  if (/^(?:i|we)\s+(?:will|shall|promise)\b/i.test(text) || /^i'll\b/i.test(text)) {
    return classified(text, true);
  }
  // Facts about his people: "my daughter … is / lives / works …".
  if (
    /\b(?:my|his|her|their)\s+(?:daughter|son|sister|brother|mother|father|wife|husband|friend|client|tenant|manager)\b[^.!?]*\b(?:is|named|called|lives|works|stays)\b/i.test(
      text,
    )
  ) {
    return classified(text, false);
  }
  return null;
}

function normalize(text: string): string {
  return text
    .toLocaleLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Recall: facts first (they are the distilled memory), then exchanges
 * whose question/answer overlap the query. Deterministic, no embeddings,
 * nothing invented — a record either matches on its own words or it
 * does not come back.
 */
export function recallCoreMemory(
  records: CoreRecord[],
  query: string,
  limit = 5,
): CoreRecord[] {
  const terms = normalize(query)
    .split(" ")
    .filter((term) => term.length > 2);
  if (terms.length === 0) return [];
  const scored = records
    .map((record) => {
      const haystack = normalize(
        record.kind === "fact" ? record.content : `${record.question} ${record.answer}`,
      );
      const hits = terms.filter((term) => haystack.includes(term)).length;
      return { record, score: hits / terms.length, hits };
    })
    .filter((entry) => entry.hits > 0 && entry.score >= 0.34);
  scored.sort((a, b) => {
    const kindScore = (r: CoreRecord) => (r.kind === "fact" ? 1 : 0);
    return (
      b.score - a.score ||
      kindScore(b.record) - kindScore(a.record) ||
      b.record.at.localeCompare(a.record.at)
    );
  });
  return scored.slice(0, limit).map((entry) => entry.record);
}

const RECALL_BLOCK_CLIP = 300;

/**
 * The recalled records as a prompt block — the shape every brain
 * path (the cloud pipe's persona, the local stage) puts in front
 * of the model so a retained record can actually be USED in the
 * reply, not merely stored. Facts carry their class and date;
 * exchanges carry the question and the answer's head. Empty in,
 * empty out: no records, no block, and the brain honestly has
 * nothing recalled for this question.
 */
export function formatCoreRecallBlock(records: CoreRecord[], limit = 6): string {
  const chosen = records.slice(0, limit);
  if (chosen.length === 0) return "";
  const clip = (text: string) =>
    text.length > RECALL_BLOCK_CLIP ? `${text.slice(0, RECALL_BLOCK_CLIP)}…` : text;
  const lines = chosen.map((record) => {
    const day = record.at.slice(0, 10);
    return record.kind === "fact"
      ? `- (fact · ${record.category} · ${day}) ${clip(record.content)}`
      : `- (exchange · ${day}) Q: ${clip(record.question)} A: ${clip(record.answer)}`;
  });
  return (
    "[WHAT YOU REMEMBER — recalled from your core memory for this question. " +
    "Use it. Never say you do not remember what stands here.]\n" +
    lines.join("\n")
  );
}
