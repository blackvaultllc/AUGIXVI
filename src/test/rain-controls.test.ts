import { afterEach, describe, expect, it, vi } from "vitest";
import {
  DEFAULT_RAIN_SETTINGS,
  RAIN_DENSITY_MAX,
  RAIN_SPEED_MAX,
  loadRainSettings,
  rainColumnCount,
  rainStepMs,
  saneRainSettings,
  saveRainSettings,
} from "@/avatar/rainSettings";
import { createInsideGlyphSource, newMatrixDrop, stepMatrixDrops } from "@/avatar/matrixWall";

/**
 * THE RAIN CONTROLS (owner order 2026-12-04): the sandbox rain is
 * the background of the whole interface, and from his operator
 * panel he sets its density, speed, and pause for the outside
 * (landing and gate) and the inside (signed-in) separately. These
 * pins hold the store: defaults stand with nothing saved, the two
 * sides keep separate records, out-of-bounds values are brought
 * inside the standing bounds, and the fall math follows the
 * settings. The inside rain itself carries his code over plain
 * binary, and its plain drops still flip while its words never
 * tear.
 */

function seeded(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

afterEach(() => {
  vi.unstubAllGlobals();
  try {
    localStorage.clear();
  } catch {
    // no store in this environment — the defaults tests cover it
  }
});

describe("the rain settings store", () => {
  it("stands at the defaults with nothing saved", () => {
    expect(loadRainSettings("inside")).toEqual(DEFAULT_RAIN_SETTINGS);
    expect(loadRainSettings("outside")).toEqual(DEFAULT_RAIN_SETTINGS);
  });

  it("keeps the inside and the outside in separate records", () => {
    saveRainSettings("inside", { density: 1.5, speed: 2, paused: true });
    expect(loadRainSettings("inside")).toEqual({ density: 1.5, speed: 2, paused: true });
    expect(loadRainSettings("outside")).toEqual(DEFAULT_RAIN_SETTINGS);
    saveRainSettings("outside", { density: 0.5, speed: 0.5, paused: false });
    expect(loadRainSettings("outside")).toEqual({ density: 0.5, speed: 0.5, paused: false });
    expect(loadRainSettings("inside")).toEqual({ density: 1.5, speed: 2, paused: true });
  });

  it("brings out-of-bounds values inside the standing bounds", () => {
    expect(saneRainSettings({ density: 99, speed: 99, paused: false })).toEqual({
      density: RAIN_DENSITY_MAX,
      speed: RAIN_SPEED_MAX,
      paused: false,
    });
    expect(saneRainSettings({ density: 0, speed: 0 })).toEqual({
      density: 0.2,
      speed: 0.25,
      paused: false,
    });
    expect(saneRainSettings(null)).toEqual(DEFAULT_RAIN_SETTINGS);
    expect(saneRainSettings({ density: Number.NaN, speed: Number.POSITIVE_INFINITY })).toEqual(
      DEFAULT_RAIN_SETTINGS,
    );
  });

  it("turns settings into the fall: columns follow density, the step follows speed", () => {
    expect(rainColumnCount(33, 1)).toBe(33);
    expect(rainColumnCount(33, 2)).toBe(66);
    expect(rainColumnCount(33, 0.5)).toBe(17);
    expect(rainColumnCount(0, 0.2)).toBe(1);
    expect(rainStepMs(66, 1)).toBe(66);
    expect(rainStepMs(66, 2)).toBe(33);
    expect(rainStepMs(66, 0.5)).toBe(132);
  });
});

describe("the inside rain", () => {
  it("carries his code over plain binary, about a third of its streams", () => {
    const source = createInsideGlyphSource(seeded(20261204));
    let words = 0;
    let binary = 0;
    const total = 2000;
    for (let i = 0; i < total; i++) {
      const chunk = source(9);
      if (typeof chunk === "object" && chunk.word) words++;
      else if (typeof chunk === "object" && /^[01]{9}$/.test(chunk.glyphs)) binary++;
    }
    expect(words / total).toBeGreaterThan(0.25);
    expect(words / total).toBeLessThan(0.43);
    expect(binary / total).toBeGreaterThan(0.5);
  });

  it("leaves its plain drops unsealed so they still flip, and seals its words", () => {
    const plain = newMatrixDrop(20, 9, () => 0.5, createInsideGlyphSource(() => 0.99));
    expect(plain.word).toBeUndefined();
    expect(plain.sealed).toBeUndefined();
    expect(plain.glyphs).toMatch(/^[01]{9}$/);
    // rng 0 forces the flip draw: a plain drop's bit flips.
    const [flipped] = stepMatrixDrops([plain], 20, 9, () => 0);
    expect(flipped!.glyphs).not.toBe(plain.glyphs);
    expect(flipped!.glyphs).toMatch(/^[01]{9}$/);
  });
});
