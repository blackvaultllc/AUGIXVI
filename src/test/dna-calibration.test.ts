import { describe, expect, it } from "vitest";
import {
  EMPTY_CALIBRATION,
  NOT_YET_MEASURED,
  loadCalibration,
  measureFace,
  parseCalibration,
  saveCalibration,
  type CalibrationRecord,
} from "@/avatar/dnaCalibration";
import { DNA_FOODS_STUDY, DNA_HYPOTHESIS, HYPOTHESIS_LABEL } from "@/avatar/dnaArea";

/**
 * THE DNA AREA IN TWO SIDES (owner refinement 2026-12-14
 * ~16:29 CST): SIDE ONE is the true record plus his
 * CALIBRATION — "It knows my weight, it knows my
 * strength, has my eyes." The data law is absolute: the
 * record holds ONLY what he entered; a measure he has
 * not given reads NOT YET MEASURED, never a guess.
 * SIDE TWO is the theory, labeled on its face.
 */

function memoryStorage() {
  const map = new Map<string, string>();
  return {
    getItem: (k: string) => map.get(k) ?? null,
    setItem: (k: string, v: string) => {
      map.set(k, v);
    },
  };
}

describe("the calibration record — only what he entered can stand (owner order 2026-12-14 ~16:29 CST)", () => {
  it("an empty record reads NOT YET MEASURED on every face — no guessed number anywhere", () => {
    expect(measureFace(EMPTY_CALIBRATION, "weight")).toBe(NOT_YET_MEASURED);
    expect(measureFace(EMPTY_CALIBRATION, "strength")).toBe(NOT_YET_MEASURED);
    expect(measureFace(EMPTY_CALIBRATION, "eyes")).toBe(NOT_YET_MEASURED);
    expect(loadCalibration(memoryStorage())).toEqual({ entries: [], photos: [] });
  });

  it("an entered value stands exactly as entered, and the latest entry carries the face", () => {
    const record: CalibrationRecord = {
      entries: [
        { id: "1", kind: "weight", label: "Morning", value: "210 lb", at: 100 },
        { id: "2", kind: "weight", label: "Evening", value: "208 lb", at: 200 },
        { id: "3", kind: "strength", label: "Grip", value: "110 lb", at: 150 },
      ],
      photos: [],
    };
    expect(measureFace(record, "weight")).toBe("208 lb");
    expect(measureFace(record, "strength")).toBe("110 lb");
    // A kind with no entry still reads unmeasured — one
    // measure never leaks onto another's face.
    expect(measureFace(record, "eyes")).toBe(NOT_YET_MEASURED);
  });

  it("the record round-trips through storage whole — values and photos as given", () => {
    const storage = memoryStorage();
    const record: CalibrationRecord = {
      entries: [{ id: "1", kind: "eyes", label: "Eyes", value: "bifocals, both eyes", at: 5 }],
      photos: [{ id: "p1", caption: "front", dataUrl: "data:image/jpeg;base64,x", at: 6 }],
    };
    expect(saveCalibration(record, storage)).toBe(true);
    expect(loadCalibration(storage)).toEqual(record);
  });

  it("a corrupt or foreign record parses to empty — nothing unentered can sneak in", () => {
    expect(parseCalibration("not json")).toEqual({ entries: [], photos: [] });
    expect(parseCalibration('{"entries":[{"value":42}],"photos":[{"id":7}]}')).toEqual({
      entries: [],
      photos: [],
    });
    expect(parseCalibration(null)).toEqual({ entries: [], photos: [] });
  });
});

describe("side two — the theory always carries its label (owner order 2026-12-14 ~16:27 CST)", () => {
  it("the hypothesis is labeled THEORETICAL HYPOTHESIS — NOT PROVEN, on its face", () => {
    expect(HYPOTHESIS_LABEL).toBe("THEORETICAL HYPOTHESIS — NOT PROVEN");
    expect(DNA_HYPOTHESIS.title).toContain("Super Soldier");
    expect(DNA_HYPOTHESIS.claims.length).toBeGreaterThan(0);
    // Every claim carries its ground in the true record
    // and what would have to be true — theory language
    // throughout, no procedure of any kind.
    for (const claim of DNA_HYPOTHESIS.claims) {
      expect(claim.ground.length).toBeGreaterThan(0);
      expect(claim.wouldTake.length).toBeGreaterThan(0);
    }
    const all = JSON.stringify(DNA_HYPOTHESIS).toLowerCase();
    expect(all).not.toContain("dosage");
    expect(all).not.toContain("inject");
    expect(all).not.toContain("protocol");
  });

  it("the foods study block stands on side two — graded lines, no amounts, no prescription (owner order 2026-12-14 ~19:29 EST)", () => {
    expect(DNA_FOODS_STUDY.lines.length).toBe(10);
    const all = DNA_FOODS_STUDY.lines.join("\n");
    // The one proven food connection and the honest
    // no-connection findings both stand, graded.
    expect(all).toContain("LCT GG (the lactase mark)");
    expect(all).toContain("PROVEN");
    expect(all).toContain("NO ESTABLISHED FOOD CONNECTION");
    expect(all).toContain("STUDIED-NOT-SETTLED");
    const whole = JSON.stringify(DNA_FOODS_STUDY).toLowerCase();
    expect(whole).not.toContain("dosage");
    expect(whole).not.toContain("inject");
    expect(whole).not.toContain("protocol");
    // No pork is listed as a food anywhere in the block —
    // the only mention is its standing exclusion.
    expect(whole).toContain("no pork stands anywhere in these lists");
  });
});
