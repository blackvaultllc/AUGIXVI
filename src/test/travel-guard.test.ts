/**
 * TRAVEL GUARD — the plain record behind the Security Defense
 * Map: the seed carries Morocco built only from opened sources,
 * the contacts start empty, her location starts unset, the
 * sanitizer holds every line inside its caps, and the
 * coordinate articulation reads typed coordinates whole.
 */
import { describe, expect, it } from "vitest";
import {
  emptyTravelGuardFile,
  formatLat,
  formatLon,
  formatPair,
  parseLatLon,
  sanitizeTravelGuardFile,
  seededTravelGuard,
} from "@/avatar/travelGuard";

describe("travel guard seed", () => {
  it("carries the Morocco card with every figure sourced and graded", () => {
    const seed = seededTravelGuard(1_700_000_000_000);
    expect(seed.cards).toHaveLength(1);
    const card = seed.cards[0]!;
    expect(card.country).toBe("Morocco");
    expect(card.code).toBe("MA");
    expect(card.center).toEqual({ lat: 33.5731, lon: -7.5898 });
    for (const entry of card.entries) {
      expect(entry.source.length).toBeGreaterThan(0);
      expect(entry.sourceUrl).toMatch(/^https:\/\//);
      expect(entry.sourceDate.length).toBeGreaterThan(0);
      expect(["proven", "reported", "not-settled", "unavailable"]).toContain(entry.grade);
    }
  });

  it("stands the advisory at Level 2 and the homicide rate on the UNODC figure", () => {
    const card = seededTravelGuard(0).cards[0]!;
    const advisory = card.entries.find((e) => e.id === "advisory")!;
    expect(advisory.value).toContain("Level 2");
    expect(advisory.grade).toBe("proven");
    const homicide = card.entries.find((e) => e.id === "homicide")!;
    expect(homicide.value).toContain("1.71");
    expect(homicide.source).toContain("UNODC");
  });

  it("leaves the kidnapping rate standing UNAVAILABLE — no figure invented", () => {
    const card = seededTravelGuard(0).cards[0]!;
    const kidnapping = card.entries.find((e) => e.id === "kidnapping")!;
    expect(kidnapping.value).toBeNull();
    expect(kidnapping.grade).toBe("unavailable");
    expect(kidnapping.detail).toContain("historically low");
  });

  it("prefills the emergency numbers from the named sources, contacts empty, location unset", () => {
    const seed = seededTravelGuard(0);
    expect(seed.location).toBeNull();
    expect(seed.contacts).toEqual([]);
    const labels = seed.emergency.map((e) => e.label);
    expect(labels).toContain("Police");
    expect(labels).toContain("Ambulance");
    expect(labels).toContain("U.S. Embassy Rabat");
    expect(labels).toContain("U.S. Consulate General Casablanca");
    for (const entry of seed.emergency) {
      expect(entry.source).not.toBeNull();
      expect(entry.number.length).toBeGreaterThan(0);
    }
    const consulate = seed.emergency.find((e) => e.id === "ma-consulate")!;
    expect(consulate.number).toBe("+212 522-64-20-99");
  });
});

describe("travel guard sanitizer", () => {
  it("drops malformed rows and keeps the good ones", () => {
    const out = sanitizeTravelGuardFile({
      version: 1,
      updatedAtMs: 42,
      location: { lat: 200, lon: 0, label: "Nowhere", note: "", setAtMs: 1 },
      emergency: [
        { id: "a", label: "Police", number: "190", note: "", source: null },
        { id: "b", label: "", number: "190" },
        { id: "c", label: "No number" },
        "junk",
      ],
      contacts: [
        { id: "k", name: "Amina", relation: "Aunt", address: "1 Rue X, Rabat", phone: "+212 600-000000", note: "" },
        { id: "j", name: "" },
      ],
      cards: [{ country: "", code: "MA", center: { lat: 0, lon: 0 }, entries: [] }],
    });
    expect(out.location).toBeNull();
    expect(out.emergency.map((e) => e.id)).toEqual(["a"]);
    expect(out.contacts.map((c) => c.name)).toEqual(["Amina"]);
    expect(out.cards).toEqual([]);
    expect(out.updatedAtMs).toBe(42);
  });

  it("forces an unavailable entry's value to null even if a value was smuggled in", () => {
    const out = sanitizeTravelGuardFile({
      cards: [
        {
          country: "Morocco",
          code: "ma",
          center: { lat: 33.5, lon: -7.5 },
          zoom: 99,
          builtDate: "2026-12-15",
          entries: [
            {
              id: "kidnapping",
              label: "Kidnapping rate",
              value: "0.0 per 100,000",
              detail: "",
              source: "Nowhere",
              sourceUrl: "",
              sourceDate: "",
              grade: "unavailable",
            },
          ],
        },
      ],
    });
    expect(out.cards[0]!.entries[0]!.value).toBeNull();
    expect(out.cards[0]!.code).toBe("MA");
    expect(out.cards[0]!.zoom).toBe(19);
  });

  it("reads garbage as the empty record", () => {
    expect(sanitizeTravelGuardFile(null)).toEqual(emptyTravelGuardFile());
    expect(sanitizeTravelGuardFile("nope")).toEqual(emptyTravelGuardFile());
    expect(sanitizeTravelGuardFile([1, 2])).toEqual(emptyTravelGuardFile());
  });

  it("round-trips the seed whole", () => {
    const seed = seededTravelGuard(123);
    expect(sanitizeTravelGuardFile(JSON.parse(JSON.stringify(seed)))).toEqual(seed);
  });
});

describe("coordinate articulation", () => {
  it("formats hemispheres whole", () => {
    expect(formatLat(33.5731)).toBe("33.573100° N");
    expect(formatLat(-33.9)).toBe("33.900000° S");
    expect(formatLon(-7.5898)).toBe("7.589800° W");
    expect(formatLon(139.69)).toBe("139.690000° E");
    expect(formatPair({ lat: 33.5731, lon: -7.5898 })).toBe("33.573100, -7.589800");
  });

  it("parses the typed forms", () => {
    expect(parseLatLon("33.5731, -7.5898")).toEqual({ lat: 33.5731, lon: -7.5898 });
    expect(parseLatLon("33.5731 -7.5898")).toEqual({ lat: 33.5731, lon: -7.5898 });
    expect(parseLatLon("33.5731 N, 7.5898 W")).toEqual({ lat: 33.5731, lon: -7.5898 });
    expect(parseLatLon("7.5898 W, 33.5731 N")).toEqual({ lat: 33.5731, lon: -7.5898 });
    expect(parseLatLon("lat 34.0209 lon -6.8416")).toEqual({ lat: 34.0209, lon: -6.8416 });
  });

  it("refuses what is not a coordinate pair", () => {
    expect(parseLatLon("Casablanca")).toBeNull();
    expect(parseLatLon("33.5731")).toBeNull();
    expect(parseLatLon("133.5, -7.5")).toBeNull();
    expect(parseLatLon("")).toBeNull();
  });
});
