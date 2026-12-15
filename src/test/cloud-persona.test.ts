import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import {
  OSIRIS_CLOUD_SYSTEM_PROMPT,
  containsStrangerForm,
  personaChatMessages,
  personaGeminiBody,
} from "@/avatar/personaPrompt";

/**
 * THE CLOUD PIPE'S PERSONA (owner order 2026-12-08, from his
 * live session): Osiris greeted the Captain with a stranger's
 * disclaimer — "good to meet you... I'm an AI, so I don't carry
 * memories between conversations and this is the first time I'm
 * hearing your story." The words came from the server brain
 * pipe: it sent his message to the cloud providers with NO
 * system prompt, so the first keyed provider answered as a
 * generic assistant in Osiris's place.
 *
 * The law pinned here: every layer of the pipe carries the
 * persona — the OpenAI-shaped brains and Ollama get it as a
 * system message, Gemini as a systemInstruction — and an
 * answer that still leaks a stranger form is refused by the
 * guard and failed over, never spoken. The stand-in's own
 * lines (simulatedAI) carry none of the forms either.
 */

/** The exact shape the Captain pasted back to the main chat. */
const LEAKED_GREETING =
  "Good to meet you. Thank you for the kind words. I'm glad you're here. " +
  "I should be upfront that I'm an AI, so I don't carry memories between " +
  "conversations and this is the first time I'm hearing your story. But I'm " +
  "happy to be part of your journey in whatever way is useful.";

describe("the persona the pipe now carries", () => {
  it("names the seat, the construct, and the creator — with his true names", () => {
    // THE SEAT (restored 2026-12-09 ~21:15 CST): the pipe's
    // answers render at Osiris's seat — the persona seats him
    // as the speaker, with Ma'at standing above the house as
    // its standard, never his speaking name.
    expect(OSIRIS_CLOUD_SYSTEM_PROMPT).toContain("You are King Zero");
    expect(OSIRIS_CLOUD_SYSTEM_PROMPT).toContain("never name yourself Ma'at or Anubis");
    expect(OSIRIS_CLOUD_SYSTEM_PROMPT).toContain("the personal assistant at the core of Augie");
    expect(OSIRIS_CLOUD_SYSTEM_PROMPT).toContain("Augie");
    expect(OSIRIS_CLOUD_SYSTEM_PROMPT).toContain("IEM");
    expect(OSIRIS_CLOUD_SYSTEM_PROMPT).toContain("Domenick Arlon Hall");
    expect(OSIRIS_CLOUD_SYSTEM_PROMPT).toContain("King Zero");
    expect(OSIRIS_CLOUD_SYSTEM_PROMPT).toContain("Triple Zero");
  });

  it("states the memory truth: he carries the core memory and never meets the Captain first-time", () => {
    expect(OSIRIS_CLOUD_SYSTEM_PROMPT).toContain("You carry memory");
    expect(OSIRIS_CLOUD_SYSTEM_PROMPT).toContain("core memory of this construct");
    expect(OSIRIS_CLOUD_SYSTEM_PROMPT).toContain("never meeting him for the first time");
    expect(OSIRIS_CLOUD_SYSTEM_PROMPT).toContain("does not reset when a conversation ends");
  });

  it("gives the plain absence form: not on record, one line, no lecture", () => {
    expect(OSIRIS_CLOUD_SYSTEM_PROMPT).toContain("do not have it on record");
    expect(OSIRIS_CLOUD_SYSTEM_PROMPT).toContain("no lecture");
  });

  it("bans the disclaimer opening outright", () => {
    expect(OSIRIS_CLOUD_SYSTEM_PROMPT).toContain("not a generic assistant");
    expect(OSIRIS_CLOUD_SYSTEM_PROMPT).toContain("Never open by announcing");
    expect(OSIRIS_CLOUD_SYSTEM_PROMPT).toContain("never disclaim your nature, your memory, or your limits");
  });

  it("the persona itself speaks no stranger form — it passes its own guard", () => {
    expect(containsStrangerForm(OSIRIS_CLOUD_SYSTEM_PROMPT)).toBe(false);
  });
});

