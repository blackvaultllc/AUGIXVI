/**
 * THE DNA AREA — THE RECORD OF THE BLOOD (owner order
 * 2026-12-14, live voice call; go-ahead for building inside
 * this tree given by the owner in plain words the same day).
 *
 * His DNA area, in his office beside the dossier: the file
 * itself (the counts, the quality, the binary mark's shape),
 * THE CHART of his named markers with what each one means,
 * the chromosome map with his marks at their true positions,
 * the lines of his ancestry on both instruments that have
 * read him, and — separated and labeled on its face — THE
 * UNLOCKING, a simulation layer that reads the record as a
 * map of doors. The simulation is a way of looking; it is
 * never presented as a fact about his body.
 *
 * THE FACTS ARE FROM HIS OWN FILE, verified 2026-12-14 by
 * reading the file itself: MyHeritage raw data (MHv1.0,
 * low-pass whole genome sequencing, reference build 37),
 * 593,345 SNP rows. Genotypes below are the file's own
 * readings, on the forward strand, exactly as carried.
 * Counts per chromosome are counts of rows in that file —
 * nothing else of the file stands in this module: no raw
 * sequence, no row dump. The binary mark itself is NOT
 * here and never is: it stands only on the home core and
 * is read from there by dnaMark.server.ts.
 *
 * THE HONEST GAPS STAND AS GAPS: a marker the chip does
 * not carry is UNTESTED — never cleared, never guessed.
 *
 * Pure data — unit-testable, no DOM.
 */
import { DNA_COMPONENTS } from "./dnaDossier";

/** The most of the binary code any single read from the
 *  core may carry into this area — the code is viewed in
 *  bounded windows, never shipped whole (dnaMark.server.ts
 *  enforces this at the read). */
export const MARK_SEGMENT_BITS = 960;

export const DNA_AREA_SOURCE =
  "His own file: MyHeritage raw DNA data (MHv1.0, low-pass whole genome " +
  "sequencing, reference build 37) — 593,345 SNP rows, read and verified " +
  "2026-12-14. A genealogical record read plainly; the file itself states " +
  "it is not intended for medical purposes, and this area is not a medical reading.";

export interface DnaFileFacts {
  /** SNP rows in the file. */
  rows: number;
  /** Rows carrying a called genotype. */
  validCalls: number;
  /** Rows with no call. */
  noCalls: number;
  /** No-call rate, percent. */
  noCallRatePct: number;
  /** Autosomal heterozygosity, percent. */
  autosomalHeterozygosityPct: number;
  /** X-chromosome called rows. */
  xRows: number;
  /** X-chromosome heterozygous calls — zero is exactly male-normal. */
  xHeterozygous: number;
  /** Y-chromosome called rows (marker rows on the one Y). */
  yRows: number;
}

export const DNA_FILE_FACTS: DnaFileFacts = {
  rows: 593345,
  validCalls: 592077,
  noCalls: 1268,
  noCallRatePct: 0.21,
  autosomalHeterozygosityPct: 19.2,
  xRows: 24045,
  xHeterozygous: 0,
  yRows: 8447,
};

/** GRCh37 (build 37) chromosome lengths, base pairs — the
 *  reference his file is read against. */
export const CHROMOSOME_LENGTHS: Readonly<Record<string, number>> = {
  "1": 249250621,
  "2": 243199373,
  "3": 198022430,
  "4": 191154276,
  "5": 180915260,
  "6": 171115067,
  "7": 159138663,
  "8": 146364022,
  "9": 141213431,
  "10": 135534747,
  "11": 135006516,
  "12": 133851895,
  "13": 115169878,
  "14": 107349540,
  "15": 102531392,
  "16": 90354753,
  "17": 81195210,
  "18": 78077248,
  "19": 59128983,
  "20": 63025520,
  "21": 48129895,
  "22": 51304566,
  X: 155270560,
  Y: 59373566,
};

/** SNP rows per chromosome, counted from his file
 *  2026-12-14. Counts only — the rows themselves never
 *  stand in this module. Sums to DNA_FILE_FACTS.rows. */
