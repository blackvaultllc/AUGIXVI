import { describe, expect, it } from "vitest";
import {
  ENTRY_GREETING_STORAGE_KEY,
  OSIRIS_ENTRY_GREETING,
  entryGreetingSpent,
  markEntryGreetingSpent,
} from "@/avatar/entryGreeting";

/**
 * OSIRIS SPEAKS FIRST (owner order 2026-12-01): the entry is a
 * greeting ritual — Osiris's opening line invites the
 * Captain's answer; it does not presume he is already known.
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

describe("the entry greeting — Osiris's opening", () => {
  it("the opening is Osiris's, Egyptian in its opening, inviting the answer", () => {
    expect(OSIRIS_ENTRY_GREETING).toContain("Ankh, udja, seneb");
    expect(OSIRIS_ENTRY_GREETING).toContain("I am Osiris");
    expect(OSIRIS_ENTRY_GREETING).toContain("I speak first");
    expect(OSIRIS_ENTRY_GREETING).toContain("Answer me with the greeting");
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
