/**
 * DEEP ORIGINS — WHAT STANDS BEHIND HIS PEOPLE
 * (owner order 2026-12-14 13:03 CST: "set it up in my
 * construct, make everything there").
 *
 * These subjects carry the completed research report at
 * ~/workspace/research_notes/behind-his-people-deep-
 * origins-20261214-1857/report.md into the Study Area on
 * the area's existing data pattern: subjects as data
 * entries, every entry labeled with its standing and its
 * named source, exactly as the report carries them —
 * PROVEN / THEORY — NOT PROVEN / TRADITIONAL KNOWLEDGE.
 * The Eri tradition stands as TRADITIONAL KNOWLEDGE,
 * beside the scholarship, never merged with it. The
 * report's nine-item list of what remains unknown stands
 * in whole as the closing entry of the Eri subject. The
 * report's trip-budget material is perishable pricing and
 * is NOT study material — it stands nowhere in this area.
 *
 * THE UPDATER PATH: to correct or refresh this material,
 * edit the entry data in THIS file — heading, body,
 * standing, source. The window, the counts, and the
 * subject rail read from this data alone.
 *
 * Pure data — unit-testable, no DOM.
 */
import type { StudyEntry, StudySubject } from "./studyArea";

function proven(
  heading: string,
  body: string,
  source: string,
  lesson?: string,
): StudyEntry {
  return lesson !== undefined
    ? { heading, body, standing: "proven", source, lesson }
    : { heading, body, standing: "proven", source };
}

function theory(heading: string, body: string, source: string): StudyEntry {
  return { heading, body, standing: "theory", source };
}

function traditional(
  heading: string,
  body: string,
  source: string,
): StudyEntry {
  return { heading, body, standing: "traditional", source };
}

const DEEP_ORIGINS_GROUND =
  "Deep-origins report: “Behind His People: Deep Origins of the Igbo of " +
  "Southeast Nigeria” (~/workspace/research_notes/behind-his-people-" +
  "deep-origins-20261214-1857/report.md), researched 2026-12-14";

/* ------------------------------------------------------------------ */
/* MOROCCO AND THE FIRST BONES (report §1)                             */
/* ------------------------------------------------------------------ */