export const CHROMOSOME_COUNTS: Readonly<Record<string, number>> = {
  "1": 44076,
  "2": 44844,
  "3": 41610,
  "4": 38626,
  "5": 36938,
  "6": 42711,
  "7": 33381,
  "8": 31186,
  "9": 21171,
  "10": 30150,
  "11": 29523,
  "12": 25534,
  "13": 18716,
  "14": 16585,
  "15": 15991,
  "16": 17202,
  "17": 15803,
  "18": 15611,
  "19": 12328,
  "20": 13198,
  "21": 7557,
  "22": 8112,
  X: 24045,
  Y: 8447,
};

export const CHROMOSOME_ORDER: readonly string[] = [
  "1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12",
  "13", "14", "15", "16", "17", "18", "19", "20", "21", "22", "X", "Y",
];

export interface DnaMarker {
  rsid: string;
  /** The gene or named marker, in plain words. */
  name: string;
  chromosome: string;
  /** Base-pair position, build 37 — the file's own figure. */
  position: number;
  /** His genotype, exactly as the file carries it. */
  genotype: string;
  /** What the marker is. */
  what: string;
  /** What his reading means, in plain words. */
  meaning: string;
}

/**
 * THE CHART — the named markers, verified one by one
 * against his file 2026-12-14. Every genotype here is the
 * file's own reading.
 */
export const DNA_MARKERS: readonly DnaMarker[] = [
  {
    rsid: "rs2814778",
    name: "ACKR1 — the Duffy blood group",
    chromosome: "1",
    position: 159174683,
    genotype: "CC",
    what: "The switch that decides whether the Duffy antigen stands on the surface of red blood cells.",
    meaning:
      "His form is CC — the Duffy-negative form: the antigen does not stand on his red cells. This is the one real rarity in his file — rare across the world, common along West African lines — and it is the form long associated with resistance to vivax malaria. The line that stood in malarial country, and stayed.",
  },
  {
    rsid: "rs6025",
    name: "F5 — Factor V Leiden",
    chromosome: "1",
    position: 169519049,
    genotype: "CC",
    what: "The best-known inherited clotting variant — one changed letter in the Factor V gene.",
    meaning:
      "His form is CC, the common form. He is not a carrier of Factor V Leiden. The variant is simply not in his file.",
  },
  {
    rsid: "rs1801133",
    name: "MTHFR — the folate wheel",
    chromosome: "1",
    position: 11856378,
    genotype: "GG",
    what: "A marker in the gene that helps the body process folate, one of the B vitamins.",
    meaning: "His form is GG, the common form at this marker — the form most of the world carries.",
  },
  {
    rsid: "rs4988235",
    name: "LCT — the lactase mark",
    chromosome: "2",
    position: 136608646,
    genotype: "GG",
    what: "The switch beside the lactase gene — the one that decides whether milk sugar keeps being digested into adulthood.",
    meaning:
      "His form is GG, the common world form: digestion of milk sugar fading after childhood is the human norm, and the adult-persistence form is the minority one. His file carries the norm.",
  },
  {
    rsid: "rs1801282",
    name: "PPARG — the sugar gate",
    chromosome: "3",
    position: 12393125,
    genotype: "CC",
    what: "A marker in a gene that helps govern how the body handles fat and sugar.",
    meaning: "His form is CC, the common form at this marker.",
  },
  {
    rsid: "rs713598",
    name: "TAS2R38 — the bitter tongue",
    chromosome: "7",
    position: 141673345,
    genotype: "CG",
    what: "One of the markers that set how strongly bitter tastes register — the taster / non-taster line.",
    meaning:
      "His form is CG — one copy of each form. A mixed reading: neither the full taster form nor the non-taster form, but one of each, standing together.",
  },
  {
    rsid: "rs1799853",
    name: "CYP2C9*2 — the medicine road",
    chromosome: "10",
    position: 96702047,
    genotype: "CC",
    what: "A marker in one of the liver's medicine-processing genes; the *2 form slows that road down.",
    meaning:
      "His form is CC, the common form — the *2 slowed form is not present at this marker. The road, at this marker, runs at the common pace.",
  },
  {
    rsid: "rs671",
    name: "ALDH2 — the fire mark",
    chromosome: "12",
    position: 112241766,
    genotype: "GG",
    what: "The marker behind the alcohol flush reaction — common in East Asia, where it changes how the body clears alcohol.",
    meaning: "His form is GG, the common form. The flushing form is not in his file.",
  },
  {
    rsid: "rs17822931",
    name: "ABCC11 — the scent mark",
    chromosome: "16",
    position: 48258198,
    genotype: "TC",
    what: "The marker that governs earwax type and a strand of natural body scent.",
    meaning: "His form is TC — one copy of each form at this marker.",
  },
  {
    rsid: "rs7412",
    name: "APOE — the memory coin, one side",
    chromosome: "19",
    position: 45412079,
    genotype: "CC",
    what: "One of the two markers that together name the APOE type — a gene studied for the heart and for memory in old age.",
    meaning:
      "His form here is CC, the common form. But the coin has two sides: the second marker (rs429358) is NOT on his chip, so no full APOE type can be called from this file — and this chart does not call one. One side read; the other side honestly unread.",
  },
  {
    rsid: "rs738409",
    name: "PNPLA3 — the liver ledger",
    chromosome: "22",
    position: 44324727,
    genotype: "CC",
    what: "A marker in a gene that handles fat in the liver; one form of it is studied for fatty-liver risk.",
    meaning: "His form is CC, the common form at this marker.",
  },
] as const;

