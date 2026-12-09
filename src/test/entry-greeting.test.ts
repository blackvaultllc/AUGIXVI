import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import {
  ENTRY_GREETING_STORAGE_KEY,
  MAAT_ENTRY_GREETING,
  entryGreetingSpent,
  markEntryGreetingSpent,
} from "@/avatar/entryGreeting";

/**
 * MA'AT OPENS HER OWN STAGE (owner order 2026-12-09,
 * superseding Osiris-first, 2026-12-01): the greeting that
 * fires on entry to her stage is hers — her name, her seat's
 * own voice channel. Osiris is on call and silent until the
 * owner raises him; no construct voice addresses the owner
 * as Captain. Once per session.
 */
function fakeStore() {
  const map = new Map<string, string>();
  return {
    getItem: (k: string) => map.get(k) ?? null,
    setItem: (k: string, v: string) => {
      map.set(k, v);
    },
  };
}

const stageSource = readFileSync(
  resolve(process.cwd(), "src/avatar/AvatarStage.tsx"),
  "utf8",
);
const greetingSource = readFileSync(
  resolve(process.cwd(), "src/avatar/entryGreeting.ts"),
  "utf8",
);

describe("the entry greeting — Ma'at's opening", () => {
  it("the opening is Ma'at's, Egyptian in its opening, in her name", () => {
    expect(MAAT_ENTRY_GREETING).toContain("Ankh, udja, seneb");
    expect(MAAT_ENTRY_GREETING).toContain("I am Ma'at");
    expect(MAAT_ENTRY_GREETING).toContain("Truth, balance, and order");
  });

  it("she addresses him as Zero — never Captain", () => {
    expect(MAAT_ENTRY_GREETING).toContain("Zero");
    expect(MAAT_ENTRY_GREETING).not.toContain("Captain");
  });

  it("no Osiris entry greeting stands in the module — he does not speak first", () => {
    expect(greetingSource).not.toContain("OSIRIS_ENTRY_GREETING");
    expect(greetingSource).not.toContain("I speak first");
    expect(greetingSource).not.toContain("I am Osiris");
  });

  it("the stage speaks HER greeting through her own channel — no god named, no addressee turn to Osiris", () => {
    expect(stageSource).toContain("MAAT_ENTRY_GREETING");
    expect(stageSource).toContain(
      "ai.speak(MAAT_ENTRY_GREETING, undefined, { greeting: true })",
    );
    expect(stageSource).not.toContain("OSIRIS_ENTRY_GREETING");
    expect(stageSource).not.toContain('ai.speak(OSIRIS_ENTRY_GREETING, "osiris"');
  });

  it("a god's line is filed under the god's own name: the record turns on the speaker law", () => {
    // onSpeak hears who spoke (ollamaAI threads the explicit god
    // through), and the RECORD's speaker gate turns on it: a line
    // no god claimed is filed as hers, a god's own line under the
    // god's name — and under the voice-first law (2026-12-09
    // ~13:05 CST) nothing is displayed on her stage either way.
    expect(stageSource).toContain("onSpeak: (text, speakerGodId) => {");
    expect(stageSource).toContain("recordReply(text);");
    expect(stageSource).toContain("speaker: addresseeExplicitRef.current");
    expect(stageSource).not.toContain("seatLine");
    // A summoned god's greeting is spoken AS that god, so it
    // sounds in his presence, not under her name.
    expect(stageSource).toContain(
      "aiRef.current?.speak(GOD_GREETINGS[god], god, { greeting: true })",
    );
  });

  it("no greeting-path line addresses him as Captain", () => {
    expect(stageSource).not.toContain("Pulling it up now, Captain.");
    expect(stageSource).not.toContain("Battle mode, Captain.");
    expect(stageSource).toContain("Pulling it up now, Zero.");
    expect(stageSource).toContain("Battle mode, Zero. Calling Montu.");
  });

  it("the guard spends once per session", () => {
    const store = fakeStore();
    expect(entryGreetingSpent(store)).toBe(false);
    markEntryGreetingSpent(store);
    expect(entryGreetingSpent(store)).toBe(true);
    expect(store.getItem(ENTRY_GREETING_STORAGE_KEY)).toBe("1");
  });

  it("a missing store never blocks and never throws", () => {
    expect(entryGreetingSpent(null)).toBe(false);
    expect(() => markEntryGreetingSpent(null)).not.toThrow();
  });
});