export const DEEP_ORIGINS_MOROCCO: StudySubject = {
  id: "deep-origins-morocco",
  title: "Deep Origins — Morocco and the First Bones",
  ground: DEEP_ORIGINS_GROUND + ", §1",
  intro:
    "The oldest bones were found in Morocco — and the record is careful " +
    "about what that does and does not prove. Jebel Irhoud holds the " +
    "oldest securely dated Homo sapiens fossils so far found; no current " +
    "leading model names a single Moroccan, or East African, cradle from " +
    "which all modern humans simply descended in a line.",
  entries: [
    proven(
      "Jebel Irhoud — What Was Found",
      "At Jebel Irhoud, Morocco — a former barite mine about 50 km southeast of Safi, known since the 1960s — renewed excavations from 2004 raised the human fossil count from six to 22 specimens: skulls, teeth, and long bones of at least five individuals. The fossils show a modern-looking face and teeth combined with a large, elongated, archaic-looking braincase.",
      "Hublin et al. and Richter et al., Nature (2017), via the Max Planck Institute release of 7 June 2017 — deep-origins report §1",
    ),
    proven(
      "The Dating — About 300,000 Years",
      "The dating rests on thermoluminescence of heated flints from the same deposits as the fossils, giving about 300,000 years — specifically ~315,000 ± 34,000 years. This pushed the oldest securely dated Homo sapiens fossils back by about 100,000 years.",
      "Richter et al., Nature (2017); National Geographic, 7 June 2017 — deep-origins report §1",
    ),
    proven(
      "What It Does Not Prove — The Authors' Own Limit",
      "Hublin's team explicitly did not claim Morocco as the single birthplace. The 2017 papers present a complex evolutionary history of mankind that likely involved the entire African continent, with early Homo sapiens present at widely separated sites: Jebel Irhoud, Morocco (~300,000 years), Florisbad, South Africa (~260,000 years), and Omo Kibish, Ethiopia (~195,000 years in the 2017 release). Morocco holds the oldest dated fossils so far found — a statement about preservation and discovery as much as about origins.",
      "Hublin et al., Nature (2017), the authors' stated limit, via the Max Planck release — deep-origins report §1",
    ),
    proven(
      "The Pan-African Picture",
      "The currently favoured scholarly framework is pan-African and structured: Homo sapiens evolved within a set of interlinked groups living across Africa, whose connectivity changed through time — not in one population in one region. Fossil morphology is mosaic: modern features appear in different places at different times, and genetic structure in living Africans runs deep.",
      "Scerri et al. (23 authors), “Did Our Species Evolve in Subdivided Populations across Africa, and Why Does It Matter?”, Trends in Ecology & Evolution (2018) — deep-origins report §1",
    ),
    theory(
      "The Weakly Structured Stem — A Competing Model, Not a Settled Replacement",
      "Ragsdale et al. (Nature, 2023) modelled living African genomes and favoured a “weakly structured stem”: two or more weakly differentiated ancestral populations, connected by gene flow for hundreds of thousands of years, with the earliest divergence still detectable in living people at 120,000–135,000 years ago. The authors note this can explain patterns previously attributed to archaic (“ghost”) admixture — which means the archaic-admixture reading is itself contested. Whether the deep picture is told as Scerri's subdivided pan-African meta-population or Ragsdale's weakly structured stem, no current leading model names a single cradle.",
      "Ragsdale et al., “A weakly structured stem for human origins in Africa”, Nature 617:755–763 (2023) — deep-origins report §1 (labeled THEORY / NOT PROVEN there)",
    ),
    proven(
      "Bizmoune Cave — The Oldest Shell Beads",
      "At Bizmoune Cave, near Essaouira in southwest Morocco, excavations in 2014–2018 recovered 33 perforated sea-snail shell beads (Tritia gibbosula) from deposits dated to at least 142,000 years ago — described by the authors as the oldest shell beads yet recovered, and evidence of symbolic and identity behaviour in early Middle Stone Age North Africa.",
      "Sehasseh et al., “Early Middle Stone Age personal ornaments from Bizmoune Cave, Essaouira, Morocco”, Science Advances 7:eabi8620 (2021) — deep-origins report §1",
    ),
    proven(
      "Taforalt — North African Genomes, 15,000 Years Old",
      "At Taforalt (Grotte des Pigeons) in eastern Morocco, genome-wide DNA from Iberomaurusian individuals directly dated to 15,100–13,900 cal BP was modelled in 2018 as about two-thirds related to Levantine Natufian hunter-gatherers and one-third related to sub-Saharan Africans, best approximated by components preserved in present-day West and East Africans. Later re-analyses have adjusted the proportions — the exact mix is contested; the link itself, between Late Pleistocene North Africa and sub-Saharan populations, is what the paper established.",
      "van de Loosdrecht et al., “Pleistocene North African genomes link Near Eastern and sub-Saharan African human populations”, Science 360:548–552 (2018) — deep-origins report §1",
    ),
    proven(
      "Takarkori — The Green Sahara Lineage",
      "At Takarkori in southwest Libya, two roughly 7,000-year-old pastoralist women yielded genomes dominated by a previously unknown, long-isolated North African lineage, closely related to the ancestry first seen at Taforalt and diverging from sub-Saharan lineages around the time modern humans spread out of Africa. The authors infer pastoralism reached them largely by cultural diffusion, not population replacement.",
      "Salem et al., “Ancient DNA from the Green Sahara reveals ancestral North African lineage”, Nature 641 (2025) — deep-origins report §1",
    ),
  ],
};

/* ------------------------------------------------------------------ */
/* THE DEEP WEST AFRICAN RECORD (report §2)                            */
/* ------------------------------------------------------------------ */