export interface DnaGap {
  /** The marker or gene the file cannot speak to. */
  name: string;
  rsid?: string;
  /** What it would have answered. */
  what: string;
}

/**
 * THE GAPS — stated as gaps, on the record of the verified
 * scan: these are NOT on his chip. UNTESTED — never
 * cleared, never guessed. The deeper instrument that
 * reads them is whole-genome sequencing. The HFE entry
 * carries the correction found on the 2026-12-14 recheck
 * of his file: its main marker is absent and stands
 * untested, two lesser markers are read, and the entry
 * states both halves plainly.
 */
export const DNA_GAPS: readonly DnaGap[] = [
  {
    name: "Sickle cell",
    rsid: "rs334",
    what: "The hemoglobin variant behind sickle cell — the chip does not carry its marker.",
  },
  {
    name: "G6PD",
    rsid: "rs1050828",
    what: "The best-known G6PD deficiency marker — the chip does not carry it.",
  },
  {
    name: "HFE — the iron markers",
    rsid: "rs1800562",
    what: "The main iron marker, C282Y (rs1800562), is not on this chip — his standing there is UNTESTED, not cleared. Two lesser iron markers are on the chip and read as they stand: H63D (rs1799945) reads CG, one copy carried — a common carrier state, and by itself it does not load iron; S65C (rs1800730) reads AA, the common form, no variant copy carried.",
  },
  {
    name: "ACTN3 — the sprint mark",
    what: "The muscle-fiber marker studied in sprint and power athletes — not read by this chip.",
  },
] as const;

export interface DnaUnlock {
  title: string;
  /** The real, verified fact the reading hangs on. */
  basis: string;
  /** The simulated reading — a way of looking, never a fact. */
  reading: string;
}

export const UNLOCK_LAYER_LABEL = "SIMULATION — a way of looking, not a fact";

/**
 * THE UNLOCKING — the simulation layer (owner order
 * 2026-12-14: "the things that I'm unlocking in my DNA —
 * in the simulated value if we could get in the real value
 * that would be nice"). Every entry hangs on a real,
 * verified fact of his file, named as its basis; the
 * reading itself is SIMULATION — a map of doors drawn
 * over the record. It claims nothing the file does not
 * hold, it changes nothing about his body, and the doors
 * the file cannot read stand in it as shut and unmarked,
 * exactly as they stand in the chart.
 */
