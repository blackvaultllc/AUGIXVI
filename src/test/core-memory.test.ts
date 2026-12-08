import { describe, expect, it } from "vitest";
import {
  createCoreExchange,
  extractFacts,
  formatCoreRecallBlock,
  parseCoreMemory,
  parseImportantStatement,
  recallCoreMemory,
  serializeCoreRecord,
  type CoreRecord,
} from "@/avatar/coreMemory";

const now = new Date("2026-11-22T10:00:00.000Z");

describe("core memory records", () => {
  it("round-trips through JSONL and skips torn lines", () => {
    const exchange = createCoreExchange({
      question: "remember my call sign is Captain",
      answer: "Kept.",
      provider: "Ollama",
      surface: "stage",
      now,
      id: "ex-1",
    });
    const text = `${serializeCoreRecord(exchange)}{"torn\nnot json\n`;
    const parsed = parseCoreMemory(text);
    expect(parsed).toHaveLength(1);
    expect(parsed[0]).toEqual(exchange);
  });

  it("extracts a linked fact from an explicit remember statement only", () => {
    const exchange = createCoreExchange({
      question: "remember my daughter's name is Khadija",
      answer: "Kept.",
      provider: "Ollama",
      surface: "phone",
      now,
      id: "ex-2",
    });
    const facts = extractFacts(exchange);
    expect(facts).toHaveLength(1);
    expect(facts[0]!.category).toBe("family");
    expect(facts[0]!.content).toContain("Khadija");
    expect(facts[0]!.sourceExchangeId).toBe("ex-2");

    const smallTalk = createCoreExchange({
      question: "what time is it",
      answer: "Ten.",
      provider: "Ollama",
      surface: "phone",
      now,
      id: "ex-3",
    });
    expect(extractFacts(smallTalk)).toEqual([]);
  });

  it("the importance pass distills orders, decisions, corrections, and teachings stated plainly", () => {
    const cases: { question: string; category: string; contentHas: string }[] = [
      {
        question: "From now on the gate code rotates every Sunday night",
        category: "commitment",
        contentHas: "gate code rotates",
      },
      {
        question: "Never send an invoice before the report is filed",
        category: "deal",
        contentHas: "Never send an invoice",
      },
      {
        question: "We decided the drone build moves to the Parrot bench",
        category: "commitment",
        contentHas: "drone build moves",
      },
      {
        question: "Decision: the camera budget is capped at three hundred",
        category: "commitment",
        contentHas: "camera budget is capped",
      },
      {
        question: "No, the west camera is Bes, not Bastet",
        category: "commitment",
        contentHas: "west camera is Bes",
      },
      {
        question: "Correction: Violet's share is thirty five percent",
        category: "commitment",
        contentHas: "Violet's share",
      },
      {
        question: "My sister Violet lives in California now",
        category: "family",
        contentHas: "sister Violet lives in California",
      },
      {
        question: "I will finish the Sentinel shell by Friday",
        category: "commitment",
        contentHas: "Sentinel shell by Friday",
      },
      {
        question: "Osiris, remember the shop key hangs by the back door",
        category: "conversation",
        contentHas: "shop key hangs by the back door",
      },
    ];
    for (const [index, c] of cases.entries()) {
      const exchange = createCoreExchange({
        question: c.question,
        answer: "Understood.",
        provider: "Ollama",
        surface: "stage",
        now,
        id: `ex-imp-${index}`,
      });
      const facts = extractFacts(exchange);
      expect(facts, c.question).toHaveLength(1);
      expect(facts[0]!.category, c.question).toBe(c.category);
      expect(facts[0]!.content, c.question).toContain(c.contentHas);
      expect(facts[0]!.sourceExchangeId).toBe(`ex-imp-${index}`);
    }
  });

  it("the importance pass never learns from questions, requests, or small talk", () => {
    const silent = [
      "what is my daughter's name",
      "What time does the parts store close?",
      "tell me what my sister's address is",
      "can you check the west camera for me",
      "hello, how is the watch tonight",
      "Check out that list for me on screen.",
      "good work on the report today",
    ];
    for (const [index, question] of silent.entries()) {
      const exchange = createCoreExchange({
        question,
        answer: "…",
        provider: "Ollama",
        surface: "stage",
        now,
        id: `ex-quiet-${index}`,
      });
      expect(extractFacts(exchange), question).toEqual([]);
      expect(parseImportantStatement(question), question).toBeNull();
    }
  });

  it("formats recalled records as a prompt block — facts classed and dated, empty stays empty", () => {
    const exchange = createCoreExchange({
      question: "remember my daughter's name is Khadija",
      answer: "Kept.",
      provider: "Ollama",
      surface: "stage",
      now,
      id: "ex-block",
    });
    const records: CoreRecord[] = [exchange, ...extractFacts(exchange)];
    const block = formatCoreRecallBlock(records);
    expect(block).toContain("[WHAT YOU REMEMBER");
    expect(block).toContain("(fact · family · 2026-11-22)");
    expect(block).toContain("Khadija");
    expect(block).toContain("(exchange · 2026-11-22)");
    expect(formatCoreRecallBlock([])).toBe("");
  });

  it("recalls facts before exchanges and never invents a match", () => {
    const exchange = createCoreExchange({
      question: "remember my daughter's name is Khadija",
      answer: "Kept. I will remember that your daughter's name is Khadija.",
      provider: "Ollama",
      surface: "stage",
      now,
      id: "ex-4",
    });
    const records: CoreRecord[] = [exchange, ...extractFacts(exchange)];
    const hits = recallCoreMemory(records, "what is my daughter's name");
    expect(hits.length).toBeGreaterThan(0);
    expect(hits[0]!.kind).toBe("fact");
    expect(recallCoreMemory(records, "quantum chromodynamics lecture")).toEqual([]);
  });
});
