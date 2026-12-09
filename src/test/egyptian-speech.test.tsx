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

/** A random source that walks a script of draws, then holds the last. */
const scripted = (vals: number[]) => {
  let i = 0;
  return () => vals[Math.min(i++, vals.length - 1)] ?? 0.99;
};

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

  it("a hot random source still waits out the warm-up, fires, then goes quiet", () => {
    const gate = createEgyptianGate({ random: () => 0 });
    const lines = Array.from({ length: 9 }, (_, i) => gate.dress(`Line ${i + 1} stands.`));
    // The conversation settles first: the opening lines are plain.
    expect(spokenOf(lines[0]!)).toBeNull();
    expect(spokenOf(lines[1]!)).toBeNull();
    expect(spokenOf(lines[2]!)).toBeNull();
    // Then a phrase lands — Egyptian, meaning, and the line intact.
    expect(spokenOf(lines[3]!)).toBe("greeting");
    expect(lines[3]).toBe("Indy her-ek. Hail to you. Line 4 stands.");
    // Never twice in a row, and a quiet stretch follows.
    expect(spokenOf(lines[4]!)).toBeNull();
    expect(spokenOf(lines[5]!)).toBeNull();
    expect(spokenOf(lines[6]!)).toBeNull();
    expect(spokenOf(lines[7]!)).toBeNull();
    // Later on it happens again — and the phrase has moved on.
    expect(spokenOf(lines[8]!)).toBe("praiseGod");
    expect(lines[8]).toBe("Dua netjer. I praise the god. Line 9 stands.");
  });

  it("a greeting at the open may carry a phrase at once — but not always", () => {
    const warm = createEgyptianGate({ random: () => 0.3 });
    // 0.3 is over the plain chance (0.15) but under the
    // greeting chance (0.35): the open greeting dresses,
    // a plain line at the same roll does not. (The second
    // draw picks the phrase: 0.0 lands on the greeting.)
    expect(warm.dress("A plain report line.")).toBe("A plain report line.");
    const fresh = createEgyptianGate({ random: scripted([0.3, 0.0]) });
    expect(fresh.dress("Yes, Domenick. I'm here.", { greeting: true })).toBe(
      "Indy her-ek. Hail to you. Yes, Domenick. I'm here.",
    );
    // And a cold roll leaves even the greeting plain.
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
    expect(GOD_GREETINGS.anubis).toBe("Anubis, at your command, Zero. What do you need?");
    expect(GOD_GREETINGS.montu).toBe("Montu, on watch and at your command, Zero. What do you need?");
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

  it("when a phrase lands, voice and caption carry the same dressed line", () => {
    const { ai, onSpeak, voice } = makeAI(() => 0);
    ai.speak("One.");
    ai.speak("Two.");
    ai.speak("Three.");
    ai.speak("The patrol is complete.");
    const spoken = voice.speak.mock.calls.map((call) => call[0] as string);
    expect(spoken[0]).toBe("One.");
    expect(spoken[1]).toBe("Two.");
    expect(spoken[2]).toBe("Three.");
    expect(spoken[3]).toBe("Indy her-ek. Hail to you. The patrol is complete.");
    // The caption path (onSpeak) received the identical words.
    const captioned = onSpeak.mock.calls.map((call) => call[0] as string);
    expect(captioned).toEqual(spoken);
    ai.dispose();
  });

  it("a conversation-open greeting can carry the phrase on the first line", () => {
    const { ai, voice } = makeAI(scripted([0.3, 0.0]));
    ai.speak("Yes, Domenick. I'm here.", undefined, { greeting: true });
    expect(voice.speak).toHaveBeenCalledWith(
      "Indy her-ek. Hail to you. Yes, Domenick. I'm here.",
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

  it("dresses occasionally there too — and leaves plain lines plain", () => {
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
    expect(utterances[3]).toBe("Indy her-ek. Hail to you. It is being seen to.");
    ai.dispose();
  });
});

describe("the caption — the speech bubble shows phrase and meaning together", () => {
  it("renders the dressed line whole", () => {
    const { container } = render(
      <SpeechBubble
        god="anubis"
        text="Res. Watchful, awake. Zero. A repair was proposed for the core."
      />,
    );
    expect(container.textContent).toContain("Res.");
    expect(container.textContent).toContain("Watchful, awake.");
    expect(container.textContent).toContain("A repair was proposed for the core.");
  });
});
