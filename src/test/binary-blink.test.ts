import { describe, expect, it } from "vitest";
import {
  BINARY_BLINK_FLASH_MS,
  PUPIL_BYTE_CENTERS,
  PUPIL_BYTE_H,
  PUPIL_BYTE_W,
  PUPIL_SHINE_CENTERS,
  PUPIL_SHINE_H,
  PUPIL_SHINE_W,
  blinkByte,
  blinkGazeShift,
  blinkNibble,
  blinkNibbles,
  eyeOpeningRects,
  pupilByteRects,
  pupilShineRects,
} from "@/avatar/binaryBlink";
import { ANUBIS_FEATURES } from "@/avatar/LivingPortrait";

/**
 * THE BINARY BLINK (owner design 2026-11-27 ~23:10 CST): the
 * lid blink is REMOVED for Anubis — his eyes shine gold at
 * rest, and his blink is one byte: eight 0/1 characters
 * flashing inside BOTH eyes for about a second, clipped
 * strictly inside the eye OPENINGS of his fixed portrait,
 * never over the skin. These pins hold the geometry and the
 * byte law: the openings are calibrated to this portrait
 * (face.webp — see binaryBlink.ts), the flash rectangles sit
 * strictly inside the old lid footprint so the byte can
 * never paint over skin, and a byte is always exactly eight
 * 0/1 characters, the same in both eyes (the render pins
 * that half in living-portrait.test.tsx).
 *
 * THE PUPIL-STRICT PROMOTION (owner order 2026-11-28)
 * supersedes the RENDER half of that design: what his blink
 * shows now is the sandbox's approved treatment — FOUR bits
 * inside each PUPIL, each eye rolling its own, on small
 * ellipse displays centered dead on the measured pupils,
 * with the shine standing on the irises. The byte and the
 * openings stay pinned below as the record of the first
 * design; the nibble pair and the pupil displays are what
 * render (the render pins live in living-portrait.test.tsx).
 */
describe("blinkByte — one byte, eight characters", () => {
  it("is always exactly eight 0/1 characters", () => {
    for (let i = 0; i < 200; i += 1) {
      expect(blinkByte(Math.random)).toMatch(/^[01]{8}$/);
    }
  });

  it("reads the random source bit by bit", () => {
    expect(blinkByte(() => 0.99)).toBe("11111111");
    expect(blinkByte(() => 0.01)).toBe("00000000");
    let call = 0;
    expect(blinkByte(() => (call++ % 2 === 0 ? 0.9 : 0.1))).toBe("10101010");
  });

  it("the flash stands about a second", () => {
    expect(BINARY_BLINK_FLASH_MS).toBe(1000);
  });
});

describe("eyeOpeningRects — calibrated to this portrait, inside the eyes", () => {
  it("Anubis's openings are the calibrated ones (6.6 x 4.5 on the fixed centers)", () => {
    expect(ANUBIS_FEATURES.eyeOpenW).toBe(6.6);
    expect(ANUBIS_FEATURES.eyeOpenH).toBe(4.5);
    const rects = eyeOpeningRects(ANUBIS_FEATURES);
    // Corner = center − half the opening: (42.3, 39.6) / (57.7, 39.8).
    expect(rects.left.width).toBe(6.6);
    expect(rects.left.height).toBe(4.5);
    expect(rects.left.left).toBeCloseTo(39.0, 6);
    expect(rects.left.top).toBeCloseTo(37.35, 6);
    expect(rects.right.width).toBe(6.6);
    expect(rects.right.height).toBe(4.5);
    expect(rects.right.left).toBeCloseTo(54.4, 6);
    expect(rects.right.top).toBeCloseTo(37.55, 6);
  });

  it("each opening sits STRICTLY inside its lid footprint — the byte never touches skin", () => {
    const rects = eyeOpeningRects(ANUBIS_FEATURES);
    for (const side of ["left", "right"] as const) {
      const open = rects[side];
      const center = side === "left" ? ANUBIS_FEATURES.leftEye : ANUBIS_FEATURES.rightEye;
      const lidLeft = center.x - ANUBIS_FEATURES.eyeW / 2;
      const lidTop = center.y - ANUBIS_FEATURES.eyeH / 2;
      expect(open.width).toBeLessThan(ANUBIS_FEATURES.eyeW);
      expect(open.height).toBeLessThan(ANUBIS_FEATURES.eyeH);
      expect(open.left).toBeGreaterThan(lidLeft);
      expect(open.left + open.width).toBeLessThan(lidLeft + ANUBIS_FEATURES.eyeW);
      expect(open.top).toBeGreaterThan(lidTop);
      expect(open.top + open.height).toBeLessThan(lidTop + ANUBIS_FEATURES.eyeH);
    }
  });

  it("a map without an opening size falls back to the lid footprint itself", () => {
    const rects = eyeOpeningRects({
      leftEye: { x: 40, y: 40 },
      rightEye: { x: 60, y: 40 },
      eyeW: 8,
      eyeH: 5,
    });
    expect(rects.left).toEqual({ left: 36, top: 37.5, width: 8, height: 5 });
    expect(rects.right).toEqual({ left: 56, top: 37.5, width: 8, height: 5 });
  });
});

