/**
 * THE CALIBRATION RECORD — SIDE ONE OF THE DNA AREA
 * (owner order 2026-12-14 ~16:29 CST: the DNA area stands
 * in two clearly separated sides; side one is "that's true
 * DNA" — his genetic record, PLUS a calibration record of
 * his measured self: "It knows my weight, it knows my
 * strength, has my eyes — I can take pictures of everything
 * to calibrate me and my DNA.").
 *
 * DATA LAW, ABSOLUTE (the same order): the calibration
 * record holds ONLY values he enters and pictures he
 * uploads. A measure he has not given reads NOT YET
 * MEASURED — never a guessed number, never a pulled
 * estimate. Nothing is inferred from a photo beyond what
 * he states with it (the caption is his words; the record
 * adds none). His confirmed photograph stands as the
 * gate's reference on the home core — it is named here,
 * never copied here.
 *
 * The record is held on this device (the browser's own
 * store, under this key) — it never leaves the device for
 * any server this window can reach, and the DNA area's
 * owner-only gate stands over it exactly as it stands over
 * the genetic record.
 */

export type CalibrationKind = "weight" | "strength" | "eyes" | "note";

export interface CalibrationEntry {
  id: string;
  kind: CalibrationKind;
  /** His label for the measure, in his words ("bench press", "grip"). */
  label: string;
  /** The value as he entered it, in his words and units. */
  value: string;
  /** Epoch ms of the entry. */
  at: number;
}

export interface CalibrationPhoto {
  id: string;
  /** His caption — what he states with the picture. The record adds nothing. */
  caption: string;
  /** The picture itself, downscaled at entry to the record's measure. */
  dataUrl: string;
  /** Epoch ms of the upload. */
  at: number;
}

export interface CalibrationRecord {
  entries: CalibrationEntry[];
  photos: CalibrationPhoto[];
}

export const CALIBRATION_KEY = "augi.dna.calibration.v1";
export const NOT_YET_MEASURED = "NOT YET MEASURED";

export const EMPTY_CALIBRATION: CalibrationRecord = { entries: [], photos: [] };

export function parseCalibration(raw: string | null): CalibrationRecord {
  if (!raw) return { entries: [], photos: [] };
  try {
    const parsed = JSON.parse(raw) as Partial<CalibrationRecord>;
    const entries = Array.isArray(parsed.entries)
      ? parsed.entries.filter(
          (e): e is CalibrationEntry =>
            !!e &&
            typeof e === "object" &&
            typeof (e as CalibrationEntry).id === "string" &&
            typeof (e as CalibrationEntry).value === "string" &&
            typeof (e as CalibrationEntry).at === "number",
        )
      : [];
    const photos = Array.isArray(parsed.photos)
      ? parsed.photos.filter(
          (p): p is CalibrationPhoto =>
            !!p &&
            typeof p === "object" &&
            typeof (p as CalibrationPhoto).id === "string" &&
            typeof (p as CalibrationPhoto).dataUrl === "string" &&
            typeof (p as CalibrationPhoto).at === "number",
        )
      : [];
    return { entries, photos };
  } catch {
    return { entries: [], photos: [] };
  }
}

export function loadCalibration(
  storage: Pick<Storage, "getItem"> | null = typeof localStorage !== "undefined" ? localStorage : null,
): CalibrationRecord {
  try {
    return parseCalibration(storage?.getItem(CALIBRATION_KEY) ?? null);
  } catch {
    return { entries: [], photos: [] };
  }
}

export function saveCalibration(
  record: CalibrationRecord,
  storage: Pick<Storage, "setItem"> | null = typeof localStorage !== "undefined" ? localStorage : null,
): boolean {
  try {
    storage?.setItem(CALIBRATION_KEY, JSON.stringify(record));
    return true;
  } catch {
    return false;
  }
}

/** The latest entry of a kind, or null — the NOT YET MEASURED case. */
export function latestOfKind(
  record: CalibrationRecord,
  kind: CalibrationKind,
): CalibrationEntry | null {
  const ofKind = record.entries.filter((e) => e.kind === kind);
  if (ofKind.length === 0) return null;
  return ofKind.reduce((a, b) => (b.at >= a.at ? b : a));
}

/** A measure's face: his entered value, or NOT YET MEASURED. Nothing else can stand here. */
export function measureFace(record: CalibrationRecord, kind: CalibrationKind): string {
  return latestOfKind(record, kind)?.value ?? NOT_YET_MEASURED;
}
