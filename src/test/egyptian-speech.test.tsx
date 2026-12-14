import { render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AvatarBridge } from "@/avatar/AvatarBridge";
import {
  EGYPTIAN_PHRASES,
  EGYPTIAN_PHRASE_BY_ID,
  EGYPTIAN_ROTATION,
  createEgyptianGate,
  withEgyptian,
} from "@/avatar/egyptianSpeech";
import { GOD_GREETINGS } from "@/avatar/godStage";
import { greetOperator } from "@/avatar/greeting";
import { attachOllamaAI } from "@/avatar/ollamaAI";
import { attachSimulatedAI } from "@/avatar/simulatedAI";
import { SpeechBubble } from "@/avatar/SpeechBubble";

/**
 * THE GODS SPEAK OLD EGYPT — OCCASIONALLY (owner order
 * 2026-11-29 ~01:21 CST, corrected ~01:26 CST): a god's
 * speech carries an ancient Egyptian phrase + its meaning
 * at random — it can happen once, it can happen later on —
 * and most lines stay exactly as they are. These pins hold
 * BOTH halves: phrases land (voice and caption together),
 * and plain lines remain plain. The line sets themselves
 * are never rewritten — the gate lives in the speech path.
 */

const spokenOf = (line: string): string | null => {
  for (const entry of EGYPTIAN_ROTATION) {
    const prefix = `${entry.spoken}. ${entry.meaning}. `;
    if (line.startsWith(prefix)) return entry.id;
  }
  return null;
};

describe("the phrase bank — shared, attested, complete", () => {
  it("every entry carries transliteration, a speakable form, and a meaning", () => {
    expect(EGYPTIAN_PHRASES.length).toBeGreaterThanOrEqual(12);
    for (const entry of EGYPTIAN_PHRASES) {
      expect(entry.transliteration.trim().length).toBeGreaterThan(0);
      expect(entry.spoken.trim().length).toBeGreaterThan(0);
      expect(entry.meaning.trim().length).toBeGreaterThan(0);
      // The spoken form is ASCII only — no diacritic a voice
      // engine would mangle.
      expect(entry.spoken).toMatch(/^[\x20-\x7E]+$/);
    }
  });

  it("holds the attested stock the order named", () => {
    expect(EGYPTIAN_PHRASE_BY_ID["greeting"]).toMatchObject({
      spoken: "Indy her-ek",
      meaning: "Hail to you",
    });
    expect(EGYPTIAN_PHRASE_BY_ID["praiseGod"]).toMatchObject({
      spoken: "Dua netjer",
      meaning: "I praise the god",
    });
    expect(EGYPTIAN_PHRASE_BY_ID["life"]).toMatchObject({ spoken: "Ankh", meaning: "Life" });
    expect(EGYPTIAN_PHRASE_BY_ID["blessingFormula"]).toMatchObject({
      spoken: "Ankh, was, neb",
      meaning: "All life and dominion",
    });
    expect(EGYPTIAN_PHRASE_BY_ID["truth"]?.meaning).toContain("Truth");
    expect(EGYPTIAN_PHRASE_BY_ID["watchful"]?.spoken).toBe("Res");
    expect(EGYPTIAN_PHRASE_BY_ID["protection"]?.spoken).toBe("Sa");
  });

  it("the rotation draws only from the bank", () => {
    expect(EGYPTIAN_ROTATION.length).toBeGreaterThanOrEqual(6);
    for (const entry of EGYPTIAN_ROTATION) {
      expect(EGYPTIAN_PHRASE_BY_ID[entry.id]).toBe(entry);
    }
  });

  it("withEgyptian puts the Egyptian first, then the meaning, then the line untouched", () => {
    const line = withEgyptian(EGYPTIAN_PHRASE_BY_ID["greeting"]!, "Anubis, at your command.");
    expect(line).toBe("Indy her-ek. Hail to you. Anubis, at your command.");
  });
});

describe("the occasional gate — mostly off, never patterned", () => {
  it("a cold random source leaves every line plain", () => {
    const gate = createEgyptianGate({ random: () => 0.99 });
    for (let i = 0; i < 12; i += 1) {
      const line = `Report number ${i}. Everything is as it was.`;
      expect(gate.dress(line)).toBe(line);
      expect(gate.dress(`Yes, Domenick. Line ${i}.`, { greeting: true })).toBe(
        `Yes, Domenick. Line ${i}.`,
      );
    }
  });

  it("a hot random source dresses NOTHING — the gate stands closed (owner order 2026-12-14 13:34 CST: nothing Egyptian in anything spoken)", () => {
    const gate = createEgyptianGate({ random: () => 0 });
    const lines = Array.from({ length: 9 }, (_, i) => gate.dress(`Line ${i + 1} stands.`));
    for (const [i, line] of lines.entries()) {
      expect(line).toBe(`Line ${i + 1} stands.`);
      expect(spokenOf(line)).toBeNull();
    }
  });

  it("a greeting is NEVER dressed (owner order 2026-12-14 ~12:34 CST): it passes exactly as composed, at any roll", () => {
    // Even a hot source — which dresses ordinary lines the
    // moment the warm-up passes — leaves a greeting-flagged
    // line exactly as it stands: the greeting speaks his
    // people's frame or plain, never an Egyptian formula.
    const hot = createEgyptianGate({ random: () => 0 });
    for (let i = 0; i < 6; i += 1) {
      expect(hot.dress("Welcome, Zero. Speak, and I will answer.", { greeting: true })).toBe(
        "Welcome, Zero. Speak, and I will answer.",
      );
    }
    const cold = createEgyptianGate({ random: () => 0.99 });
    expect(cold.dress("Yes, Domenick. I'm here.", { greeting: true })).toBe(
      "Yes, Domenick. I'm here.",
    );
  });

  it("never dresses a line twice, and empty lines pass through untouched", () => {
    const gate = createEgyptianGate({ random: () => 0 });
    const dressed = "Indy her-ek. Hail to you. Already carrying it.";
    expect(gate.dress(dressed)).toBe(dressed);
    expect(gate.dress("")).toBe("");
    expect(gate.dress("   ")).toBe("   ");
  });
});

