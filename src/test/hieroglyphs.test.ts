import { describe, expect, it } from "vitest";
import {
  COMMON_SIGNS,
  TRANSLATOR_COVERAGE,
  UNILITERALS,
  readGlyphs,
  spellInGlyphs,
} from "@/avatar/hieroglyphs";

/**
 * THE HIEROGLYPH STUDY TRANSLATOR (owner order 2026-12-08) —
 * pinned here: the uniliteral table carries the real Unicode
 * glyph for each Gardiner code (verified against the Unicode
 * names when the table was built), the speller follows the
 * school-alphabet mapping with its substitutions stated, and the
 * reader reads known signs and marks unknown ones instead of
 * guessing. Coverage is stated on its face.
 */
describe("the uniliteral alphabet", () => {
  it("carries the standard single-sound signs, each with its Gardiner code", () => {
    expect(UNILITERALS.length).toBeGreaterThanOrEqual(23);
    const codes = UNILITERALS.map((u) => u.gardiner);
    for (const code of ["G1", "M17", "D36", "G43", "D58", "I9", "G17", "N35", "D21", "Aa1", "S29", "N37", "V31", "X1", "D46", "I10"]) {
      expect(codes, code).toContain(code);
    }
  });

  it("uses the verified Unicode glyph for each sign", () => {
    const byCode = new Map(UNILITERALS.map((u) => [u.gardiner, u.glyph]));
    expect(byCode.get("G1")).toBe("𓄿"); // U+1313F EGYPTIAN HIEROGLYPH G001
    expect(byCode.get("D58")).toBe("𓃀"); // U+130C0 D058
    expect(byCode.get("G17")).toBe("𓅓"); // U+13153 G017
    expect(byCode.get("Aa1")).toBe("𓐍"); // U+1340D AA001
    expect(byCode.get("D46")).toBe("𓂧"); // U+130A7 D046
    expect(byCode.get("I10")).toBe("𓆓"); // U+13193 I010
  });
});

describe("the common signs", () => {
  it("carries ankh, heka, the feather and Ma'at spelled out", () => {
    const readings = COMMON_SIGNS.map((s) => s.reading).join(" ");
    expect(readings).toContain("ankh");
    expect(readings).toContain("heka");
    expect(readings).toContain("Ma'at");
    const ankh = COMMON_SIGNS.find((s) => s.reading.includes("ankh"));
    expect(ankh?.glyph).toBe("𓋹"); // U+132F9 S034
  });
});

describe("the speller", () => {
  it("spells a name letter by letter", () => {
    expect(spellInGlyphs("Domenick").glyphs).toBe("𓂧𓅱𓅓𓇋𓈖𓇋𓎡𓎡");
  });

  it("matches two-letter sounds before single letters", () => {
    expect(spellInGlyphs("shango").glyphs.startsWith("𓈙")).toBe(true);
    expect(spellInGlyphs("khepri").glyphs.startsWith("𓐍")).toBe(true);
  });

  it("states its substitutions instead of hiding them", () => {
    const spelled = spellInGlyphs("love");
    expect(spelled.notes.join(" ")).toMatch(/no L/);
  });

  it("keeps words apart", () => {
    expect(spellInGlyphs("king zero").glyphs).toContain(" ");
  });
});

describe("the reader", () => {
  it("reads the ankh as a word", () => {
    const reading = readGlyphs("𓋹");
    expect(reading.complete).toBe(true);
    expect(reading.reading).toContain("ꜥnḫ");
  });

  it("reads sound signs in order", () => {
    const reading = readGlyphs("𓅓𓂋");
    expect(reading.complete).toBe(true);
    expect(reading.reading).toBe("m r");
  });

  it("marks a sign it does not carry instead of guessing", () => {
    const reading = readGlyphs("𓅓A");
    expect(reading.complete).toBe(false);
    expect(reading.reading).toContain("·");
  });
});

describe("the coverage, stated on its face", () => {
  it("says what it is and what it is not", () => {
    expect(TRANSLATOR_COVERAGE).toContain("24 single-sound signs");
    expect(TRANSLATOR_COVERAGE).toMatch(/not the full script/);
  });
});
