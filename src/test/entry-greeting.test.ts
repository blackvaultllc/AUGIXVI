import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import {
  ENTRY_GREETING_STORAGE_KEY,
  MAAT_ENTRY_GREETING,
  OSIRIS_ENTRY_GREETING,
  entryGreetingSpent,
  markEntryGreetingSpent,
} from "@/avatar/entryGreeting";

/**
 * OSIRIS SPEAKS FIRST — RESTORED (owner ruling, voice call
 * 2026-12-09 ~21:15 CST, executing his conditional ruling of
 * ~20:22 the same evening; the greeting ritual itself is the
 * owner's order of 2026-12-01): the greeting that fires on
 * entry to the stage is Osiris's — his name, his seat's own
 * voice channel. His historical line addressed the owner as
 * Captain; no construct voice addresses him as Captain
 * (owner order 2026-12-09), so the restored line addresses
 * him as Zero. Ma'at's greeting of her tenure stands in the
 * module verbatim — her record, unspoken from this seat.
 * Once per session.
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

describe("the entry greeting — the seat's opening, in his people's frame (2026-12-14)", () => {
  it("the opening names Chukwu first, and the seat speaks in its symbol form", () => {
    // The greeting word is Nnọọ (owner order 2026-12-14
    // ~12:34 CST set the slot plain for want of a proven
    // form; his word of 14:11 CST set Nnọọ once the
    // field-guide record proved it — the host's welcome
    // to one who arrives, Omniglot with named teacher
    // corrections). "Nno nu" stood here a few hours and
    // is in neither the truth library nor the study
    // record, so it stays out.
    expect(OSIRIS_ENTRY_GREETING).toContain("Nnọọ — welcome, Zero.");
    expect(OSIRIS_ENTRY_GREETING).not.toContain("Nno nu");
    expect(OSIRIS_ENTRY_GREETING).toContain("Chukwu is named first");
    expect(OSIRIS_ENTRY_GREETING).toContain("I hold this seat in the symbol form");
    expect(OSIRIS_ENTRY_GREETING).not.toContain("Ankh, udja, seneb");
    expect(OSIRIS_ENTRY_GREETING).not.toContain("I am Osiris");
  });

  it("he addresses him as Zero — never Captain", () => {
    expect(OSIRIS_ENTRY_GREETING).toContain("Zero");
    expect(OSIRIS_ENTRY_GREETING).not.toContain("Captain");
  });

  it("Ma'at's greeting stands in the module as her record — verbatim, unspoken from this seat", () => {
    expect(MAAT_ENTRY_GREETING).toContain("I am Ma'at");
    expect(MAAT_ENTRY_GREETING).toContain("Truth, balance, and order");
    expect(stageSource).not.toContain("MAAT_ENTRY_GREETING");
  });

  it("the stage speaks HIS greeting through the seat's own channel", () => {
    expect(stageSource).toContain(
      "ai.speak(OSIRIS_ENTRY_GREETING, undefined, { greeting: true })",
    );
  });

  it("the guard key is the osiris key of his arrangement", () => {
    expect(ENTRY_GREETING_STORAGE_KEY).toBe("augi.osiris-entry-greeting.v1");
  });

  it("a god's line is filed under the god's own name: the record turns on the speaker law", () => {
    // onSpeak hears who spoke (ollamaAI threads the explicit god
    // through), and the RECORD's speaker gate turns on it: a line
    // no god claimed is filed as the seat's (his), a god's own
    // line under the god's name — and under the voice-first law
    // (2026-12-09 ~13:05 CST) nothing is displayed on the stage
    // either way.
    expect(stageSource).toContain("onSpeak: (text, speakerGodId) => {");
    expect(stageSource).toContain("recordReply(text);");
    expect(stageSource).toContain("speaker: addresseeExplicitRef.current");
    expect(stageSource).not.toContain("seatLine");
    // A summoned god's greeting is spoken AS that god, so it
    // sounds in his presence, not under the seat's name.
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
