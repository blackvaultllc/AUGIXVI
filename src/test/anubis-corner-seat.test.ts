import { describe, expect, it } from "vitest";
import { anubisCornerGeometry } from "@/avatar/medallionAnchor";

/**
 * ANUBIS'S CORNER — THE OVERWATCH SEAT (owner order 2026-12-01,
 * his second eye-check): small, tucked into the stage's
 * top-left — the whole medallion (face + the ring at 122%)
 * ≈7% of the stage's width, the seat at 1.5% from the left
 * and 7% from the top. Overwatch only: he watches from there;
 * to speak or intervene he comes forward in his called form.
 */
describe("anubisCornerGeometry — the overwatch seat", () => {
  it("lands on his measure on a 1920 stage", () => {
    const g = anubisCornerGeometry(1920, 1080);
    expect(g.size).toBe(110);
    expect(g.x).toBe(29);
    expect(g.y).toBe(76);
    // The whole medallion — face plus ring — ≈7% of the width.
    expect(Math.round(g.size * 1.22)).toBe(134);
  });

  it("lands on his measure on his 2048 screen", () => {
    const g = anubisCornerGeometry(2048, 1152);
    expect(g.size).toBe(118);
    expect(Math.round(g.size * 1.22)).toBe(144);
    expect(g.x).toBe(31);
    expect(g.y).toBe(81);
  });

  it("stays inside a phone stage at the system's floor size", () => {
    const g = anubisCornerGeometry(390, 844);
    expect(g.size).toBe(72);
    expect(g.x).toBeGreaterThanOrEqual(4);
    expect(g.y).toBeGreaterThanOrEqual(4);
    expect(g.x + g.size).toBeLessThanOrEqual(390);
  });
});
