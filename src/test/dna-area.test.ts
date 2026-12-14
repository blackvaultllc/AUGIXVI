import { describe, expect, it } from "vitest";
import {
  CHROMOSOME_COUNTS,
  CHROMOSOME_LENGTHS,
  DNA_FILE_FACTS,
  DNA_GAPS,
  DNA_MARKERS,
  DNA_UNLOCKS,
  MTA_LINES,
  MYHERITAGE_LINES,
  UNLOCK_LAYER_LABEL,
  chromosomeCountTotal,
  chromosomeRows,
  markerOffsetPct,
} from "@/avatar/dnaArea";

/**
 * THE DNA AREA — THE RECORD OF THE BLOOD (owner order
 * 2026-12-14). Pinned here: the area's facts are the
 * verified facts of his own file (read 2026-12-14), the
 * counts sum to the file itself, every named marker
 * carries the genotype the file carries at its true
 * position, the gaps stand as gaps and never as cleared,
 * and the unlocking layer is labeled simulation on its
 * face — nothing simulated is dressed as fact.
 */
describe("the dna area data", () => {
  it("carries the file's own counts, and they reconcile", () => {
    expect(DNA_FILE_FACTS.rows).toBe(593345);
    expect(DNA_FILE_FACTS.validCalls).toBe(592077);
    expect(DNA_FILE_FACTS.noCalls).toBe(1268);
    expect(DNA_FILE_FACTS.validCalls + DNA_FILE_FACTS.noCalls).toBe(DNA_FILE_FACTS.rows);
    // The binary mark's shape, by his own document's method:
    // 4 bits per valid call.
    expect(DNA_FILE_FACTS.validCalls * 4).toBe(2368308);
    expect(DNA_FILE_FACTS.yRows).toBe(8447);
    expect(DNA_FILE_FACTS.xRows).toBe(24045);
    expect(DNA_FILE_FACTS.xHeterozygous).toBe(0);
  });

  it("counts every chromosome's rows from the file, summing to the whole", () => {
    expect(chromosomeCountTotal()).toBe(593345);
    expect(CHROMOSOME_COUNTS["1"]).toBe(44076);
    expect(CHROMOSOME_COUNTS["X"]).toBe(24045);
    expect(CHROMOSOME_COUNTS["Y"]).toBe(8447);
    const rows = chromosomeRows();
    expect(rows).toHaveLength(24);
    for (const row of rows) {
      expect(row.length).toBe(CHROMOSOME_LENGTHS[row.chromosome]);
      expect(row.count).toBe(CHROMOSOME_COUNTS[row.chromosome]);
    }
  });

  it("carries the named markers exactly as the file reads them", () => {
    const expected: Record<string, { chromosome: string; position: number; genotype: string }> = {
      rs2814778: { chromosome: "1", position: 159174683, genotype: "CC" },
      rs6025: { chromosome: "1", position: 169519049, genotype: "CC" },
      rs1801133: { chromosome: "1", position: 11856378, genotype: "GG" },
      rs4988235: { chromosome: "2", position: 136608646, genotype: "GG" },
      rs1801282: { chromosome: "3", position: 12393125, genotype: "CC" },
      rs713598: { chromosome: "7", position: 141673345, genotype: "CG" },
      rs1799853: { chromosome: "10", position: 96702047, genotype: "CC" },
      rs671: { chromosome: "12", position: 112241766, genotype: "GG" },
      rs17822931: { chromosome: "16", position: 48258198, genotype: "TC" },
      rs7412: { chromosome: "19", position: 45412079, genotype: "CC" },
      rs738409: { chromosome: "22", position: 44324727, genotype: "CC" },
    };
    expect(DNA_MARKERS).toHaveLength(11);
    for (const marker of DNA_MARKERS) {
      const want = expected[marker.rsid];
      expect(want, marker.rsid).toBeTruthy();
      expect(marker.chromosome).toBe(want?.chromosome);
      expect(marker.position).toBe(want?.position);
      expect(marker.genotype).toBe(want?.genotype);
      // The pin stands on its chromosome, at a true offset.
      const length = CHROMOSOME_LENGTHS[marker.chromosome] ?? 0;
      expect(marker.position).toBeGreaterThan(0);
      expect(marker.position).toBeLessThan(length);
      const pct = markerOffsetPct(marker);
      expect(pct).toBeGreaterThan(0);
      expect(pct).toBeLessThan(100);
    }
    // Chromosome 1 carries three of the named marks.
    const chr1 = chromosomeRows().find((r) => r.chromosome === "1");
    expect(chr1?.markers).toHaveLength(3);
  });

  it("states the APOE half-reading honestly — no full type is called", () => {
    const apoe = DNA_MARKERS.find((m) => m.rsid === "rs7412");
    expect(apoe?.meaning).toMatch(/rs429358/);
    expect(apoe?.meaning).toMatch(/NOT on his chip/);
    // rs429358 itself is never presented as a read marker.
    expect(DNA_MARKERS.some((m) => m.rsid === "rs429358")).toBe(false);
  });

  it("holds the gaps as gaps — untested, never cleared", () => {
    expect(DNA_GAPS.map((g) => g.name)).toEqual([
      "Sickle cell",
      "G6PD",
      "HFE — the iron markers",
      "ACTN3 — the sprint mark",
    ]);
    const gapRsids = DNA_GAPS.map((g) => g.rsid).filter(Boolean);
    expect(gapRsids).toContain("rs334");
    expect(gapRsids).toContain("rs1050828");
    for (const rsid of gapRsids) {
      expect(DNA_MARKERS.some((m) => m.rsid === rsid)).toBe(false);
    }
  });

  it("states the HFE correction exactly — main marker untested, two lesser markers read", () => {
    // Verified against his file on the 2026-12-14 recheck:
    // rs1800562 (C282Y) has 0 rows on the chip; rs1799945
    // (H63D) reads CG at 6:26091179; rs1800730 (S65C)
    // reads AA at 6:26091185.
    const hfe = DNA_GAPS.find((g) => g.name === "HFE — the iron markers");
    expect(hfe?.rsid).toBe("rs1800562");
    expect(hfe?.what).toMatch(/UNTESTED, not cleared/);
    expect(hfe?.what).toMatch(/rs1799945\) reads CG/);
    expect(hfe?.what).toMatch(/does not load iron/);
    expect(hfe?.what).toMatch(/rs1800730\) reads AA/);
    // The old blanket claim is gone.
    expect(hfe?.what).not.toMatch(/not read by this chip/);
  });

  it("labels the unlocking layer as simulation, every entry on a real basis", () => {
    expect(UNLOCK_LAYER_LABEL).toMatch(/SIMULATION/);
    expect(DNA_UNLOCKS.length).toBeGreaterThanOrEqual(6);
    for (const unlock of DNA_UNLOCKS) {
      expect(unlock.basis.length).toBeGreaterThan(0);
      expect(unlock.reading.length).toBeGreaterThan(0);
    }
    // The untested four stand in the simulation as shut, not unlocked.
    const untested = DNA_UNLOCKS.find((u) => /Untested Four/.test(u.title));
    expect(untested?.reading).toMatch(/whole-genome sequencing/);
  });

  it("carries both instruments' lines as reported, unedited to match", () => {
    const mh = MYHERITAGE_LINES.reduce((sum, l) => sum + l.share, 0);
    expect(Math.round(mh * 10) / 10).toBe(100);
    expect(MYHERITAGE_LINES[0]).toEqual({ name: "Nigeria", share: 81.5 });
    expect(MTA_LINES[0]).toEqual({ name: "Yoruba Peoples", share: 52.6 });
    expect(MTA_LINES[1]).toEqual({ name: "Swahili Coast Civilization", share: 23.8 });
  });
});