export const DEEP_WEST_AFRICAN_RECORD: StudySubject = {
  id: "deep-west-african-record",
  title: "The Deep West African Record",
  ground: DEEP_ORIGINS_GROUND + ", §2",
  intro:
    "Deep, partly separate lineages lived in West and Central Africa for " +
    "tens of thousands of years — known in the flesh from very few bones, " +
    "because tropical conditions destroy bone and DNA. What the record " +
    "holds, in time order, with its limits stated on its face.",
  entries: [
    proven(
      "The Governing Limit — The Archive Rotted",
      "Ancient DNA and bone survive badly in the tropics: heat, humidity, water, and soil acidity degrade DNA and organic bone content. Research to about 2022 had concentrated on eastern and southern Africa, leaving northern, western, and central Africa — and deeper time periods — as key areas for future investigation; at that writing all sub-Saharan ancient genomes were younger than about 9,000 years except for work pushing that ceiling in East Africa. The consequence, stated plainly: the absence of old West African bones and genomes is not evidence that people were absent. It is evidence that the archive rotted.",
      "Sirak, Sawchuk & Prendergast, “Ancient Human DNA and African Population History”, Oxford Research Encyclopedia of Anthropology (2022) — deep-origins report §2",
    ),
    proven(
      "Iwo Eleru — A Burial About 13,000 Years Old",
      "At Iho (Iwo) Eleru, a rock shelter in Ondo State, southwest Nigeria, Thurstan Shaw's team excavated a contracted burial in 1965: calvaria, mandible, and postcranial remains in an undisturbed Later Stone Age context among a very large artefact assemblage. Associated charcoal gave 11,200 ± 200 BP — about 13,000 years calibrated. Direct radiocarbon failed for lack of collagen; uranium-series dating of a long-bone fragment gave about 11.7–16.3 thousand years, supporting a terminal Pleistocene age. It remains among the very few Pleistocene-dated human burials in West Africa.",
      "Harvati, Stringer, Grün et al., “The Later Stone Age Calvaria from Iwo Eleru, Nigeria”, PLoS ONE 6(9):e24024 (2011) — deep-origins report §2",
    ),
    theory(
      "Iwo Eleru's Meaning — Three Explanations, None Proven",
      "Three-dimensional morphometrics found the Iwo Eleru skull intermediate between archaic hominins and modern humans, most similar to late archaic Late Pleistocene Africans. Three explanations circulate in the literature: admixture or hybridisation with an archaic African population; a relict archaic population later replaced; or a population isolated by Saharan aridity and reconnected in the African Humid Period. A further proposal of a separate species name has been cautioned against by other scholars pending more evidence. None of the three is proven, and no DNA has been recovered from Iwo Eleru.",
      "Harvati et al., PLoS ONE (2011); Stojanowski (2014), summarising the three explanations — deep-origins report §2 (interpretation labeled THEORY / NOT PROVEN there)",
    ),
    proven(
      "Gobero — Two Peoples on One Dune",
      "At Gobero, on a paleolake dune in the Ténéré of Niger, about 200 burials stand dated by 78 direct AMS dates: an early occupation about 7700–6200 BCE by tall, robust hunter-fisher-gatherers — the “Kiffian”, with the earliest recorded cemetery in the Sahara — then abandonment during aridity about 6200–5200 BCE, then a different, more gracile people about 5200–2500 BCE with some cattle husbandry. The excavators' reading is population replacement after the arid hiatus. That reading rests on skeletal form, not DNA — Gobero has yielded no published genome, so replacement against change in one population cannot be genetically settled from this site.",
      "Sereno et al., “Lakeside Cemeteries in the Sahara”, PLoS ONE 3(8):e2995 (2008) — deep-origins report §2",
    ),
    proven(
      "Shum Laka — Four Children, Two Ages",
      "Shum Laka, a rockshelter in the Grassfields of western Cameroon occupied from about 30,000 years ago, held 18 human skeletons in two burial phases. Genome-wide DNA was obtained from four children: two buried about 8,000 years ago (7,920–7,690 and 7,970–7,800 cal BP) and two about 3,000 years ago (3,160–2,970 and 3,210–3,000 cal BP). One 8,000-year-old boy carried the deeply divergent Y-chromosome haplogroup A00, found today almost exclusively in the same region.",
      "Lipson et al., “Ancient West African foragers in the context of African population history”, Nature 577:665–670 (2020) — deep-origins report §2",
    ),
    proven(
      "What Shum Laka Changed",
      "Despite living in what linguists regard as the probable Bantu homeland, all four Shum Laka individuals' ancestry is most similar to present-day hunter-gatherers of western Central Africa — Baka, Bakola, Bedzan, Aka — which, in the authors' words, implies that populations in western Cameroon today, as well as speakers of Bantu languages from across the continent, “are not descended substantially from the population represented by these four people.” The paper's Africa-wide model features widespread admixture and three prominent radiations, one giving rise to at least four major lineages deep in modern human history: West and Central Africa held deep, distinct lineages of its own, not a single undifferentiated population waiting to be replaced. The limit stands on the record itself: four children from one rockshelter are not a census of ancient Cameroon, let alone of Igboland, some 200 km away.",
      "Lipson et al., Nature (2020) — deep-origins report §2",
    ),
    proven(
      "No Ancient DNA from Nigeria — Stated Plainly",
      "The only other ancient-genome anchors anywhere near the region are the North African ones (Taforalt, Takarkori) and East and Southern African genomes. As of the sources read for the report, there is no published ancient DNA from Nigeria at all. Any claim that genetics has directly traced Igbo ancestry to a specific ancient population is therefore NOT PROVEN — the inference chain runs through living people's DNA and through neighbours' fossils.",
      "Deep-origins report §2 (stated as a finding of the record searched)",
    ),
  ],
};

