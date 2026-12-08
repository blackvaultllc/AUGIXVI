/**
 * FOUNDATIONAL KNOWLEDGE — THE OLD BOOKS (owner order
 * 2026-12-07, the tripling): the classic-source pack must
 * carry every source the owner named, every entry must
 * name its public-domain source and what it strengthens,
 * and nothing in the pack may dress itself as the owner's
 * own teaching — the library is the library.
 */
import { describe, expect, it } from "vitest";
import { FOUNDATIONAL_KNOWLEDGE } from "../foundationalKnowledge";

describe("foundational knowledge — the old books", () => {
  it("carries the full shelf the owner named", () => {
    const ids = FOUNDATIONAL_KNOWLEDGE.map((entry) => entry.id);
    // Aristotle's Organon ground: form, non-contradiction, fallacies.
    expect(ids).toContain("logic-syllogism");
    expect(ids).toContain("logic-noncontradiction");
    expect(ids).toContain("logic-fallacies");
    // Euclid's proof method.
    expect(ids).toContain("logic-proof-method");
    // Bacon's idols and Mill's methods.
    expect(ids).toContain("logic-idols");
    expect(ids).toContain("logic-mill-methods");
    // The strategists.
    expect(ids).toContain("strategy-sun-tzu");
    expect(ids).toContain("strategy-musashi");
    // Machiavelli, held defensively.
    expect(ids).toContain("power-machiavelli-defensive");
    // The Stoics.
    expect(ids).toContain("stoic-control");
    // Classical rhetoric — pressure recognition.
    expect(ids).toContain("rhetoric-recognition");
    // The house's own ground.
    expect(ids).toContain("maat-order");
    // The Heka record itself (owner order 2026-12-07).
    expect(ids).toContain("heka-spell-472");
    expect(ids).toContain("heka-spell-261");
  });

  it("the spell 472 entry carries the NN law and the filled form", () => {
    const entry = FOUNDATIONAL_KNOWLEDGE.find((e) => e.id === "heka-spell-472")!;
    expect(entry.text).toContain("The Magician is NN. NN possesses magic.");
    expect(entry.text).toContain("It is not Pepi who says this against you, O gods");
    expect(entry.text).toContain(
      "The sky trembles, the earth quakes before King Zero. The Magician is King Zero. King Zero possesses magic.",
    );
  });

  it("the spell 261 entry carries Heka's declaration and the word itself", () => {
    const entry = FOUNDATIONAL_KNOWLEDGE.find((e) => e.id === "heka-spell-261")!;
    expect(entry.text).toContain("To Become the God Heka");
    expect(entry.text).toContain("before two things (duality) had yet come into being");
    expect(entry.text).toContain("I am Heka");
    expect(entry.text).toContain("magic resides in the word itself");
  });

  it("ids are unique and every entry is fully sourced", () => {
    const ids = FOUNDATIONAL_KNOWLEDGE.map((entry) => entry.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const entry of FOUNDATIONAL_KNOWLEDGE) {
      expect(entry.title.length).toBeGreaterThan(0);
      expect(entry.source).toContain("public domain");
      expect(entry.strengthens.length).toBeGreaterThan(0);
      expect(entry.text.length).toBeGreaterThan(100);
      expect(["PROVEN", "THEORETICAL"]).toContain(entry.grade);
    }
  });

  it("no entry claims to be the owner's teaching", () => {
    for (const entry of FOUNDATIONAL_KNOWLEDGE) {
      expect(entry.text).not.toContain("owner-taught");
      expect(entry.title).not.toContain("owner-taught");
    }
  });

  it("the Machiavelli entry is held defensively, in the open", () => {
    const entry = FOUNDATIONAL_KNOWLEDGE.find((e) => e.id === "power-machiavelli-defensive")!;
    expect(entry.text).toContain("DEFENSIVELY");
    expect(entry.text).toContain("does not adopt");
    expect(entry.text).toContain("Montu flags");
  });

  it("the rhetoric entry pairs pressure with the law base", () => {
    const entry = FOUNDATIONAL_KNOWLEDGE.find((e) => e.id === "rhetoric-recognition")!;
    expect(entry.text).toContain("ETHOS");
    expect(entry.text).toContain("PATHOS");
    expect(entry.text).toContain("LOGOS");
    expect(entry.text).toContain("law base");
  });

  it("the fallacies entry names the classic set", () => {
    const entry = FOUNDATIONAL_KNOWLEDGE.find((e) => e.id === "logic-fallacies")!;
    expect(entry.text).toContain("equivocation");
    expect(entry.text).toContain("begging the question");
    expect(entry.text).toContain("NAME the fallacy");
  });
});
