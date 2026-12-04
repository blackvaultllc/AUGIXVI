import { describe, expect, it } from "vitest";
import {
  GATE_CODE_WORDS,
  GATE_CREED,
  GATE_WORD_SHARE,
  createGateGlyphSource,
  newMatrixDrop,
  stepMatrixDrops,
  type MatrixGlyphChunk,
} from "@/avatar/matrixWall";

/**
 * THE GATE'S CODE RAIN (owner order 2026-12-03): the front door's
 * rain carries his code — about a third of its streams spell his
 * code words in red, the creed rides through in order, and the
 * rest stays the woven gold binary. These pins hold the mix, the
 * words, and the creed's order, and that a code drop is never
 * torn by the plain rain's bit flips.
 */

/** A small deterministic rng (LCG) so the shares can be counted. */
function seeded(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function isWordChunk(chunk: MatrixGlyphChunk): chunk is { glyphs: string; word?: boolean } {
  return typeof chunk === "object" && chunk.word === true;
}

/**
 * An rng that serves `picks` to the gate source's draws. The
 * woven stream's construction consumes the first 129 rolls when
 * the source is created (128 random bytes' bits + the starting
 * cursor); those are fed 0.99 so the scripted picks land on the
 * share / creed / word-index draws themselves.
 */
function scriptedRng(picks: number[]) {
  let calls = 0;
  return () => {
    calls++;
    if (calls <= 129) return 0.99;
    return picks[calls - 130] ?? 0.99;
  };
}

describe("the gate's code rain", () => {
  it("carries exactly his code words and his creed", () => {
    expect(GATE_CODE_WORDS).toEqual(["KING ZERO", "IEM", "HEKA", "ZERO", "ONE", "OSIRIS", "ANUBIS", "MAAT"]);
    expect(GATE_CREED).toBe("TIME IS EVERYTHING AND EVERYTHING IS TIME");
  });

  it("spells a code word, cycled to the trail's length, when the rng picks a word", () => {
    // rng queue: 0.2 is under the word share (word stream), 0.5 is
    // over the creed share (a word, not the creed), 0 picks the
    // first code word.
    const source = createGateGlyphSource(scriptedRng([0.2, 0.5, 0]));
    const chunk = source(9);
    expect(isWordChunk(chunk)).toBe(true);
    if (isWordChunk(chunk)) expect(chunk.glyphs).toBe("KING ZERO");
  });

  it("rides the creed through in order across successive code drops", () => {
    // rng 0.1: under the word share and under the creed share —
    // every draw is a creed chunk, served from where the last ended.
    const source = createGateGlyphSource(() => 0.1);
    const first = source(9);
    const second = source(9);
    expect(isWordChunk(first)).toBe(true);
    expect(isWordChunk(second)).toBe(true);
    if (isWordChunk(first) && isWordChunk(second)) {
      expect(first.glyphs + second.glyphs).toBe(`${GATE_CREED} `.slice(0, 18));
    }
  });

  it("stays plain binary when the rng never picks code", () => {
    const source = createGateGlyphSource(() => 0.99);
    for (let i = 0; i < 25; i++) {
      const chunk = source(9);
      expect(typeof chunk).toBe("string");
      if (typeof chunk === "string") expect(chunk).toMatch(/^[01]{9}$/);
    }
  });

  it("gives about a third of its streams to the code", () => {
    const source = createGateGlyphSource(seeded(20261203));
    let words = 0;
    const total = 2000;
    for (let i = 0; i < total; i++) if (isWordChunk(source(9))) words++;
    expect(words / total).toBeGreaterThan(GATE_WORD_SHARE - 0.09);
    expect(words / total).toBeLessThan(GATE_WORD_SHARE + 0.09);
  });

  it("marks code drops on the drop itself and never flips their letters", () => {
    const drop = newMatrixDrop(20, 9, () => 0.5, createGateGlyphSource(scriptedRng([0.2, 0.5, 0])));
    expect(drop.word).toBe(true);
    expect(drop.glyphs).toBe("KING ZERO");
    // rng 0 would flip a plain drop's bit at once; a code drop's
    // letters stand, and the word mark rides the step.
    const [stepped] = stepMatrixDrops([drop], 20, 9, () => 0);
    expect(stepped!.word).toBe(true);
    expect(stepped!.glyphs).toBe("KING ZERO");
  });

  it("leaves plain drops unmarked", () => {
    const drop = newMatrixDrop(20, 9, () => 0.5, createGateGlyphSource(() => 0.99));
    expect(drop.word).toBeUndefined();
    expect(drop.glyphs).toMatch(/^[01]{9}$/);
  });
});