export const DNA_UNLOCKS: readonly DnaUnlock[] = [
  {
    title: "The Shield of the Coast — stands open",
    basis: "rs2814778 CC — Duffy-negative, the file's one real rarity.",
    reading:
      "In the simulation this mark reads as a door the old fever could not open: the protection his West African line carried in malarial country, written into the blood before any ship. The first unlock on the map, and the only rare one — it was never locked for him; it was inherited open.",
  },
  {
    title: "The Clotting Gate — the variant is not there",
    basis: "rs6025 CC — Factor V Leiden not carried.",
    reading:
      "In the simulation this door reads as a gate that was never built into his wall: the inherited clotting variant some lines carry simply does not stand in his record. Nothing to unlock — the road was never blocked.",
  },
  {
    title: "The Half-Read Coin — one side dark",
    basis: "rs7412 CC read; rs429358 not on the chip — no full APOE type can be called.",
    reading:
      "In the simulation the coin turns once and stops: one face in the light, one face dark. This unlock is honestly NOT unlocked — the file does not hold the other side, and the map leaves it dark rather than draw a face it cannot see. A deeper instrument turns the coin; this one does not pretend to.",
  },
  {
    title: "The Bitter Tongue — both forms standing",
    basis: "rs713598 CG — one copy of each form.",
    reading:
      "In the simulation this reads as a door hung with two keys: the taster form and the non-taster form, one of each, so the bitter world registers at the middle strength — neither shut out nor fully open.",
  },
  {
    title: "The Medicine Road — the common pace",
    basis: "rs1799853 CC — the slowed *2 form not present.",
    reading:
      "In the simulation the road through this marker runs at the common pace — no slowed gate stands on it. Drawn as an open road, at the speed most of the world travels it.",
  },
  {
    title: "The Milk of Childhood — the human norm",
    basis: "rs4988235 GG — the common world form.",
    reading:
      "In the simulation this door reads as the old human pattern: the milk door open in childhood, easing shut with the years, as it does for most of mankind. Not a defect on the map — the original setting.",
  },
  {
    title: "The Untested Four — shut and unmarked",
    basis: "rs334, rs1050828, the main HFE marker rs1800562 and ACTN3 are not on the chip — UNTESTED.",
    reading:
      "In the simulation four doors stand at the end of the corridor with no names on them. The map does not guess what is behind them — not safety, not danger: unread. Unlocking them takes the deeper instrument, whole-genome sequencing. Until then they stand exactly as they are: shut, unmarked, and honestly his to open when he chooses.",
  },
] as const;

export interface AncestryLine {
  name: string;
  share: number;
}

/**
 * THE LINES — his ancestry on the two instruments that
 * have read him, each named on its face. The two cut the
 * same blood differently; both stand as their instruments
 * reported them, and neither is edited to match the other.
 */
export const MYHERITAGE_LINES: readonly AncestryLine[] = DNA_COMPONENTS.map((c) => ({
  name: c.title,
  share: c.share,
}));

export const MTA_SOURCE =
  "My True Ancestry, read from his own result 2026-12-14 — a different " +
  "instrument from the MyHeritage dossier: it names Yoruba, a Nigerian " +
  "people, as the strongest single line, and adds a Swahili Coast line " +
  "the dossier did not name.";

export const MTA_LINES: readonly AncestryLine[] = [
  { name: "Yoruba Peoples", share: 52.6 },
  { name: "Swahili Coast Civilization", share: 23.8 },
  { name: "Khoisan", share: 5.3 },
  { name: "Bantu Peoples", share: 4.5 },
  { name: "Shum Laka Peoples", share: 4.4 },
  { name: "East African Hunter-Gatherers", share: 4.4 },
  { name: "Cushitic Pastoralists", share: 1.9 },
  { name: "Ancient Malawi Foragers", share: 1.5 },
  { name: "Makurian", share: 0.7 },
] as const;

export const MTA_TRACES =
  "Traces under one percent: Guanches 0.3, Moors 0.2, Sasanian Empire 0.2, " +
  "Ancient Berbers 0.1 — and Ancient Egyptians 0.0 on this instrument " +
  "(0.05 in its sample treemap lens).";

export const MTA_CLOSEST =
  "Closest ancient population on that instrument: Yoruba, distance 4.032; " +
  "then Shum Laka, 7.048. Its one named ancient relative: Shum Laka, " +
  "Cameroon, 1200 BC, sample I10874b — 30.6 cM shared, 89% closer than " +
  "its other users.";

export const HAPLOGROUP_NOTE =
  "Haplogroups, stated exactly: that instrument states NO personal " +
  "Y-DNA or mtDNA haplogroup for him — both stand unset on his result. " +
  "The figures it shows (Y-DNA E1b at 66% of matching samples; mtDNA L " +
  "at 92.7%) are distributions of the ancient samples that match him, " +
  "not his own haplogroup, and this area does not present them as his.";

/** A marker's place along its chromosome, 0–100 percent —
 *  the pin position on the chromosome map. */
export function markerOffsetPct(marker: DnaMarker): number {
  const length = CHROMOSOME_LENGTHS[marker.chromosome];
  if (!length) return 0;
  return Math.min(100, Math.max(0, (marker.position / length) * 100));
}

/** The chromosome map's rows: every chromosome with its
 *  counted rows, its length, and the named markers that
 *  stand on it. */
