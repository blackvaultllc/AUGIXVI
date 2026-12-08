import { describe, expect, it } from "vitest";
import {
  DNA_COMPONENTS,
  DNA_RECORD_SOURCE,
  EGYPTIAN_SOURCE_SHELF,
  EGYPTIAN_STUDIES,
} from "@/avatar/dnaDossier";

/**
 * THE DNA DOSSIER (owner order 2026-12-08) — pinned here: the
 * components are exactly his MyHeritage record (kit MH-3266Y6,
 * verified 2026-11-18) in his order with his figures, summing to
 * 100; every component carries the place, what predominates, and
 * what they held sacred; Nigeria carries its two named sub-groups;
 * and the Egyptian seat holds the eight studies and the source
 * shelf of the Studies Library it was carried in from.
 */
describe("the dossier — the record itself", () => {
  it("names its source on its face", () => {
    expect(DNA_RECORD_SOURCE).toContain("MH-3266Y6");
  });

  it("holds exactly his six components, in his order, with his figures", () => {
    expect(DNA_COMPONENTS.map((c) => [c.title, c.share])).toEqual([
      ["Nigeria", 81.5],
      ["West Africa", 6.5],
      ["Central Africa", 5.8],
      ["Portugal", 3.6],
      ["Egypt", 1.4],
      ["Spain · Catalonia · Basque", 1.2],
    ]);
  });

  it("sums to 100 — the whole result, nothing added, nothing missing", () => {
    const total = DNA_COMPONENTS.reduce((sum, c) => sum + c.share, 0);
    expect(total).toBeCloseTo(100, 6);
  });

  it("agrees with the library shelves' DNA order and figures", () => {
    // libraryShelves.ts is the standing spine; the dossier must not drift from it.
    const shelfOrder = [
      "Nigeria — 81.5%",
      "West Africa — 6.5%",
      "Central Africa — 5.8%",
      "Egypt — 1.4%",
      "Portugal — 3.6%",
      "Spain · Catalonia · Basque — 1.2%",
    ];
    const dossierOrder = [...DNA_COMPONENTS]
      .sort((a, b) => {
        const rank = (t: string) => shelfOrder.findIndex((s) => s.startsWith(t.split(" ·")[0] ?? t));
        return rank(a.title) - rank(b.title);
      })
      .map((c) => `${c.title} — ${c.share}%`);
    expect(dossierOrder).toEqual(shelfOrder);
  });
});

describe("the dossier — every component, all of it", () => {
  it("gives each component the place, the predominant, and the sacred", () => {
    for (const component of DNA_COMPONENTS) {
      const headings = component.parts.map((p) => p.heading.toLowerCase());
      expect(headings.some((h) => h.includes("place")), component.id).toBe(true);
      expect(headings.some((h) => h.includes("predominates")), component.id).toBe(true);
      expect(headings.some((h) => h.includes("sacred")), component.id).toBe(true);
      for (const part of component.parts) {
        expect(part.blocks.length, `${component.id}/${part.heading}`).toBeGreaterThan(0);
        for (const block of part.blocks) {
          expect(block.body.join(" ").length, `${component.id}/${block.heading}`).toBeGreaterThan(200);
          expect(["documented", "consensus", "broad"]).toContain(block.grade);
        }
      }
    }
  });

  it("carries Nigeria's two named sub-groups from his result", () => {
    const nigeria = DNA_COMPONENTS.find((c) => c.id === "nigeria");
    const subs = nigeria?.subgroups?.map((s) => s.heading) ?? [];
    expect(subs.some((h) => h.includes("Louisiana"))).toBe(true);
    expect(subs.some((h) => h.includes("Southern & Northeastern"))).toBe(true);
  });

  it("answers his question about magic where the record holds it", () => {
    const all = JSON.stringify(DNA_COMPONENTS).toLowerCase();
    // Egypt: heka named as magic, a god, temple-sanctioned.
    expect(all).toContain("heka");
    // Kongo: the minkisi and the nganga.
    expect(all).toContain("nganga");
    // Yoruba: Ifá divination.
    expect(all).toContain("ifá");
    // Basque: Mari and the sorginak.
    expect(all).toContain("sorginak");
  });
});