describe("the line sets themselves are NOT rewritten", () => {
  it("the gods' defined lines stand exactly as they stood", () => {
    expect(GOD_GREETINGS.anubis).toBe("Agamoss, at your command, Zero. What do you need?");
    expect(GOD_GREETINGS.montu).toBe("Amadioha, on watch and at your command, Zero. What do you need?");
    expect(greetOperator("Domenick", () => 0)).toBe("Yes, Domenick. I'm here.");
  });
});

describe("the gate in the real speech path (ollamaAI)", () => {
  const makeAI = (egyptianRandom: () => number) => {
    const onSpeak = vi.fn();
    const voice = { speak: vi.fn(), stop: vi.fn() };
    const ai = attachOllamaAI(new AvatarBridge(), { voice, onSpeak, egyptianRandom });
    return { ai, onSpeak, voice };
  };

  it("with a cold source, voice and caption get the plain line, word for word", () => {
    const { ai, onSpeak, voice } = makeAI(() => 0.99);
    ai.speak("The west gate is secure.");
    ai.speak("Nothing stirs on the north road.");
    expect(voice.speak).toHaveBeenCalledWith("The west gate is secure.", expect.any(Function));
    expect(onSpeak).toHaveBeenCalledWith("The west gate is secure.", undefined);
    ai.dispose();
  });

  it("no phrase ever lands now — voice and caption carry the plain line, word for word (2026-12-14 13:34 CST)", () => {
    const { ai, onSpeak, voice } = makeAI(() => 0);
    ai.speak("One.");
    ai.speak("Two.");
    ai.speak("Three.");
    ai.speak("The patrol is complete.");
    const spoken = voice.speak.mock.calls.map((call) => call[0] as string);
    expect(spoken).toEqual(["One.", "Two.", "Three.", "The patrol is complete."]);
    // The caption path (onSpeak) received the identical words.
    const captioned = onSpeak.mock.calls.map((call) => call[0] as string);
    expect(captioned).toEqual(spoken);
    ai.dispose();
  });

  it("a conversation-open greeting is spoken exactly as composed — the gate never dresses it (2026-12-14 ~12:34 CST)", () => {
    const { ai, voice } = makeAI(() => 0);
    ai.speak("Yes, Domenick. I'm here.", undefined, { greeting: true });
    expect(voice.speak).toHaveBeenCalledWith(
      "Yes, Domenick. I'm here.",
      expect.any(Function),
    );
    ai.dispose();
  });
});

describe("the gate in the stand-in's speech path (simulatedAI)", () => {
  const speechSynthesisMock = { cancel: vi.fn(), speak: vi.fn() };
  beforeEach(() => {
    vi.useFakeTimers();
    vi.stubGlobal("speechSynthesis", speechSynthesisMock);
    vi.stubGlobal(
      "SpeechSynthesisUtterance",
      class {
        constructor(public text: string) {}
        rate = 1;
        pitch = 1;
      },
    );
    speechSynthesisMock.cancel.mockClear();
    speechSynthesisMock.speak.mockClear();
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("dresses nothing there either — plain lines stay plain (2026-12-14 13:34 CST)", () => {
    const bridge = new AvatarBridge();
    const ai = attachSimulatedAI(bridge, {
      subscribeToBridge: false,
      egyptianRandom: () => 0,
    });
    ai.speak("One.");
    ai.speak("Two.");
    ai.speak("Three.");
    ai.speak("It is being seen to.");
    const utterances = speechSynthesisMock.speak.mock.calls.map(
      (call) => (call[0] as { text: string }).text,
    );
    expect(utterances[0]).toBe("One.");
    expect(utterances[1]).toBe("Two.");
    expect(utterances[2]).toBe("Three.");
    expect(utterances[3]).toBe("It is being seen to.");
    ai.dispose();
  });
});

describe("the caption — the speech bubble shows phrase and meaning together", () => {
  it("renders the dressed line whole", () => {
    const { container } = render(
      <SpeechBubble
        god="anubis"
        text="Zero. A repair was proposed for the core."
      />,
    );
    expect(container.textContent).toContain("Zero.");
    expect(container.textContent).toContain("A repair was proposed for the core.");
  });
});