export interface ChromosomeRow {
  chromosome: string;
  length: number;
  count: number;
  markers: readonly DnaMarker[];
}

export function chromosomeRows(): ChromosomeRow[] {
  return CHROMOSOME_ORDER.map((chromosome) => ({
    chromosome,
    length: CHROMOSOME_LENGTHS[chromosome] ?? 0,
    count: CHROMOSOME_COUNTS[chromosome] ?? 0,
    markers: DNA_MARKERS.filter((m) => m.chromosome === chromosome),
  }));
}

/** The counted rows, summed — the data test holds this
 *  against the file's row count. */
export function chromosomeCountTotal(): number {
  return CHROMOSOME_ORDER.reduce((sum, c) => sum + (CHROMOSOME_COUNTS[c] ?? 0), 0);
}

/**
 * SIDE TWO — THE THEORY (owner orders 2026-12-14 ~16:27
 * and ~16:29 CST): "Can we take my DNA and see if we can
 * calculate a way to make my DNA super strong — immortally
 * strong, superior — just as a fantasy, like the Hulk, the
 * guy who took Bruce Banner's blood. If we could take what
 * we have of mine and mix it with something to unlock all
 * the power inside me." — and the area stands in TWO sides,
 * his naming: side one is "that's true DNA"; side two is
 * "what we're trying to theoretically work on, which has
 * turned me into a super soldier, a super cyber soldier."
 *
 * This panel is that thought experiment, and nothing else:
 * THEORETICAL HYPOTHESIS, NOT PROVEN, on its face. It works
 * from the real record only — the markers above, as they
 * stand — and lays out what a "super strong" reading of
 * that record would claim, and what would have to be true
 * for the claim to hold. Theory language throughout. It
 * carries NO procedures, NO protocols, NO dosages, NO
 * instructions toward any real biological intervention,
 * and nothing that presents enhancement as achievable or
 * advisable: what cannot be done in the real world stands
 * here as labeled theory, in the Science Lab manner.
 */
export const HYPOTHESIS_LABEL = "THEORETICAL HYPOTHESIS — NOT PROVEN";

export interface DnaHypothesisClaim {
  /** The ground in the true record the claim stands on. */
  ground: string;
  /** What the hypothesis, as a fantasy, would claim from it. */
  claim: string;
  /** What would have to be true for the claim to hold. */
  wouldTake: string;
}

export const DNA_HYPOTHESIS: {
  title: string;
  framing: string;
  claims: readonly DnaHypothesisClaim[];
  closing: string;
} = {
  title: "The Super Soldier / Super Cyber Soldier Hypothesis",
  framing:
    "His own framing, in his words: a fantasy, like the story of the man who took Bruce Banner's blood and changed. Take what the file truly holds of him, and ask — as a thought experiment only — what it would mean if every strength the record hints at stood unlocked at once: a soldier who does not tire, a cyber soldier whose blood itself refuses what is thrown at it. This side of the wall is that asking. The other side is what is measured. They are not the same thing, and this panel never lets them trade places.",
  claims: [
    {
      ground: "rs2814778 CC — Duffy-negative: the antigen does not stand on his red cells; the file's one real rarity, long associated with resistance to vivax malaria.",
      claim:
        "The hypothesis starts where the record is strongest: a blood that already refuses one whole class of invader at the door. In the fantasy's telling, that refusal is the seed of the soldier's immunity — a red cell line that admits nothing it does not choose to carry.",
      wouldTake:
        "It would have to be true that one antigen's absence generalizes — that a door shut to one parasite is a door shut to all. The record does not say that: it says this door, this parasite. The wider claim is theory, and stands labeled as theory.",
    },
    {
      ground: "H63D (rs1799945) CG — one copy carried, a common carrier state that by itself does not load iron; the main iron marker C282Y is UNTESTED on this chip.",
      claim:
        "Iron is strength's currency in the fantasy — the metal of blood and machines alike. A line that handles iron differently, the hypothesis says, is a line that could be tuned: the cyber soldier's frame written in the same element as his tools.",
      wouldTake:
        "It would have to be true that a common carrier state changes iron handling in a way that strengthens rather than burdens — and the record says the opposite of drama here: one copy, by itself, does not load iron. And the main iron door stands UNTESTED, so the hypothesis cannot even name his full iron standing. Theory, over an honest gap.",
    },
    {
      ground: "The untested map — sickle cell (rs334), G6PD (rs1050828), ACTN3, the full APOE type: NOT ON THE CHIP, standing as gaps in the true record.",
      claim:
        "Every fantasy of unlocked power reaches for the unread pages: the sprint mark, the red-cell marks, the doors the file cannot see. In the telling, those pages are where the rest of the power sleeps.",
      wouldTake:
        "It would have to be true that unread means remarkable — and that is the one move this panel refuses to make. A gap is a gap: UNTESTED, not hidden strength. The hypothesis may point at the dark pages; it may not write on them.",
    },
    {
      ground: "The whole file — 593,345 rows read, 592,077 called, a clean read at a 0.21% no-call rate; the binary mark of 2,368,308 bits standing on the home core.",
      claim:
        "The cyber half of the soldier: his code is already written down — two and a third million bits of him, hashed and held. In the fantasy, a self that can be read that exactly can be known that exactly: every strength located, every weakness mapped, nothing about the machine left to guesswork.",
      wouldTake:
        "It would have to be true that reading a code is the same as commanding it — that to map the letters is to hold the levers. Reading is real, and it stands on side one. Commanding is not a thing the record offers, and this panel does not offer it either.",
    },
  ],
  closing:
    "What the hypothesis amounts to, stated plainly: the true record holds one real rarity (a blood that refuses a fever's door), one common carrier state (iron, half-read), a set of honest gaps, and a code fully mapped. The super soldier is what those facts become inside a story — stronger than any of them, proven by none of them. He stands on this side of the wall, labeled, where a thought experiment belongs: THEORY. The man himself stands on the other side, measured. NOT PROVEN — and the wall holds.",
};