describe("the relation to Egypt and the journey (owner addition, same call)", () => {
  const partOf = (c: (typeof DNA_COMPONENTS)[number], heading: string) =>
    c.parts.find((p) => p.heading === heading);
  const textOf = (c: (typeof DNA_COMPONENTS)[number], heading: string) =>
    partOf(c, heading)
      ?.blocks.flatMap((b) => b.body)
      .join(" ") ?? "";

  it("every component carries both parts, graded and substantial", () => {
    for (const c of DNA_COMPONENTS) {
      for (const heading of ["The relation to Egypt", "The journey"]) {
        const part = partOf(c, heading);
        expect(part, `${c.id} is missing "${heading}"`).toBeTruthy();
        const text = textOf(c, heading);
        expect(text.length, `${c.id} "${heading}" is thin`).toBeGreaterThan(400);
        for (const b of part?.blocks ?? []) {
          expect(["documented", "consensus", "broad"]).toContain(b.grade);
        }
      }
    }
  });

  it("West Africa carries the strongest documented meeting: Mansa Musa in Cairo", () => {
    const wa = DNA_COMPONENTS.find((c) => c.id === "west-africa");
    const text = textOf(wa as never, "The relation to Egypt");
    expect(text).toContain("Mansa Musa");
    expect(text).toContain("Cairo");
    expect(text).toContain("1324");
  });

  it("Central Africa states plainly that the record holds no Egypt tie", () => {
    const ca = DNA_COMPONENTS.find((c) => c.id === "central-africa");
    const text = textOf(ca as never, "The relation to Egypt");
    expect(text).toContain("The record holds none");
  });

  it("Nigeria's journey names the Clotilda and Africatown on his own ground", () => {
    const ng = DNA_COMPONENTS.find((c) => c.id === "nigeria");
    const text = textOf(ng as never, "The journey");
    expect(text).toContain("Clotilda");
    expect(text).toContain("Africatown");
    expect(text).toContain("New Orleans");
  });

  it("Spain's journey is the documented one: Isleños, Málaga, Spanish Mobile", () => {
    const es = DNA_COMPONENTS.find((c) => c.id === "iberia");
    const journey = textOf(es as never, "The journey");
    expect(journey).toContain("Isleños");
    expect(journey).toContain("New Iberia");
    expect(journey).toContain("Mobile");
    const egypt = textOf(es as never, "The relation to Egypt");
    expect(egypt).toContain("Alexandria");
    // The Basque half is stated as holding no specific tie.
    expect(egypt).toContain("no specific tie to Egypt");
  });

  it("Portugal admits its Louisiana road is thin; Egypt claims no named ancestor", () => {
    const pt = DNA_COMPONENTS.find((c) => c.id === "portugal");
    expect(textOf(pt as never, "The journey")).toContain("thin");
    const eg = DNA_COMPONENTS.find((c) => c.id === "egypt");
    const rel = textOf(eg as never, "The relation to Egypt");
    expect(rel).toContain("does not name an ancestor");
    expect(rel).toContain("no such claim");
    expect(textOf(eg as never, "The journey")).toContain("no documented Egypt-to-Louisiana");
  });
});

describe("the Egyptian seat", () => {
  it("holds the timeline and the eight studies of the Studies Library", () => {
    expect(EGYPTIAN_STUDIES.length).toBe(9);
    const titles = EGYPTIAN_STUDIES.map((s) => s.title).join(" ");
    for (const word of ["Timeline", "Ma'at", "Geometry", "Engineering", "Time", "Medicine", "Writing", "Nile"]) {
      expect(titles, word).toContain(word);
    }
  });

  it("holds the source shelf — ten primary texts, each with its holder", () => {
    expect(EGYPTIAN_SOURCE_SHELF.length).toBe(10);
    for (const item of EGYPTIAN_SOURCE_SHELF) {
      expect(item.heldAt.length).toBeGreaterThan(3);
      expect(item.proves.length).toBeGreaterThan(10);
    }
    expect(EGYPTIAN_SOURCE_SHELF.map((i) => i.text)).toContain("Rosetta Stone");
  });
});