describe("every provider shape carries the persona — none is spoken to bare", () => {
  const history = [
    { role: "user", content: "Earlier words." },
    { role: "assistant", content: "Earlier answer." },
  ];

  it("the OpenAI-shaped list opens with the persona as a system message", () => {
    const messages = personaChatMessages(history, "Speak, Osiris.");
    expect(messages[0]).toEqual({ role: "system", content: OSIRIS_CLOUD_SYSTEM_PROMPT });
    expect(messages[1]).toEqual(history[0]);
    expect(messages[2]).toEqual(history[1]);
    expect(messages[3]).toEqual({ role: "user", content: "Speak, Osiris." });
  });

  it("the Gemini body carries the persona as systemInstruction", () => {
    const body = personaGeminiBody(history, "Speak, Osiris.");
    expect(body.systemInstruction.parts[0]?.text).toBe(OSIRIS_CLOUD_SYSTEM_PROMPT);
    expect(body.contents[0]?.role).toBe("user");
    expect(body.contents[1]?.role).toBe("model");
    expect(body.contents[2]?.parts[0]?.text).toBe("Speak, Osiris.");
  });

  it("the pipe's source wires the persona into all three branches and the guard onto the answer", () => {
    const source = readFileSync(
      resolve(process.cwd(), "src/avatar/cloud/brainPipe.server.ts"),
      "utf8",
    );
    // Gemini branch, Ollama branch, and the OpenAI-shaped branch
    // all build their requests from the persona builders — each
    // carrying the recall block the pipe recalled for this ask
    // (the recall road, owner order 2026-12-08).
    expect(source).toContain("personaGeminiBody(data.history ?? [], data.message, contextBlock)");
    expect(
      source.match(/personaChatMessages\(data\.history \?\? \[\], data\.message, contextBlock\)/g),
    ).toHaveLength(2);
    // The recall is earned before the failover loop, under the
    // operator's verified session — never asserted, never faked.
    // It rides under the dead-bridge cap (owner field report
    // 2026-12-09 ~20:13 CST): settleWithin bounds the road so a
    // powered-off home core can never delay the keys.
    expect(source).toContain("recallForAsk(data.accessToken, data.message)");
    expect(source).toContain("settleWithin(");
    expect(source).toContain("RECALL_ROAD_TIMEOUT_MS");
    expect(source).toContain("verifySupabaseOperatorSession");
    expect(source).toContain("readCoreRecords(accessToken)");
    // The guard stands between any provider's answer and the Captain.
    expect(source).toContain("containsStrangerForm(answer)");
    expect(source).toContain("answered as a stranger — persona refused");
  });
});

describe("the recall road — retained memory rides under the persona", () => {
  const block =
    "[WHAT YOU REMEMBER — recalled from your core memory for this question.]\n" +
    "- (fact · family · 2026-12-07) daughter's name is Khadija";

  it("the OpenAI-shaped list appends the recall block under the persona, never over it", () => {
    const messages = personaChatMessages([], "What is my daughter's name?", block);
    expect(messages[0]?.content).toBe(`${OSIRIS_CLOUD_SYSTEM_PROMPT}\n${block}`);
    expect(messages[0]?.content.startsWith(OSIRIS_CLOUD_SYSTEM_PROMPT)).toBe(true);
  });

  it("the Gemini body carries persona plus recall as its systemInstruction", () => {
    const body = personaGeminiBody([], "What is my daughter's name?", block);
    expect(body.systemInstruction.parts[0]?.text).toBe(
      `${OSIRIS_CLOUD_SYSTEM_PROMPT}\n${block}`,
    );
  });

  it("no recall block — the persona rides exactly as it always has", () => {
    const messages = personaChatMessages([], "Speak, Osiris.");
    expect(messages[0]).toEqual({ role: "system", content: OSIRIS_CLOUD_SYSTEM_PROMPT });
    const body = personaGeminiBody([], "Speak, Osiris.", "");
    expect(body.systemInstruction.parts[0]?.text).toBe(OSIRIS_CLOUD_SYSTEM_PROMPT);
  });

  it("the recall block itself speaks no stranger form", () => {
    expect(containsStrangerForm(block)).toBe(false);
  });
});

describe("the stranger guard", () => {
  it("refuses the exact greeting the Captain pasted back", () => {
    expect(containsStrangerForm(LEAKED_GREETING)).toBe(true);
  });

  it("refuses each stranger form on its own", () => {
    for (const form of [
      "I'm an AI, so I can't remember that.",
      "As an AI, I don't have personal experiences.",
      "I don't carry memories between sessions, I'm afraid.",
      "This is the first time we've spoken.",
      "That is the first time I'm hearing about your daughter.",
      "I do not have a memory of our last talk.",
      "Each conversation starts fresh for me.",
      "As a large language model, I cannot browse.",
    ]) {
      expect(containsStrangerForm(form), form).toBe(true);
    }
  });

  it("passes the construct's own voice untouched", () => {
    for (const line of [
      "I hear you, Zero.",
      "I do not have that on record, Zero.",
      "Understood, Zero. I stand ready for your next word.",
      "Yes, Domenick. It is being seen to.",
      "Anubis did not create me — the Captain built us both.",
    ]) {
      expect(containsStrangerForm(line), line).toBe(false);
    }
  });
});

describe("the stand-in never speaks the stranger forms either", () => {
  it("simulatedAI's source carries none of them — its fallback lines are the Captain's forms", () => {
    const source = readFileSync(resolve(process.cwd(), "src/avatar/simulatedAI.ts"), "utf8");
    expect(containsStrangerForm(source)).toBe(false);
    expect(source).toContain("I hear you, Zero.");
    expect(source).toContain("I am listening, Zero.");
    expect(source).not.toContain("Captain.");
  });
});
