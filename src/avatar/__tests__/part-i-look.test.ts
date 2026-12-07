/**
 * Part I pins (owner order 2026-12-07 06:17 CST): MAXIMUM
 * IDLE LIFE — gaze in all directions including the down
 * family, head tilts, breathing cadence — all randomized,
 * never a fixed loop; his form and his speaking-center law
 * untouched.
 */
import { describe, expect, it } from "vitest";
import {
  nextOsirisLook,
  nextOsirisTilt,
  osirisBreathCycleMs,
  osirisLookTransform,
  osirisTiltHoldMs,
  type OsirisLookDirection,
} from "../osirisLook";

const DIRECTIONS: OsirisLookDirection[] = [
  "center",
  "left",
  "right",
  "up",
  "up-left",
  "up-right",
  "down",
  "down-left",
  "down-right",
];

describe("the idle look's full range", () => {
  it("every direction has a transform; center is none", () => {
    for (const direction of DIRECTIONS) {
      expect(osirisLookTransform(direction)).toBeTypeOf("string");
    }
    expect(osirisLookTransform("center")).toContain("rotateY(0deg)");
    expect(osirisLookTransform("down")).toContain("rotateX(6deg)");
  });

  it("draws vary — the eye cannot predict the next look", () => {
    const seen = new Set<string>();
    for (let i = 0; i < 300; i++) seen.add(nextOsirisLook("center"));
    expect(seen.size).toBeGreaterThanOrEqual(6);
    expect(seen.has("down")).toBe(true);
    expect(seen.has("down-left")).toBe(true);
  });

  it("tilts stay slight — a pharaoh's dignity, ±2 degrees", () => {
    for (let i = 0; i < 200; i++) {
      expect(Math.abs(nextOsirisTilt())).toBeLessThanOrEqual(2);
    }
  });

  it("holds and breaths vary inside their bands", () => {
    const holds = new Set<number>();
    const breaths = new Set<number>();
    for (let i = 0; i < 100; i++) {
      holds.add(osirisTiltHoldMs());
      breaths.add(osirisBreathCycleMs());
    }
    for (const hold of holds) {
      expect(hold).toBeGreaterThanOrEqual(7_000);
      expect(hold).toBeLessThanOrEqual(13_000);
    }
    for (const breath of breaths) {
      expect(breath).toBeGreaterThanOrEqual(3_400);
      expect(breath).toBeLessThanOrEqual(5_200);
    }
    expect(holds.size).toBeGreaterThan(50);
    expect(breaths.size).toBeGreaterThan(50);
  });
});
