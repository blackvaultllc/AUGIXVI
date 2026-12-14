import { describe, expect, it } from "vitest";
import {
  makeRainWave,
  nextRainWaveDelay,
  rainWaveLift,
  stepRainWave,
} from "@/avatar/sandboxRain";

/**
 * THE INVISIBLE WAVE (owner order 2026-12-14 ~16:27 CST):
 * "a wave will come through and push the matrix up, it'll
 * fall off the wave as it keeps raining down... randomly,
 * like its own heartbeat." The wave has no visible body —
 * its only sign is the rain displaced. These tests pin
 * the model's law: a bell of lift at the front, nothing
 * beyond its reach (the phone's frame-rate cap), and a
 * heartbeat timing that is never a metronome.
 */

describe("the rain wave model (owner order 2026-12-14 ~16:27 CST)", () => {
  it("the lift peaks at the wavefront and falls to nothing beyond its reach", () => {
    const wave = makeRainWave(() => 0.5, 400);
    expect(rainWaveLift(wave, wave.y)).toBeCloseTo(wave.strength, 5);
    expect(rainWaveLift(wave, wave.y + wave.width * 1.6 + 1)).toBe(0);
    expect(rainWaveLift(wave, wave.y - wave.width * 1.6 - 1)).toBe(0);
    const shoulder = rainWaveLift(wave, wave.y + wave.width);
    expect(shoulder).toBeGreaterThan(0);
    expect(shoulder).toBeLessThan(wave.strength);
  });

  it("the wave travels with its drawn direction and reports itself spent past the edge", () => {
    const down = makeRainWave(() => 0.5, 400); // 0.5 ≥ 0.25 — downward
    const before = down.y;
    expect(stepRainWave(down, 1, 400)).toBe(false);
    expect(down.y).toBeGreaterThan(before);
    const up = makeRainWave(() => 0.1, 400); // 0.1 < 0.25 — rising
    const upBefore = up.y;
    stepRainWave(up, 1, 400);
    expect(up.y).toBeLessThan(upBefore);
    // A wave far past the surface is spent.
    const spent = makeRainWave(() => 0.5, 400);
    spent.y = 400 + spent.width * 1.6 + 10;
    expect(stepRainWave(spent, 0.1, 400)).toBe(true);
  });

  it("the heartbeat delay is irregular — drawn inside its band, never one fixed beat", () => {
    const draws = new Set<number>();
    for (let i = 0; i < 40; i++) draws.add(nextRainWaveDelay(() => i / 40));
    expect(draws.size).toBeGreaterThan(30);
    for (const d of draws) {
      expect(d).toBeGreaterThanOrEqual(2600);
      expect(d).toBeLessThanOrEqual(7800);
    }
  });

  it("the wave's making stays inside its calm band", () => {
    for (let i = 0; i < 40; i++) {
      const wave = makeRainWave(() => i / 40, 800);
      expect(wave.width).toBeGreaterThanOrEqual(60);
      expect(wave.width).toBeLessThanOrEqual(130);
      expect(wave.strength).toBeGreaterThanOrEqual(6);
      expect(wave.strength).toBeLessThanOrEqual(14);
      expect(Math.abs(wave.speed)).toBeGreaterThanOrEqual(28);
      expect(Math.abs(wave.speed)).toBeLessThanOrEqual(64);
    }
  });
});