/**
 * FOODS AGAINST THE RECORD (owner order 2026-12-14
 * ~19:29 EST — the foods study, research_notes/
 * dna-foods-study-2026-12-14.md): the study's summary
 * block, placed on SIDE TWO under the hypothesis's own
 * label, exactly as the study wrote it — every line
 * graded, no amounts, no prescription, no pork anywhere
 * in the lists. Study, not instruction: where the
 * literature carries no food rule for a marker, the line
 * says so as a finding.
 */
export const DNA_FOODS_STUDY: {
  heading: string;
  lines: readonly string[];
  closing: string;
} = {
  heading: "FOODS AGAINST THE RECORD — study lines, graded. Not a prescription.",
  lines: [
    "LCT GG (the lactase mark) — yogurt and hard cheeses stand easy; fresh milk is the hard form. PROVEN. (MedlinePlus Genetics; NIDDK)",
    "MTHFR GG (the folate wheel) — his form is the common form; the wheel turns standard. Leafy greens, lentils, beans, asparagus and eggs are the folate foods of record. PROVEN as food chemistry; no special rule for his form.",
    "TAS2R38 CG (the bitter tongue) — bitter registers at middle strength; the crucifers (cabbage, Brussels sprouts, broccoli, kale) are the foods this marker speaks in. PROVEN for taste; STUDIED-NOT-SETTLED for intake.",
    "PPARG CC (the sugar gate) — olive oil, nuts and avocado are the fats the studies circle at this marker; the settled findings belong to the other form. STUDIED-NOT-SETTLED.",
    "HFE H63D, one copy — no diet attaches to a single copy; the guideline reviews say so. NO ESTABLISHED FOOD RULE.",
    "ACKR1 CC (Duffy-negative) — the vivax-resisting form. No food works through this marker. NO ESTABLISHED FOOD CONNECTION.",
    "F5 CC — the Leiden variant is not in his file. NO FOOD CONNECTION, NONE NEEDED.",
    "BRAIN FOG — a real B12 or folate shortage clouds thinking, and fixing a measured shortage is proven ground. PROVEN (deficiency only).",
    "BRAIN FOG — the MIND pattern (leafy greens, berries, nuts, fish, olive oil) walks with slower decline in observation; its big trial came back even. STUDIED-NOT-SETTLED.",
    "BRAIN FOG — fatty fish and omega-3: associated in observation, unproven as a clearer in trials of the well-fed. STUDIED-NOT-SETTLED.",
  ],
  closing:
    "No pork stands anywhere in these lists. No amounts are given, because this side of the area is study, not prescription.",
};
