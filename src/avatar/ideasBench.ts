/**
 * THE IDEAS BENCH — the owner's office section where his own
 * ideas toward the NASA OSDR record are kept and JUDGED THE
 * WAY NASA JUDGES (owner order, voice call 2026-12-15).
 *
 * The bench holds three things side by side for every idea:
 * his idea in his own framing, what NASA's data says (the
 * pulled OSDR record), and what the published record holds —
 * and names the gap neither side holds, where a solution can
 * be formed.
 *
 * HONEST-STATE LAW: every grade below is taken from the
 * graded source file named on the idea — never invented at
 * the bench. Grades are the files' own labels: PROVEN /
 * THEORY — NOT PROVEN / NOT SETTLED / NOT RECORDED. The
 * comparisons are read from the studies' own records and
 * the graded files; computations from the pulled record are
 * NOT RUN yet, and the bench says so on its face.
 *
 * The same bench stands in plain form beside the NASA work
 * at ~/workspace/nasa-ideas-bench.md, so any pass can read
 * it without opening this window.
 */

export interface BenchCriterion {
  /** The criterion's name, as the challenge names it. */
  name: string;
  /** Its official weight, in percent. */
  weight: number;
  /** The file's own grade label for this idea on this criterion. */
  grade: string;
  /** Why the grade stands — from the source file. */
  basis: string;
}

export interface BenchIdea {
  id: string;
  title: string;
  /** The idea in the owner's own framing, short. */
  framing: string;
  /** The graded file this card is read from. */
  sourceFile: string;
  track: string;
  /** The idea's overall grade, as its file hands it down. */
  overall: string;
  criteria: BenchCriterion[];
  /** What the pulled OSDR record says. */
  againstNasaData: string;
  /** What exists in the published record. */
  againstPublished: string;
  /** What neither side holds — where a solution can be formed. */
  theGap: string;
  /** Standing limits filed with the idea, where its file carries them. */
  limits?: string[];
}

/** The challenge's five judging criteria at their official weights. */
export const NASA_JUDGING_CRITERIA: { name: string; weight: number }[] = [
  { name: "Novelty", weight: 30 },
  { name: "Mission relevance", weight: 20 },
  { name: "Rigor", weight: 20 },
  { name: "Feasibility", weight: 20 },
  { name: "Reproducibility and openness", weight: 10 },
];

