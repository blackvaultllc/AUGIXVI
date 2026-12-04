import { describe, expect, it } from "vitest";
import {
  nextOsirisLook,
  osirisLookHoldMs,
  osirisLookTransform,
  osirisLookTransitionMs,
  type OsirisLookDirection,
} from "@/avatar/osirisLook";

/**
 * OSIRIS'S OWN LOOKS (owner order 2026-12-01): left, right, up,
 * and the diagonals join his clips' rightward turn — on varied
 * timing, never a fixed loop, the face staying whole.
 */
const DIRECTIONS: OsirisLookDirection[] = [
  "center",
  "left",
  "right",
  "up",
  "up-left",
  "up-right",
];

describe("Osiris's own looks", () => {
  it("every direction wears its own tilt", () => {
    const transforms = new Set(DIRECTIONS.map(osirisLookTransform));
    expect(transforms.size).toBe(DIRECTIONS.length);
    expect(osirisLookTransform("left")).toContain("rotateY(-8deg)");
    expect(osirisLookTransform("right")).toContain("rotateY(8deg)");
    expect(osirisLookTransform("up")).toContain("rotateX(-7deg)");
    expect(osirisLookTransform("up-left")).toContain("rotateY(-6deg)");
    expect(osirisLookTransform("up-left")).toContain("rotateX(-5deg)");
    expect(osirisLookTransform("up-right")).toContain("rotateY(6deg)");
    expect(osirisLookTransform("up-right")).toContain("rotateX(-5deg)");
    expect(osirisLookTransform("center")).toContain("rotateY(0deg)");
  });

  it("the gaze never stays where it was", () => {
    let seed = 42;
    const rng = () => {
      seed = (seed * 1103515245 + 12345) % 2147483648;
      return seed / 2147483648;
    };
    for (const start of DIRECTIONS) {
      let current = start;
      for (let i = 0; i < 200; i++) {
        const next = nextOsirisLook(current, rng);
        expect(next).not.toBe(current);
        expect(DIRECTIONS).toContain(next);
        current = next;
      }
    }
  });

  it("every look comes up over a long run — no direction is dead", () => {
    let seed = 7;
    const rng = () => {
      seed = (seed * 1103515245 + 12345) % 2147483648;
      return seed / 2147483648;
    };
    const seen = new Set<OsirisLookDirection>();
    let current: OsirisLookDirection = "center";
    for (let i = 0; i < 600; i++) {
      current = nextOsirisLook(current, rng);
      seen.add(current);
    }
    expect(seen.size).toBe(DIRECTIONS.length);
  });

  it("the timing is varied inside its bands", () => {
    expect(osirisLookHoldMs(() => 0)).toBe(2600);
    expect(osirisLookHoldMs(() => 0.999)).toBeGreaterThanOrEqual(2600);
    expect(osirisLookHoldMs(() => 0.999)).toBeLessThan(6400);
    expect(osirisLookTransitionMs(() => 0)).toBe(900);
    expect(osirisLookTransitionMs(() => 0.999)).toBeLessThan(1400);
    expect(osirisLookTransitionMs(() => 0.999)).toBeGreaterThanOrEqual(900);
  });
});
