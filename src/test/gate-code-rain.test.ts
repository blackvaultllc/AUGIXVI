import { describe, expect, it } from "vitest";
import {
  COMPANY_DATA_PAYLOAD,
  COMPANY_DATA_TEXT,
  GATE_CREED,
  MATRIX_WALL_STEP_MS,
  createGateGlyphSource,
  createInsideGlyphSource,
  extractWovenMessage,
  hexOfText,
  newMatrixDrop,
  stepMatrixDrops,
  wovenByteStream,
  type MatrixGlyphChunk,
} from "@/avatar/matrixWall";

/**
 * HIS BINARY, RESTORED (owner correction 2026-12-07 06:38 CST,
 * superseding the code-words rain of 2026-12-03/04): the
 * streams are PURE 0/1 DIGITS — no words, no letters, nothing
 * readable as language — at the FAST pace. What the rain
 * carries is encoded: all the company's information woven
 * through the bits in binary form and in hex form too (owner
 * order 2026-12-07 06:40 CST). These pins hold the purity,
 * the pace, and the payload's round trip through the weave.
 */

function glyphsOf(chunk: MatrixGlyphChunk): string {
  return typeof chunk === "string" ? chunk : chunk.glyphs;
}

describe("his binary — pure digits, fast, his data encoded inside", () => {
  it("every glyph from the gate source is a 0 or a 1 — no letters, ever", () => {
    const source = createGateGlyphSource();
    for (let i = 0; i < 200; i++) {
      expect(glyphsOf(source(9))).toMatch(/^[01]{9}$/);
    }
  });

  it("every glyph from the inside source is a 0 or a 1 — every agent's background alike", () => {
    const source = createInsideGlyphSource();
    for (let i = 0; i < 200; i++) {
      expect(glyphsOf(source(9))).toMatch(/^[01]{9}$/);
    }
  });

  it("no drop is ever marked as a word drop — the letter streams are gone", () => {
    const drop = newMatrixDrop(20, 9, () => 0.5, createGateGlyphSource(() => 0.1));
    expect(drop.word).toBeUndefined();
    expect(drop.glyphs).toMatch(/^[01]{9}$/);
    const [stepped] = stepMatrixDrops([drop], 20, 9, () => 0);
    expect(stepped!.word).toBeUndefined();
    expect(stepped!.glyphs).toMatch(/^[01]{9}$/);
  });

  it("runs at the fast pace — the ADHD setting he knows, not the slow copy", () => {
    expect(MATRIX_WALL_STEP_MS).toBeLessThanOrEqual(33);
  });

  it("the payload carries the company in binary form and in hex form", () => {
    expect(COMPANY_DATA_TEXT).toContain("IEM CORPORATION");
    expect(COMPANY_DATA_TEXT).toContain("KING ZERO");
    expect(COMPANY_DATA_TEXT).toContain(GATE_CREED);
    // The hex form of the same bytes rides in the same payload.
    expect(COMPANY_DATA_PAYLOAD).toContain(hexOfText(COMPANY_DATA_TEXT));
    expect(hexOfText("IEM")).toBe("49454D");
  });

  it("the woven stream decodes back to the whole payload — his data, contained in the bits", () => {
    const stream = wovenByteStream(COMPANY_DATA_PAYLOAD, () => 0.42);
    expect(extractWovenMessage(stream)).toBe(COMPANY_DATA_PAYLOAD);
  });
});