/* ------------------------------------------------------------------ */
/* IRON, FARMING, AND IGBO-UKWU (report §3)                            */
/* ------------------------------------------------------------------ */

export const IRON_FARMING_AND_IGBO_UKWU: StudySubject = {
  id: "iron-farming-and-igbo-ukwu",
  title: "Iron, Farming, and Igbo-Ukwu",
  ground: DEEP_ORIGINS_GROUND + ", §3",
  intro:
    "What came into the forest belt: yam and oil-palm agriculture, iron " +
    "working, and river-corridor trade, culminating archaeologically in " +
    "Igbo-Ukwu in the 9th–10th centuries CE — with the contested dates " +
    "labeled contested and the unexcavated links named as unexcavated.",
  entries: [
    theory(
      "Ugwuele-Uturu — Intensive Stone Working, Age Undecided",
      "Ugwuele-Uturu in Abia State is a dolerite-ridge stone-tool site excavated in 1977–1981 under F. N. Anozie, with artefact accumulations up to about 6 m deep, dominated by handaxes, cleavers, and picks. Anozie classified it as Acheulean and very old. The dating is not secured: opinion divides between truly Acheulean and preforms, with Philip Allsworth-Jones proposing a Holocene axe factory used by much later people, and the site's upper layer reported with dates between 2935 BCE and 15 CE. Ugwuele proves intensive stone working in the southeast; it does not prove 250,000-year occupation, and it does not prove its makers were Igbo ancestors in any linguistic sense — language leaves no trace in stone.",
      "Nwankwo & Itanyi, “Ugwuele Prehistoric Site in Nigeria: Controversies and Directions”, Global Journal of Archaeology & Anthropology 11(5) (2021) — deep-origins report §3 (labeled THEORY / NOT PROVEN there)",
    ),
    proven(
      "Yam — Domesticated from a Forest Species",
      "Whole-genome resequencing of 167 wild and cultivated yams shows cultivated white Guinea yam (Dioscorea rotundata) was domesticated from a forest species (D. praehensilis, or hybridisation with savanna D. abyssinica), and that yam agriculture expanded from the Niger River basin — supporting the Niger vicinity as a major cradle of African agriculture, alongside African rice and pearl millet.",
      "Scarcelli et al. (incl. Asiedu), “Yam genomics supports West Africa as a major cradle of crop domestication”, Science Advances 5:eaaw1947 (2019) — deep-origins report §3",
    ),
    proven(
      "Forest Crops by About 2000–1500 BCE — With the Caveat on Its Face",
      "In the standard synthesis, West African yams were “almost certainly domesticated by c. 2000–1500 BCE” — linguistic reconstruction suggests possibly earlier — and oil palm and cowpea by c. 1700 BCE, with oil-palm husbandry inferred from charred remains and rising pollen and forest clearance. The caveat is part of the source, not an addition: direct archaeobotanical evidence is scarce for yam, because tubers rot. The Shum Laka sequence itself documents long forager use of forest resources, including increasing use of Canarium schweinfurthii — bush candle, African elemi — a reminder that the forest belt was inhabited and managed long before farming villages.",
      "Lane, “Early agriculture in sub-Saharan Africa to c. 500 CE”, The Cambridge World History (2015); Lipson et al. (2020), supplementary archaeological summary — deep-origins report §3",
    ),
    proven(
      "Nok Iron — Secure by About 550 BCE",
      "The Nok culture of central Nigeria divides into Early (~1500–900 BCE), Middle (~900–400 BCE), and Late (~400–1 BCE) phases, its famous terracottas appearing from about 900 BCE. Iron-smelting furnaces at Taruga — excavated by Bernard Fagg in the 1960s, 13 furnaces with terracotta fragments — and elsewhere put Nok iron securely by at least about 550 BCE, possibly in the 750–550 BCE range.",
      "Goethe University Frankfurt / Nigerian National Commission Nok project summaries; Fagg's Taruga excavations — deep-origins report §3",
    ),
    theory(
      "Independent Invention of Iron — Argued, Not Settled",
      "Whether sub-Saharan iron was invented independently or introduced from the north remains debated; Nok's dates alone do not settle it. Reviews in the mid-2000s found methodological flaws in the most extreme early claims — association of dated charcoal with smelting residues, and radiocarbon precision across 800–400 BCE — while Eggert (2014) judged the overall evidence suggestive but inconclusive, and Holl (2018) argued independent invention most likely.",
      "Eggert (2014); Holl (2018), as summarised in the deep-origins report §3 (labeled THEORY / NOT PROVEN there)",
    ),
    theory(
      "Lejja's Earliest Dates — Contested Within the Lejja Literature Itself",
      "Lejja, in the Nsukka area of Enugu State in present-day northern Igboland — 33 villages, the Dunoka/Otobo Ugwu site holding 800+ cylindrical slag blocks — has produced radiocarbon dates of 4005 ± 40 BP and 3445 ± 40 BP, which would put smelting around 2000 BCE and 1500 BCE, reported by Pamela Eze-Uzomaka (2009–2013). Eze-Uzomaka et al. (2024) themselves call those oldest dates “controversial and somewhat contested”, note the chronology is sparse and earlier surveys largely unpublished, and observe that younger dates (2050 ± 40 BP, 1715 ± 35 BP) fit the regional pattern better. A separate Nsukka-area date — Opi, about 750 BCE (Holl 2009) — is less extreme and more widely cited. The verdict stands as the report gives it: iron working in the Nsukka area by the mid-1st millennium BCE is a reasonable scholarly claim; smelting at Lejja in 2000 BCE is NOT PROVEN.",
      "Eze-Uzomaka (2009–2013) and Eze-Uzomaka et al. (2024); Holl (2009) — deep-origins report §3 (labeled THEORY / NOT PROVEN there)",
    ),
    proven(
      "Igbo-Ukwu — The Southeast's Bronze Age in One Town",
      "Igbo-Ukwu in Anambra State was found by Isaiah Anozie digging a cistern in 1938 and excavated by Thurstan Shaw in 1959 and 1964 at three sites: Igbo Isaiah, a shrine and store of regalia; Igbo Richard, a dignitary's burial; and Igbo Jonah, a disposal pit. The yield: 700+ copper, bronze, and iron objects, about 75 kg of copper-alloy work, and about 165,000 glass, carnelian, and stone beads, plus pottery, textiles, and ivory. Shaw's radiocarbon dates placed the material in the 9th century CE; the widely accepted range is 9th–11th centuries, and recent re-study extends some deposits to the 10th–13th centuries, with an AMS textile date putting final use of the Igbo Isaiah shrine in the 11th–12th century. Isotope analysis indicates the metal is of local origin — lead consistent with Abakaliki-area sources — long before European contact. A minority once argued for a 15th-century date; that position is not the current consensus.",
      "Shaw, Igbo-Ukwu (1970), via Smarthistory; McIntosh et al., “Igbo-Ukwu at 50”, African Archaeological Review (2022) — deep-origins report §3",
    ),
    theory(
      "A Direct Nok → Igbo-Ukwu Line — Not Proven",
      "No excavated chain of sites, no shared workshop evidence, and no bronze at all from Nok contexts connects the two. What exists is a gap of some 500–800 years after Late Nok, geographic proximity within Nigeria, and proposed stylistic and technological influence — terracotta traditions feeding later lost-wax casting — suggested for Ife and Igbo-Ukwu alike without direct technological links being established. General-audience works sometimes assert a Nok–Igbo-Ukwu–Ife–Benin “continuum”; as a descent claim that is THEORY — NOT PROVEN. The honest statement: Nok proves the region had sophisticated terracotta art and iron a millennium and a half before Igbo-Ukwu; Igbo-Ukwu proves the southeast had sophisticated lost-wax bronze casting by the 9th–10th century; the thread between them, if any, has not been excavated.",
      "Deep-origins report §3 (the link labeled NOT PROVEN there)",
    ),
  ],
};