export const IDEAS_BENCH: BenchIdea[] = [
  {
    id: "night-growth",
    title: "Night Growth — Does a Crop Need to Sleep?",
    framing:
      "Grow the potato at night under replicated moonlight — feed it the same energy as day, trick the plant's eyes with light it accepts as true light, hold temperature consolidated around the clock. Does it grow faster and bigger? Does a potato need to sleep before it grows? Read the transcriptome as binary: which genes switch on — the ones — and which stay off — the zeros — and at what wavelength the switch flips.",
    sourceFile: "nasa-potato-night-study-2026-12-15.md",
    track: "Space Crops",
    overall: "THEORY — NOT PROVEN",
    criteria: [
      {
        name: "Novelty",
        weight: 30,
        grade: "PROVEN",
        basis:
          "No study in the repository has ever asked the night question: OSD-750 grew by day under natural sunlight, and OSD-767 varied spectrum as a day regime only. The night is a blank in the record.",
      },
      {
        name: "Mission relevance",
        weight: 20,
        grade: "PROVEN",
        basis:
          "Stands directly on the track's own datasets — OSD-750, OSD-767, OSD-766. On a long mission energy is the scarcest resource there is; a night growth lever costs almost no energy.",
      },
      {
        name: "Rigor",
        weight: 20,
        grade: "THEORY — NOT PROVEN",
        basis:
          "The design is fully specified — OSD-750's treatments held constant, four night regimes, sampling at dusk, mid-night, dawn, and midday — but it has never been run.",
      },
      {
        name: "Feasibility",
        weight: 20,
        grade: "PROVEN",
        basis:
          "A ground study in OSD-750's own frame, run in one greenhouse season, with the same instruments OSD-750 used, so the numbers read directly against the old.",
      },
      {
        name: "Reproducibility and openness",
        weight: 10,
        grade: "PROVEN",
        basis:
          "Treatments, sampling hours, and measures are specified so another team can repeat it; the baseline data is public in the repository.",
      },
    ],
    againstNasaData:
      "OSD-750 grew Modoc potatoes in Lunar Mare Simulant LMS-1E with vermicompost at 0, 15, and 30 percent, 22 degrees by day and 18 by night, under natural sunlight, with readings at harvest. OSD-767 changed tomato light spectra on the station; OSD-766 read that crop's microbes. All three stand in the pulled record with their metadata and processed outputs. None of them measures the night.",
    againstPublished:
      "The OSD-750 paper (Loeffler et al. 2026), Arabidopsis in real Apollo regolith (Paul, Elardo and Ferl 2022), and the EDEN ISS record (OSD-895) each hold published ground. The night variable appears in none of them.",
    theGap:
      "The switch map — which growth genes flip from zero to one, at which wavelength, intensity, and hour of the night — exists in neither NASA's data nor the literature. That map is the deliverable.",
  },
  {
    id: "the-correction",
    title: "The Correction the Corpus Is Missing — and the Pooled Signature",
    framing:
      "Before trusting what the record says space did to the body, ask what the handling of the samples did to the record. Correct the whole Rodent Research corpus for the preservation artifact, publish which biomarkers survive, then derive one pooled signature across the missions and test it against a dataset it was never derived from.",
    sourceFile: "nasa-published-ground-2026-12-15.md — Candidates 2 and 1",
    track: "Precision Health",
    overall: "THEORY — NOT PROVEN",
    criteria: [
      {
        name: "Novelty",
        weight: 30,
        grade: "PROVEN",
        basis:
          "No corpus-wide preservation correction or corrected biomarker list was found in the search, and no pooled Rodent Research signature independently validated against OSD-343 was found. The source file calls this the strongest processed-data opening of the five candidates.",
      },
      {
        name: "Mission relevance",
        weight: 20,
        grade: "PROVEN",
        basis:
          "The correction decides which flight biomarkers the whole field can trust; the signature test is the track's core question — what spaceflight does to the body, read across missions.",
      },
      {
        name: "Rigor",
        weight: 20,
        grade: "PROVEN / THEORY — NOT PROVEN",
        basis:
          "The confound is PROVEN: preservation was the primary driver of variance in RR-1 liver, ahead of flight against ground (Lai Polo et al. 2020). The correction itself is THEORY — NOT PROVEN; where preservation is perfectly confounded with mission, the honest output is a bounded sensitivity analysis, not a false exact correction.",
      },
      {
        name: "Feasibility",
        weight: 20,
        grade: "PROVEN",
        basis:
          "Reachable with processed data alone: processed counts and differential-expression tables stand on disk for OSD-235 and OSD-245, and OSD-343's processed metabolite outputs are the test road — its raw vendor files are not.",
      },
      {
        name: "Reproducibility and openness",
        weight: 10,
        grade: "PROVEN",
        basis:
          "All inputs are public processed outputs; OSD-235's metadata carries the euthanasia and preservation fields the correction is built from, where recorded.",
      },
    ],
    againstNasaData:
      "OSD-235 is the ground-truth design: euthanasia method crossed with carcass preservation and tissue preservation, in liver RNA-seq. The Rodent Research corpus — OSD-245 among it — carries the flight-against-ground contrasts the artifact bends. OSD-343 holds RR-9 muscle metabolomics, the independent test set.",
    againstPublished:
      "da Silveira et al. 2020 took the broad claim — mitochondrial stress as the central hub. Lai Polo et al. 2020 proved the preservation confound. Neither published a corrected corpus, a surviving-biomarker list, or a pooled signature validated on OSD-343.",
    theGap:
      "Which spaceflight biomarkers survive correction, and whether one signature holds in a metabolome it never touched. Neither side holds that list. It is the deliverable.",
  },
  {
    id: "invisible-crew",
    title: "The Invisible Crew — Smash the Microbes, Before and After",
    framing:
      "Take the microbes from before the spaceship leaves, smash them with collider-class energy, capture the analytics. Collect the same microbes in space, smash those identically, and lay the two side by side — read what space changed inside them. Not what they are called, not where they were found, but what they are made of.",
    sourceFile: "nasa-microbe-collider-study-2026-12-15.md",
    track: "Either track — crew and crop safety",
    overall: "THEORY — NOT PROVEN",
    criteria: [
      {
        name: "Novelty",
        weight: 30,
        grade: "PROVEN",
        basis:
          "A matched before-flight and in-flight pair of the same strains through identical molecular fragmentation has never been run — none found in the published-ground search. The catalogs record presence; this reads composition.",
      },
      {
        name: "Mission relevance",
        weight: 20,
        grade: "PROVEN",
        basis:
          "Whether the station's microbes are actually dangerous — to crew, to crops, to hardware — is NOT PROVEN anywhere in the record, because the data measure DNA presence, not activity or composition under stress.",
      },
      {
        name: "Rigor",
        weight: 20,
        grade: "PROVEN",
        basis:
          "The verdict rules are stated in advance: a space effect counts only if it replicates, beats the ground-drift spread under corrected significance, is absent from the preservation control arm, and names the specific shifted fragments.",
      },
      {
        name: "Feasibility",
        weight: 20,
        grade: "PROVEN",
        basis:
          "No new instrument has to be invented, flown, or built: fragmentation and sequencing on standing bench instruments. The flight phase asks one incubator locker and crew sampling time — the same class as the experiments that built OSD-311 and OSD-729.",
      },
      {
        name: "Reproducibility and openness",
        weight: 10,
        grade: "PROVEN",
        basis:
          "One ancestor tube per strain, banked in triplicate; fixed stepped collision energies — 20, 30, 40 eV — and settings written into the record; flight and ground samples processed blind and interleaved.",
      },
    ],
    againstNasaData:
      "OSD-263 (cleanroom isolates), OSD-989 (spacecraft bioburden), OSD-311 (the station's Microbial Observatory), and OSD-729 (water-processor biofilm) all stand in the pulled record. They are catalogs: presence, and DNA names.",
    againstPublished:
      "Catalogs and gene-presence surveys dominate the published record. Head-to-head assays found station water strains no more virulent than Earth references; actual harm is proven nowhere.",
    theGap:
      "Composition — fragment maps of the same strains before flight and in flight, with ground drift and preservation subtracted — exists in neither NASA's data nor the literature. The file's honest physics stands on its face: a collider smashes particles, not microbes; a proton crossing a cell leaves only about 200 eV behind, which is chemistry scale — and that is why the bench instrument does the job.",
  },
  {
    id: "triggered-shield",
    title: "The Triggered Shield — The Body Asks, the Device Answers",
    framing:
      "A device of the Neuralink kind on the forehead reads the brain's signal. The signal shows the harmful state before the body can hide it — slam a knife in front of a mouse and fear fires. When the signal fires, the device releases the chemical or the nutrients the body needs. Do not feed the protector on a clock; release on the body's own asking. And his extension: the water in the eyes is the body's own — going to space is like swimming backwards into superior cold, and if the body holds its temperature the water will not form — so the release must answer the body's temperature calibration and send the message back to the brain.",
    sourceFile:
      "nasa-triggered-release-study-2026-12-15.md · nasa-theoretical-synopsis-2026-12-15.md",
    track: "Precision Health",
    overall: "THEORY — NOT PROVEN",
    criteria: [
      {
        name: "Novelty",
        weight: 30,
        grade: "PROVEN",
        basis:
          "Signal-triggered drug release is NOT RECORDED anywhere, and in flight it is NOT RECORDED. The trigger is the part nobody has flown — the loop is unbuilt, not failed.",
      },
      {
        name: "Mission relevance",
        weight: 20,
        grade: "PROVEN",
        basis:
          "The fluid shift that damages the eyes builds while the astronaut feels nothing; the flown release implant (Rodent Research-6, OSD-245) already protects muscle at a constant rate. Timing is the open mission question.",
      },
      {
        name: "Rigor",
        weight: 20,
        grade: "PROVEN",
        basis:
          "The four-arm design isolates timing itself: Triggered against Yoked — same dose, same pattern, timing decoupled from its own body — Constant at four times the triggered budget, and Sham-triggered. The difference between Triggered and Yoked is defined as the pure value of timing.",
      },
      {
        name: "Feasibility",
        weight: 20,
        grade: "THEORY — NOT PROVEN",
        basis:
          "The legs stand proven — an implanted brain-sense-and-answer device in patients since 2013, sense-and-release insulin in humans since 2016, the flown release chip at about 136 nanograms a day. The assembled loop has never been built; the human road runs forehead-first and non-invasive, and the implant question waits until a surface signal earns it.",
      },
      {
        name: "Reproducibility and openness",
        weight: 10,
        grade: "PROVEN",
        basis:
          "The arithmetic is printed in the file: the constant road spends about 4.1 micrograms over 30 days; the triggered road is capped at about 1.02 micrograms — a quarter — and the classifier's fire and miss ledger is reported beside the biology.",
      },
    ],
    againstNasaData:
      "OSD-245 (Rodent Research-6) flew formoterol by implanted nanochannel chip at about 136 nanograms a day — but every RR-6 omics dataset in the repository is sham-vehicle animals only, so the mechanism cannot be proven from public data. OSD-1010 is the gut-on-chip study; OSD-1003 is artificial gravity. All stand in the pulled record.",
    againstPublished:
      "Ballerini et al. 2020: device release proven, muscle protection in ground and flight mice — with a heart-mass increase standing as an unresolved safety flag, and bone effects NOT RECORDED. Brain-sense-and-answer and sense-and-release stand proven in patients, outside NASA's data.",
    theGap:
      "Timing itself as the medicine — triggered against yoked has never been run in any body, on Earth or off it. And a released nutrient arresting the eye-fluid process is THEORY — NOT PROVEN anywhere.",
    limits: [
      "Chip weight and density: the living tissue on a gut chip is about 11 milligrams; the device around it runs 10 to 30 grams — the living share is 1 part in 950 to 1 in 2,850. A weight or pressure reading from a chip is a reading of the device, not the organ. OSD-1010's own chip mass is NOT RECORDED in its study record.",
      "Chip stillness: flown chips and cultures are kept in one solid state by design — locked in an incubator, held still. A living body in space moves in more directions than a grounded body and is never in that state. Chip results answer for cells at rest, in a box.",
      "Temperature-calibration extension: THEORY — NOT PROVEN. The proven driver of the eye fluid is the fluid shift in weightlessness, at cabin temperature. His cold mechanism is filed beside the record, not blended into it.",
    ],
  },
  {
    id: "pressure-frame",
    title: "The Pressure Frame — Weight over Pressure over Balance",
    framing:
      "A small body sent at speed takes pressure it is not built for. Weight over pressure over balance: a living organism leaving the living planet leaves the structure it was built inside. Something should be put in the body beforehand so the organism withstands the trajectory and balances before space starts on the bones. We live inside a big water pool; leaving this water means dealing with other pressure — a fish brought up from deep water dies of the change.",
    sourceFile:
      "nasa-osd1003-pressure-bone-poc-2026-12-15.md · nasa-theoretical-synopsis-2026-12-15.md",
    track: "Precision Health",
    overall: "THEORY — NOT PROVEN",
    criteria: [
      {
        name: "Novelty",
        weight: 30,
        grade: "THEORY — NOT PROVEN",
        basis:
          "The frame itself — weight over pressure over balance as one reading of the whole trajectory — is his; no published work states it in this form.",
      },
      {
        name: "Mission relevance",
        weight: 20,
        grade: "PROVEN",
        basis:
          "Load-bearing bone loss is a standing mission harm: astronauts lose about 1.0 to 1.5 percent per month, published. OSD-1003 exists because the harm is real.",
      },
      {
        name: "Rigor",
        weight: 20,
        grade: "PROVEN",
        basis:
          "The calculations are printed in full: mouse femur stress about 0.25 megapascals standing, about 0.86 at 3.5 g; human about 2.08 and 7.28; cortical bone fails at about 170 to 200 — launch stress is a few percent of failure. The cabin stands at sea-level pressure and the on-orbit pressure difference is about zero.",
      },
      {
        name: "Feasibility",
        weight: 20,
        grade: "PROVEN",
        basis:
          "The frame's test needs no new data: it runs on OSD-1003's own protocol and published constants, and its one open road — pre-flight strengthening — already has a flown first step to build on.",
      },
      {
        name: "Reproducibility and openness",
        weight: 10,
        grade: "PROVEN",
        basis: "Every number in the proof-of-concept file can be recomputed from the figures printed in it.",
      },
    ],
    againstNasaData:
      "OSD-1003: artificial gravity against skeletal deterioration — male mice launched at 11 weeks, 30 days, singly housed, groups balanced on 31 days of weight gain. Nothing was injected before flight, and no health report, blood work, or per-animal screening stands in the record; the weight-gain balancing is the only evenness check recorded. The mice came home alive and their bones deteriorated — PROVEN.",
    againstPublished:
      "Astronaut bone loss and the remodeling mechanism stand published: the true driver is unloading over time through living remodeling — 30 days is about 1.7 mouse remodeling cycles against about 0.29 human, which is why the small animal shows it faster. Formoterol on Rodent Research-6 is the field's own first step down his road.",
    theGap:
      "A pre-flight strengthening protocol proven to protect bone across a mission. Neither NASA's data nor the literature holds it — and the file's own verdict stands beside the frame: launch-pressure crush is NOT PROVEN; the numbers run the other way. The damage chapter is the thirty days of no load.",
  },
];

/**
 * THE BENCH STATE — stated on the panel, honest: the
 * comparisons above are read from the studies' own records
 * and the graded files. Computations run against the pulled
 * record are NOT RUN; the first computed comparison is the
 * correction and pooled signature work (Idea 2).
 */
export const IDEAS_BENCH_STATE =
  "Comparisons on this bench are read from the studies' own records and the graded files named on each card. Computations run against the pulled record: NOT RUN — the first computed comparison is the correction and the pooled signature (Idea 2).";