describe("blinkNibble / blinkNibbles — the pupil-strict blink (promotion 2026-11-28)", () => {
  it("a nibble is always exactly four 0/1 characters", () => {
    for (let i = 0; i < 200; i += 1) {
      expect(blinkNibble(Math.random)).toMatch(/^[01]{4}$/);
    }
  });

  it("reads the random source bit by bit", () => {
    expect(blinkNibble(() => 0.99)).toBe("1111");
    expect(blinkNibble(() => 0.01)).toBe("0000");
    let call = 0;
    expect(blinkNibble(() => (call++ % 2 === 0 ? 0.9 : 0.1))).toBe("1010");
  });

  it("the pair is TWO rolls, one per eye — never one string shown twice", () => {
    // A source that runs high for the first roll and low for
    // the second must land differently in each eye: proof the
    // eyes roll separately, in sequence.
    let call = 0;
    const pair = blinkNibbles(() => (call++ < 4 ? 0.9 : 0.1));
    expect(pair.left).toBe("1111");
    expect(pair.right).toBe("0000");
  });

  it("the flash still stands about a second", () => {
    expect(BINARY_BLINK_FLASH_MS).toBe(1000);
  });
});

describe("pupil displays — the sandbox's measured seats, inside the pupils only", () => {
  it("the shine stands on the iris centers at the approved size (5.2 wide, aspect 1.6)", () => {
    expect(PUPIL_SHINE_W).toBe(5.2);
    expect(PUPIL_SHINE_H).toBeCloseTo(3.25, 6);
    const rects = pupilShineRects();
    expect(rects.left.left).toBeCloseTo(PUPIL_SHINE_CENTERS.left.x - PUPIL_SHINE_W / 2, 6);
    expect(rects.left.top).toBeCloseTo(PUPIL_SHINE_CENTERS.left.y - PUPIL_SHINE_H / 2, 6);
    expect(rects.right.left).toBeCloseTo(PUPIL_SHINE_CENTERS.right.x - PUPIL_SHINE_W / 2, 6);
    expect(rects.right.top).toBeCloseTo(PUPIL_SHINE_CENTERS.right.y - PUPIL_SHINE_H / 2, 6);
  });

  it("the byte displays are centered dead on the measured pupils (42.4, 39.4) / (57.9, 39.4)", () => {
    // RE-MEASURED 2026-11-30 (owner defect: the bits stood off
    // his pupils): two grounding passes on the shipped face.webp
    // — points (42.1, 39.4) / (58.0, 39.4), boxes centered
    // (42.7, 39.3) / (57.8, 39.3) — averaged to the seats below.
    // The sandbox pass's (40.3, 39.5) / (57.2, 39.5) sat left of
    // both pupils; the left display barely reached its pupil.
    expect(PUPIL_BYTE_CENTERS.left).toEqual({ x: 42.4, y: 39.4 });
    expect(PUPIL_BYTE_CENTERS.right).toEqual({ x: 57.9, y: 39.4 });
    const rects = pupilByteRects();
    expect(rects.left.width).toBe(PUPIL_BYTE_W);
    expect(rects.left.left + rects.left.width / 2).toBeCloseTo(42.4, 6);
    expect(rects.left.top + rects.left.height / 2).toBeCloseTo(39.4, 6);
    expect(rects.right.left + rects.right.width / 2).toBeCloseTo(57.9, 6);
    expect(rects.right.top + rects.right.height / 2).toBeCloseTo(39.4, 6);
  });

  it("the byte display is SMALLER than the shine display — digits smaller than the pupil", () => {
    expect(PUPIL_BYTE_W).toBeLessThan(PUPIL_SHINE_W);
    expect(PUPIL_BYTE_H).toBeLessThan(PUPIL_SHINE_H);
    const bytes = pupilByteRects();
    const shines = pupilShineRects();
    expect(bytes.left.width).toBeLessThan(shines.left.width);
    expect(bytes.left.height).toBeLessThan(shines.left.height);
  });

  it("blinkGazeShift — the bits ride the gaze to the pupil (owner defect 2026-11-30)", () => {
    const rects = pupilByteRects();
    // A centered gaze shifts nothing — the bits stand on the pupil at rest.
    expect(blinkGazeShift(rects.left, { x: 0, y: 0 })).toEqual({ xPct: 0, yPct: 0 });
    // Anubis's widest waypoint: (0.8, 0.55) x his 0.95 travel =
    // (0.76, 0.5225) percent of the face, expressed against the
    // display's own 3.3 x ~1.94 seat.
    const shift = blinkGazeShift(rects.left, { x: 0.76, y: 0.5225 });
    expect(shift.xPct).toBeCloseTo((0.76 / PUPIL_BYTE_W) * 100, 6);
    expect(shift.yPct).toBeCloseTo((0.5225 / PUPIL_BYTE_H) * 100, 6);
    // The same gaze gives the same shift in the right eye — one look, both eyes.
    expect(blinkGazeShift(rects.right, { x: 0.76, y: 0.5225 })).toEqual(shift);
    // And the shift follows the gaze's direction — left and up go negative.
    const back = blinkGazeShift(rects.left, { x: -0.76, y: -0.19 });
    expect(back.xPct).toBeLessThan(0);
    expect(back.yPct).toBeLessThan(0);
  });

  it("both displays sit STRICTLY inside the old lid footprint — nothing touches his skin", () => {
    const shines = pupilShineRects();
    const bytes = pupilByteRects();
    for (const side of ["left", "right"] as const) {
      const center = side === "left" ? ANUBIS_FEATURES.leftEye : ANUBIS_FEATURES.rightEye;
      const lidLeft = center.x - ANUBIS_FEATURES.eyeW / 2;
      const lidTop = center.y - ANUBIS_FEATURES.eyeH / 2;
      const lidRight = lidLeft + ANUBIS_FEATURES.eyeW;
      const lidBottom = lidTop + ANUBIS_FEATURES.eyeH;
      for (const rect of [shines[side], bytes[side]]) {
        expect(rect.left).toBeGreaterThan(lidLeft);
        expect(rect.left + rect.width).toBeLessThan(lidRight);
        expect(rect.top).toBeGreaterThan(lidTop);
        expect(rect.top + rect.height).toBeLessThan(lidBottom);
      }
    }
  });
});