/* ------------------------------------------------------------------ */
/* THE BANTU QUESTION (report §4)                                      */
/* ------------------------------------------------------------------ */

export const THE_BANTU_QUESTION: StudySubject = {
  id: "the-bantu-question",
  title: "The Bantu Question",
  ground: DEEP_ORIGINS_GROUND + ", §4",
  intro:
    "The Bantu expansion began in the Igbo's own borderland neighbourhood " +
    "and transformed half a continent — and the Igbo were not part of it. " +
    "Igbo is not a Bantu language. What the scholarship holds about the " +
    "homeland, the routes, and how long Igbo speakers have been in their " +
    "present country stands here with its labels.",
  entries: [
    proven(
      "The Homeland — The Nigeria–Cameroon Borderland",
      "Proto-Bantu is reconstructed from 500+ related languages with regular sound correspondences and shared grammar. Three independent lines converge on a western, Nigeria–Cameroon borderland homeland: the greatest Bantu diversity is in the northwest, bordering the other Bantoid groups in Cameroon; Benue-Congo diversity overall centres on Nigeria, with the Benue-Congo ancestral centre placed near the Niger–Benue confluence; and Shum Laka's excavators and geneticists alike describe western Cameroon as the probable homeland of the Bantu language group.",
      "Watters (ed.), East Benue-Congo, Language Science Press (2018); Williamson & Blench, following Armstrong; Lipson et al., Nature (2020) — deep-origins report §4",
    ),
    proven(
      "The Expansion Happened — Its Details Are Modelled",
      "Linguistic, genetic, and archaeological evidence together support a real dispersal of Bantu-speaking farming populations across Central, East, and Southern Africa, with admixture with pre-existing hunter-gatherer populations. The Shum Laka result is precisely a case where an earlier local population was not the main ancestor of later Bantu speakers. The expansion's origin is generally placed about 4,000–5,000 years ago, but those dates are model-dependent — THEORY as numbers, however firm the fact of expansion: treat any single year as a model output, not a date on a calendar. And one simple version fails on the evidence: pottery cannot prove what language its makers spoke, and iron appears late in the early Bantu sequence — secure iron among early speakers only about 400 BCE in some syntheses — so “iron caused the expansion” is NOT PROVEN as the original driver; farming and demographic growth are the more commonly cited engines, with iron following.",
      "Lipson et al., Nature (2020); Grollemund et al. (2015) and Koile et al. (2022), model dates flagged — deep-origins report §4",
    ),
    theory(
      "The Forest Crossing — Two Peer-Reviewed Models Disagree",
      "How the expansion crossed the rainforest is contested between two peer-reviewed phylogeographic models. Grollemund et al. (PNAS, 2015): the expansion beginning about 5,000 BP followed savanna corridors, with rainforest entry delayed some 300 years on average. Koile et al. (PNAS, 2022): a “break-away” phylogeographic model supports crossing the rainforest itself at 4,420 BP (95% interval 4,040–5,000 BP), well before the Sangha River Interval savanna corridor opened about 2,500 BP. Both cannot be wholly right about the route; the field has not closed the question. What is not in serious dispute is the homeland region and the fact of expansion.",
      "Grollemund et al., PNAS (2015); Koile et al., PNAS (2022) — deep-origins report §4 (the route labeled CONTESTED there)",
    ),
    proven(
      "Igbo Is Not a Bantu Language",
      "The classification stands plainly: Niger-Congo → Atlantic-Congo → Volta-Congo → Benue-Congo → Igboid → Igbo (the Ethnologue form). Britannica: “Igboid languages, a language cluster that constitutes a subbranch of the Benue-Congo branch of the Niger-Congo language family.” Bantu is a separate, nested subgroup inside Bantoid, inside (East) Benue-Congo. Igbo and Bantu are thus cousins within Benue-Congo — not parent and child, and not the same branch. The Igbo were not part of the Bantu expansion and are not Bantu: they are its Benue-Congo cousins who stayed in the forest belt while Bantu-speaking relatives moved south and east.",
      "Britannica, “Igboid languages”; Ethnologue, entry for Igbo — deep-origins report §4",
    ),
    proven(
      "The Labels Above Benue-Congo Are Unstable — the Relationship Is Not",
      "Williamson (1989) placed Igboid as a coordinate branch of (New) Benue-Congo; Williamson & Blench (2000) placed it under West Benue-Congo; current schemes often use Volta-Niger — the same grouping as West Benue-Congo, formerly “Eastern Kwa” — and Güldemann (2018) questioned the divisions altogether. So older books calling Igbo “Kwa” and newer ones calling it “Benue-Congo / Volta-Niger” are labelling the same relationship differently. Igbo was never reclassified as Bantu in any of them.",
      "Williamson (1989); Williamson & Blench (2000); Güldemann (2018), via Ohiri-Aniche, “Reconstructing the Igbo Cluster” — deep-origins report §4",
    ),
    theory(
      "How Long Igbo Speakers Have Been in Their Present Country — An Estimate",
      "The homeland and diversity argument implies Benue-Congo speakers were resident in the Nigeria–Cameroon region well before the Bantu expansion began, and the East Benue-Congo synthesis has Igboid ancestors crossing to the east side of the Niger as part of that early dispersal. The only published number in the sources read is Armstrong (1967), using glottochronology, suggesting Igbo separated from sister languages such as Yoruba and Edo between 4,000 and 6,000 years ago. Glottochronology's constant-rate assumption is widely criticised, so 4,000–6,000 years is an ESTIMATE — THEORY — NOT PROVEN. It is consistent with, but does not prove, several millennia of Igbo-speaking presence in the southeast. Archaeology independently shows a complex society in the southeast by the 9th century CE that, in Shaw's and later scholars' judgement, must have taken centuries to develop — but archaeology cannot date a language.",
      "Armstrong (1967), glottochronology, reported in Ohiri-Aniche, “Reconstructing the Igbo Cluster” — deep-origins report §4 (labeled THEORY / ESTIMATE there)",
    ),
  ],
};

