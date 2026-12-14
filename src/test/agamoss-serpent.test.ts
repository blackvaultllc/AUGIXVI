import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import {
  SERPENT_CIRCUIT,
  SERPENT_LOOP_SECONDS,
  SERPENT_SEGMENTS,
  SERPENT_VIEW_HEIGHT,
  SERPENT_VIEW_WIDTH,
  serpentEyeGlowAt,
  serpentLiftAt,
  serpentPoseAt,
  serpentRadiusAt,
  serpentTongueAt,
} from "@/avatar/agamossSerpent";

/**
 * AGAMOSS — THE LIVING SERPENT (owner order 2026-12-14):
 * he must MOVE — a true slither on the black-and-white
 * design the King approved — inside his own area, without
 * ever disturbing the deck's pinned frame. These tests
 * hold the geometry to that word: the body stays inside
 * its stage, the wave travels, the loop closes exactly,
 * and the deck wires the living serpent into his view.
 */

describe("agamoss serpent — the slither", () => {
  it("carries a full body of segments, head first", () => {
    const pose = serpentPoseAt(0);
    expect(pose.points).toHaveLength(SERPENT_SEGMENTS);
    const first = pose.points[0];
    if (!first) throw new Error("the serpent has no head point");
    expect(pose.head.x).toBeCloseTo(first.x, 6);
    expect(pose.head.y).toBeCloseTo(first.y, 6);
  });

  it("keeps the whole body inside its stage at all times", () => {
    for (let t = 0; t < SERPENT_LOOP_SECONDS; t += 0.7) {
      const pose = serpentPoseAt(t);
      for (const p of pose.points) {
        expect(p.x).toBeGreaterThan(24);
        expect(p.x).toBeLessThan(SERPENT_VIEW_WIDTH - 24);
        expect(p.y).toBeGreaterThan(28);
        expect(p.y).toBeLessThan(SERPENT_VIEW_HEIGHT - 24);
        expect(Number.isFinite(p.angleDeg)).toBe(true);
      }
      // The head and hood ride above the body's highest reach.
      expect(pose.head.y).toBeGreaterThan(48);
    }
  });

  it("actually moves — the pose at two moments is not the same pose", () => {
    const a = serpentPoseAt(0);
    const b = serpentPoseAt(1.4);
    let maxShift = 0;
    for (let i = 0; i < SERPENT_SEGMENTS; i++) {
      const pa = a.points[i];
      const pb = b.points[i];
      if (!pa || !pb) throw new Error("a pose is missing a point");
      const shift = Math.hypot(pa.x - pb.x, pa.y - pb.y);
      maxShift = Math.max(maxShift, shift);
    }
    expect(maxShift).toBeGreaterThan(2);
    // The head travels the circuit: after a quarter loop it
    // stands well away from where it started.
    const quarter = serpentPoseAt(SERPENT_LOOP_SECONDS / 4);
    expect(Math.hypot(a.head.x - quarter.head.x, a.head.y - quarter.head.y)).toBeGreaterThan(60);
  });

  it("loops exactly — one full period returns the identical pose", () => {
    for (const t of [0, 3.25, 11.9, 20.4]) {
      const a = serpentPoseAt(t);
      const b = serpentPoseAt(t + SERPENT_LOOP_SECONDS);
      for (let i = 0; i < SERPENT_SEGMENTS; i++) {
        const pa = a.points[i];
        const pb = b.points[i];
        if (!pa || !pb) throw new Error("a pose is missing a point");
        expect(pb.x).toBeCloseTo(pa.x, 6);
        expect(pb.y).toBeCloseTo(pa.y, 6);
      }
      expect(b.eyeGlow).toBeCloseTo(a.eyeGlow, 6);
      expect(b.tongue).toBeCloseTo(a.tongue, 6);
    }
  });

  it("rises at the neck — the cobra posture stands in the lift profile", () => {
    expect(serpentLiftAt(0)).toBeGreaterThan(serpentLiftAt(5));
    expect(serpentLiftAt(5)).toBeGreaterThan(serpentLiftAt(11));
    expect(serpentLiftAt(11)).toBeGreaterThan(0);
    expect(serpentLiftAt(12)).toBe(0);
    expect(serpentLiftAt(40)).toBe(0);
    // And in the pose itself: the head end rides higher
    // (smaller y) than the ground circuit would put it.
    const pose = serpentPoseAt(0);
    const groundAtHead = SERPENT_CIRCUIT.cy + SERPENT_CIRCUIT.ry;
    expect(pose.head.y).toBeLessThan(groundAtHead);
  });

  it("wears the approved build — deep mid-body, fine tail, slim neck", () => {
    const mid = serpentRadiusAt(0.38);
    expect(mid).toBeGreaterThan(serpentRadiusAt(0));
    expect(mid).toBeGreaterThan(serpentRadiusAt(0.82));
    expect(serpentRadiusAt(1)).toBeLessThan(3);
    const pose = serpentPoseAt(0);
    const radii = pose.points.map((p) => p.radius);
    expect(Math.max(...radii)).toBeCloseTo(mid, 1);
    expect(radii[radii.length - 1]).toBeLessThan(3);
  });

  it("flicks the tongue in its window and holds it in otherwise", () => {
    expect(serpentTongueAt(0.2)).toBeGreaterThan(0.5);
    expect(serpentTongueAt(1.5)).toBe(0);
    expect(serpentTongueAt(2.9)).toBe(0);
  });

  it("keeps the sensor-eye glow inside its bounds all loop long", () => {
    for (let t = 0; t < SERPENT_LOOP_SECONDS; t += 0.5) {
      const glow = serpentEyeGlowAt(t);
      expect(glow).toBeGreaterThanOrEqual(0);
      expect(glow).toBeLessThanOrEqual(1);
    }
  });
});

describe("agamoss serpent — wired into his own area on the deck", () => {
  const root = process.cwd();
  const deckSource = readFileSync(resolve(root, "src/avatar/OfficeCommandDeck.tsx"), "utf8");
  const deckCss = readFileSync(resolve(root, "src/avatar/office-command-deck.css"), "utf8");

  it("the deck renders the living serpent in Agamoss's god view", () => {
    expect(deckSource).toContain("AgamossSerpent");
    expect(deckSource).toContain('centerGodId === "agamoss"');
    expect(deckSource).toContain("office-deck__godview-serpent");
  });

  it("his stage on the deck is a fixed frame — the frame cannot be pushed", () => {
    expect(deckCss).toContain(".office-deck__godview-serpent");
    expect(deckCss).toContain("aspect-ratio: 4 / 3");
    expect(deckCss).toContain(".office-deck__godview-serpent svg");
  });

  it("nothing was deleted — his earlier clip still stands in the record", () => {
    expect(deckSource).toContain('agamoss: "/deck-gods/agamoss-anim.mp4"');
  });
});