/* ------------------------------------------------------------------ */
/* THE ERI TRADITION (report §5) — TRADITIONAL KNOWLEDGE, set beside   */
/* the scholarship, never merged with it. The report's nine-item list  */
/* of what remains unknown closes the subject, in whole.               */
/* ------------------------------------------------------------------ */

export const THE_ERI_TRADITION: StudySubject = {
  id: "the-eri-tradition",
  title: "The Eri Tradition",
  ground: DEEP_ORIGINS_GROUND + ", §5",
  intro:
    "What the tradition itself holds, as recorded by named collectors — " +
    "set beside the scholarly record, not merged with it. Archaeology can " +
    "neither confirm nor refute this account, and this subject does not " +
    "pretend otherwise. What tradition adds — Eri sent from the sky, yam " +
    "rising from a sacrificed child's grave — explains, in its own terms, " +
    "why Nri priests held the authority they held.",
  entries: [
    traditional(
      "Eri Sent from the Sky",
      "Eri was sent by Chukwu, the supreme being, from the sky to earth. He came to the middle of the Anambra River valley, at Eri-aka in Aguleri, at the confluence of the Ezu and Omambala (Anambra) rivers. The earth was watery and marshy; Eri sat on an ant-hill and complained to Chukwu, who sent an Awka blacksmith with his fiery bellows and charcoal to dry the earth — the origin, in the tradition, of the Awka smiths' honoured status and of the ọfọ staff of authority granted to them.",
      "Traditional knowledge, as recorded by Jeffreys (1956), Onwuejeogwu, Metuh, and Umu-Eri oral records — deep-origins report §5",
    ),
    traditional(
      "Eri's Household and Children",
      "While Eri lived, Chukwu fed his household with azu-igwe — “fish from the sky, from the back of the sky” — and in that era people did not sleep. Eri married two wives; the first, Nneamakụ, bore five children: Agulu, founder of Aguleri and the Ezeora dynasty; Menri, founder of Umunri — Nri; Onugu, founder of Igbariam; Ogbodulu, founder of Amanuke; and a daughter, Iguedo, said to have borne the founders of Nteje, Awkuzu, Ogbunike, Umuleri, Nando, and Ogboli in Onitsha.",
      "Traditional knowledge, as recorded by Jeffreys (1956), Onwuejeogwu, Metuh, and Umu-Eri oral records — deep-origins report §5",
    ),
    traditional(
      "The Sacrifice That Gave Yam",
      "After Eri's death the sky-food ceased. His son Nri complained to Chukwu of hunger. Chukwu ordered Nri to sacrifice his first son and daughter and bury them in separate graves. After three Igbo weeks — 12 days — yam grew from the son's grave and cocoyam from the daughter's; when the people ate, they slept for the first time. Nri then buried a male and a female slave, from whose graves grew oil palm and breadfruit — in variant tellings, the other great trees.",
      "Traditional knowledge, as recorded by Jeffreys (1956), Onwuejeogwu, Metuh, and Umu-Eri oral records — deep-origins report §5",
    ),
    traditional(
      "The Nri Charter — What Nri Received in Return",
      "Nri at first refused to share food bought at such a price. In the agreement that followed, recorded by Jeffreys (1956), Nri received in return: the right to cleanse every town of abomination (nso), to tie the ankle cords (Ngulu) at ozo title-taking, and to make the Oguji — the yam medicine — each year to ensure plentiful yams in all towns that submitted to Nri. This is the tradition's own charter for the Eze Nri's ritual authority — exercised, historically, by travelling ndi Nri priests without an army.",
      "Traditional knowledge, the agreement as recorded by Jeffreys (1956) — deep-origins report §5",
    ),
    proven(
      "The Nri Institution — What History Holds",
      "Apart from its charter, the institution itself is history: Nri's priestly network — title-taking, cleansing, dispute settlement, exercised without an army — is a documented institution that genuinely spread shared Igbo religious and social forms across the north and west of Igboland. The institution is history; its sky-descent charter is tradition. Both statements can be held at once, and the record holds them separately.",
      "Deep-origins report §6 synthesis (the institution labeled PROVEN there; the charter narrative TRADITIONAL KNOWLEDGE)",
    ),
    theory(
      "Converting the King List to Dates — The Reconstructions Disagree by Centuries",
      "Attempts to convert the Nri king list into calendar dates disagree by centuries: Onwuejeogwu's reconstruction places Eri in 948 CE and the first Eze Nri, Ìfikuánim, from 1043; Chambers (2005) places Ìfikuánim around 1225 CE; other authors have placed Eri's settlement as late as the 1500s. The 19-name king list recorded in 1911 contains long interregnums that resist conversion. No one of these dates is proven. What archaeology independently shows is a wealthy ritual centre at nearby Igbo-Ukwu in the 9th–13th centuries; whether Igbo-Ukwu “belonged to” Nri is itself unproven, though widely associated in the literature.",
      "Onwuejeogwu (1981); Chambers (2005), via “Kingdom of Nri” — deep-origins report §5 (the dates labeled THEORY / NOT PROVEN there)",
    ),
    traditional(
      "Autochthony — “Sprouted from the Ground”",
      "A second, distinct strand of tradition holds that the Igbo originated in place, in a primary core or “heartland” identified by the historians Afigbo (1981) and Onwuejeogwu as the Nri–Awka (Oka), Orlu (Olu)–Owerri, and Okigwe uplands, from which communities dispersed. Among the Awka themselves, tradition as reported by Onwuejeogwu (1981) says their forefathers “came from nowhere, but sprouted from the ground” — an explicit autochthony claim. Afigbo himself called Igbo origins “a very maze within a maze”. The Eri tradition — a founder who arrives, from the sky — and the autochthony tradition — a people who were always there — coexist in Igboland, attached to different towns and different claims to precedence. The scholarly record does not adjudicate between them; and popular claims beyond both — that Igbo culture predates all other civilisations, for example — appear in the literature surveyed but carry no scholarly support and are NOT PROVEN.",
      "Traditional knowledge and the scholarly hypothesis built on it: Afigbo (1981/1983); Onwuejeogwu (1981) — deep-origins report §5",
    ),
    theory(
      "What Remains Unknown — The Report's Whole List, All Nine Items",
      "The deep-origins report closes with what remains unknown or unproven, and the list stands here in whole, exactly as the report carries it. (1) No ancient DNA from Igboland or anywhere in Nigeria has been published — the genetic ancestry of the Igbo before the last few centuries is inferred, not measured. (2) Iwo Eleru's meaning — admixture, relict population, or isolation — is unresolved, and may stay so without DNA the bone has not yielded. (3) Lejja's earliest dates (~2000 BCE) are contested within the specialist literature itself; the secure regional iron horizon is ~750–550 BCE. (4) No proven link connects Nok to Igbo-Ukwu, or Igbo-Ukwu formally to the Kingdom of Nri. (5) Ugwuele's age — Acheulean antiquity against a Holocene axe factory — is undecided; it is undated by any secure absolute method in the sources read. (6) Igbo linguistic depth (4,000–6,000 years, Armstrong 1967) rests on glottochronology and is an estimate, not a measurement. (7) Nri's founding date ranges across scholarly reconstructions from the 9th to the 16th century; the king list cannot currently be converted to firm years. (8) The Bantu forest route is the subject of two contradictory peer-reviewed models (2015 against 2022). (9) Why Nok ended — about the turn of the era: disease, soil, movement, absorption — is unknown in the sources read.",
      "Deep-origins report §6, “What remains unknown or unproven — explicitly”, items 1–9, carried in whole",
    ),
  ],
};
