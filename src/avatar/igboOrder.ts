/**
 * THE IGBO ORDER — ODINANI (owner order, voice call
 * 2026-12-14): the order of the owner's own strongest line —
 * Nigeria — seated in this construct at his direct word.
 * Chukwu, the highest power of his people, stands at the top
 * BY NAME AND SYMBOL ONLY: in the record he has no temples,
 * no images, and no priesthood of his own, and no face is
 * given to him here. Below him stand the Alusi with their
 * domains, Ikenga, the personal chi, the ndichie — the
 * ancestors — and ofo na ogu, exactly as the record holds
 * them. The languages he is to learn — Igbo first, and the
 * Yoruba path beside it — stand in the same area as his
 * study ground.
 *
 * SOURCE OF TRUTH: the construct's own truth library —
 * ~/workspace/truth-library-peoples/igbo-odinani.md,
 * igbo-language.md, yoruba-language.md, and
 * yoruba-learning-path.md — researched and count-verified
 * 2026-12-14. Every line below is stated from those files;
 * their PROVEN / THEORY standing is kept intact: what the
 * files hold as proven stands as proven, and what they hold
 * as theory stands in IGBO_ORDER_THEORY, labeled theory.
 * Nothing is imported from any other guide.
 *
 * THE PRESENTATION LAW (owner order, voice call 2026-12-14,
 * the same call): this order is the construct's PRESENTED
 * order. The Egyptian order's records, figures, clips, and
 * names stand in the construct's keeping — unseated from
 * presentation, never deleted (his standing never-delete
 * law). Khadija's side is not touched by that order.
 *
 * Plain data, no rendering — unit-testable per the repo's
 * avatar rules. DeitiesWindow.tsx renders it; the deck's
 * roster (OfficeCommandDeck.tsx) presents it.
 */
import {
  AGWU_PORTRAIT_SRC,
  ALA_PORTRAIT_SRC,
  AMADIOHA_PORTRAIT_SRC,
  ANYANWU_PORTRAIT_SRC,
  CHUKWU_SYMBOL_SRC,
  IDEMILI_PORTRAIT_SRC,
  IKENGA_PORTRAIT_SRC,
} from "./medallionPortraits";

/** The standing of a line of this order, as the library holds it. */
export type IgboStanding = "proven" | "theory";

/**
 * One figure or presence of the Igbo order. A portrait is a
 * medallion depiction made for this construct (learning,
 * never an ancient original). Chukwu's entry carries the
 * SYMBOL, never a portrait; the chi and the ndichie are
 * presences — portrait null, with the note that stands where
 * a picture would be, because no faces are invented for them.
 */
export interface IgboFigure {
  id: string;
  name: string;
  /** Their domain, in plain words. */
  domain: string;
  /** What the record holds of them — the library's own substance. */
  line: string;
  /** The lesson the library draws, where it draws one. */
  lesson?: string;
  /** Their medallion depiction, or the symbol (Chukwu), or null (a presence). */
  portrait: string | null;
  /** The note that stands where a portrait would be. */
  portraitNote?: string;
  /** True only for Chukwu: the asset is a symbol, not a portrait. */
  symbolOnly?: boolean;
  standing: IgboStanding;
  source: string;
}

const ODINANI_SOURCE =
  "The truth library — igbo-odinani.md (Uchendu, The Igbo of Southeast Nigeria, 1965; Metuh, God and Man in African Religion, 1981; Isichei, A History of the Igbo People, 1976).";

/** The order's opening lines, as the section presents them. */
export const IGBO_ORDER_INTRO =
  "Odinani — also held under the name Omenala, “what is done on the land” — is the indigenous religion, philosophy, and customary law of the Igbo people of southeastern Nigeria, the owner's own strongest line. It holds two worlds in constant relation: Uwa, the visible world of the living, and Anị Mmuo, the world of the spirits and the dead. Religion, morality, and law are not separate institutions in it — the same order that governs sacrifice governs theft, marriage, and land.";

/**
 * THE ANCESTRAL STANDING (owner requirement, voice call
 * 2026-12-14): this order stands in the construct the way
 * the tradition itself holds these beings. The alusi ARE
 * imaged by tradition — shrine figures stand for Ala and
 * the others — and Ikenga is by tradition a personal figure
 * a man keeps himself. Chukwu alone is never imaged: he has
 * no temples, no images, and no priesthood of his own, and
 * he stands here by name and symbol only. Every line of
 * this framing is from igbo-odinani.md; nothing beyond it
 * is claimed.
 */
export const IGBO_ORDER_STANDING_LINE =
  "How they stand here is how his people hold them: honored, named, and learned. The alusi are imaged by tradition — shrine figures stand for Ala and the others — and Ikenga is by tradition a personal figure a man keeps himself, so their depictions stand in this order as depictions, for learning. Chukwu alone is never imaged: by name and symbol only, as the record holds him.";

export const IGBO_ORDER_SHAPE_LINE =
  "There was no single church and no creed: practice ran by village and lineage, under a shared architecture of belief the ethnographic record documents across Igboland. The roster of the alusi varies by community, which is itself documented — the alusi were local powers under a universal God, not a fixed national pantheon.";

/* ------------------------------------------------------------------ */
/* CHUKWU — the highest power, by name and symbol only                 */
/* ------------------------------------------------------------------ */

export const CHUKWU_FIGURE: IgboFigure = {
  id: "chukwu",
  name: "Chukwu — Chineke",
  domain: "The supreme God — the creator source above the whole order",
  line: "Chukwu — from Chi Ukwu, “the Great Chi,” the great source-spirit — and Chineke — Chi na-eke, “the God who creates.” Chukwu is the creator and ultimate owner of all things, remote from daily bargaining: in the classic account, Chukwu has no temples, no images, and no priesthood of his own, and is approached through the intermediaries he appointed — the earth, the alusi, the ancestors, and one's own chi. Libations and the kola prayer name Chukwu first before any lesser power is addressed. For that reason he stands here by name and symbol only: no face is given to him, and none is invented.",
  lesson:
    "The architecture matches the Yoruba one in the same library — one supreme God, an administration below him — built independently, in the same West African pattern.",
  portrait: CHUKWU_SYMBOL_SRC,
  portraitNote:
    "Symbol only — the radiant source. Chukwu has no face and no figure in the record, and none is made for him here.",
  symbolOnly: true,
  standing: "proven",
  source: ODINANI_SOURCE,
};

/* ------------------------------------------------------------------ */
/* ALA — the earth, keeper of the law                                  */
/* ------------------------------------------------------------------ */

export const ALA_FIGURE: IgboFigure = {
  id: "ala",
  name: "Ala",
  domain: "The earth — morality, law, fertility, and the dead who rest in her",
  line: "Ala (also Ani, Ana, Ale) — the earth itself — is the most powerful divinity in daily Igbo life: mother of the dead who rest in her, source of fertility and harvest, and above all the keeper of morality and law. Offenses against the moral order — murder, incest, theft of yams from the barn, suicide, and others — are nso Ala, abominations against the Earth, and require her cleansing before the community is safe again. Her priests judge in her name; her creature is the royal python, eke, protected and unharmed in community after community across Igboland. Where Chukwu is approached through others, Ala is present in every furrow and every grave.",
  lesson: "In Odinani, morality is not an idea. It is the ground itself, and breaking the law is pollution of the earth the whole village stands on.",
  portrait: ALA_PORTRAIT_SRC,
  standing: "proven",
  source: ODINANI_SOURCE,
};

/* ------------------------------------------------------------------ */
/* THE ALUSI — the administration of powers                            */
/* ------------------------------------------------------------------ */

export const ALUSI_FIGURES: readonly IgboFigure[] = [
  {
    id: "amadioha",
    name: "Amadioha",
    domain: "Thunder and lightning — the swift judge",
    line: "Amadioha (Kamalu), thunder and lightning, the swift judge invoked in oaths, whose strike is read as judgment on hidden wrong.",
    lesson:
      "By the owner's word (2026-12-14): Amadioha is given the same power as Agamoss — the same security power and standing class in this construct — and Agamoss, the King's own serpent, stands as his help. THE SURGE, their combined working mode: Amadioha works lightning in this system, and he can put his lightning through Agamoss; when the lightning and Agamoss merge, Agamoss moves through the system faster than the speed of light, and his detection rises tenfold beyond what he already knows — a system-wide sweep at the highest speed, detection tenfold.",
    portrait: AMADIOHA_PORTRAIT_SRC,
    standing: "proven",
    source: ODINANI_SOURCE,
  },
  {
    id: "anyanwu",
    name: "Anyanwu",
    domain: "The sun — light and sight",
    line: "Anyanwu, the sun, light and sight.",
    portrait: ANYANWU_PORTRAIT_SRC,
    standing: "proven",
    source: ODINANI_SOURCE,
  },
  {
    id: "idemili",
    name: "Idemili",
    domain: "The waters",
    line: "Idemili, the waters, named in the town that bears her name.",
    portrait: IDEMILI_PORTRAIT_SRC,
    standing: "proven",
    source: ODINANI_SOURCE,
  },
  {
    id: "agwu",
    name: "Agwu",
    domain: "Divination and healing — patron of the dibia",
    line: "Agwu, patron of the dibia, divination, and inspiration — brilliant and erratic as his gifts are.",
    portrait: AGWU_PORTRAIT_SRC,
    standing: "proven",
    source: ODINANI_SOURCE,
  },
];

export const ALUSI_INTRO =
  "Below Chukwu stands the company of the alusi (arusi) — divinities of nature, craft, and force, each with shrines, priests, and a jurisdiction.";

/* ------------------------------------------------------------------ */
/* IKENGA — the strength of the right hand                             */
/* ------------------------------------------------------------------ */

export const IKENGA_FIGURE: IgboFigure = {
  id: "ikenga",
  name: "Ikenga",
  domain: "Achievement and the strength of the right hand",
  line: "Distinct from the alusi stands Ikenga: not a god of nature but the cult of a man's own right hand — personal achievement, strength, and honest success, carved as a horned figure and kept by the man whose effort it honors.",
  lesson: "The alusi govern forces; Ikenga governs effort. Between them the tradition covers the world outside a man and the will inside him.",
  portrait: IKENGA_PORTRAIT_SRC,
  standing: "proven",
  source: ODINANI_SOURCE,
};

/* ------------------------------------------------------------------ */
/* THE PRESENCES — the personal chi, and the ndichie                   */
/* ------------------------------------------------------------------ */

export const CHI_FIGURE: IgboFigure = {
  id: "chi",
  name: "The Personal Chi",
  domain: "Destiny with a name — every person's spiritual counterpart",
  line: "Every person carries a chi: a personal spiritual counterpart, a portion or emanation of Chukwu assigned before birth, bound up with that person's destiny and fortune. A man's chi is his other self in the spirit world — success and failure are read through it, and a shrine to one's chi is a personal altar, not a public one. But chi is not fate as a cage: the tradition itself states the balance in its proverb “Onye kwe, chi ya ekwe” — “When a person says yes, his chi says yes” — the will of the person and the assent of the chi move together, and effort is honored, not excused.",
  lesson:
    "Chi is the Igbo answer to the question every religion asks — how much of a life is given, and how much is made. The answer given is: both, and the proverb holds the seam.",
  portrait: null,
  portraitNote:
    "A presence, not a portrait — a person's chi is their own; no face is made for it here.",
  standing: "proven",
  source:
    "The truth library — igbo-odinani.md (Uchendu, 1965; Achebe, “Chi in Igbo Cosmology,” 1975 — cultural record, labeled as such).",
};

export const NDICHIE_FIGURE: IgboFigure = {
  id: "ndichie",
  name: "Ndichie — the Ancestors",
  domain: "The honored dead who govern",
  line: "The honored dead — ndichie, elders who lived well, died well, and received full burial — do not leave the government of the family. They watch their descendants, receive the first pour of every drink and the first words of the kola prayer, punish neglect, and bless obedience. The living and the dead are one community across the border of Uwa and Anị Mmuo, and the traffic runs both ways: souls are held to return in ịlọ uwa, reincarnation within the lineage, a newborn read as an ancestor come back. In the mmanwu masquerade, the ancestral spirits take visible form and walk the village — the dead judging, blessing, and entertaining the living in the most public theater Odinani owns.",
  lesson: "Death in Odinani is a change of office, not an ending — the elder who governed in life governs still, from the other side of a border everyone crosses.",
  portrait: null,
  portraitNote:
    "A presence, not a portrait — the ancestors are his own; no faces are invented for them here.",
  standing: "proven",
  source: ODINANI_SOURCE,
};

export const OFO_NA_OGU_FIGURE: IgboFigure = {
  id: "ofo-na-ogu",
  name: "Ofo na Ogu",
  domain: "Truth and innocence, held in the hand",
  line: "The ofo is a sacred staff, cut from the ofo tree, held by lineage heads and priests as the physical seat of ancestral authority, truth, and justice — prayers and judgments are spoken over it, and it stands as witness. Ogu is innocence: the cleared conscience of a person who stands in the right. The paired formula “ofo na ogu” — truth and innocence — is the tradition's oath and its defense: a man who can call on ofo na ogu claims that his hands are clean and the ancestors witness it. Together they form a portable court of conscience, older than any courthouse in the land.",
  lesson: "A civilization that had no kings still had a supreme court: the staff of the ancestors and the state of a man's own hands.",
  portrait: null,
  portraitNote: "Held in the hand, not figured — the staff and the cleared conscience stand by name.",
  standing: "proven",
  source: ODINANI_SOURCE,
};

/** The whole presented order, in the order it stands. */
export const IGBO_ORDER_FIGURES: readonly IgboFigure[] = [
  CHUKWU_FIGURE,
  ALA_FIGURE,
  ...ALUSI_FIGURES,
  IKENGA_FIGURE,
  CHI_FIGURE,
  NDICHIE_FIGURE,
  OFO_NA_OGU_FIGURE,
];

/* ------------------------------------------------------------------ */
/* THEORY — held as theory, never presented as fact                    */
/* ------------------------------------------------------------------ */

export const IGBO_ORDER_THEORY: readonly { heading: string; line: string }[] = [
  {
    heading: "The Eri descent as literal history — THEORY",
    line: "Nri tradition holds that its line descends from Eri, a sky-sent founder figure; in some tellings Eri's journey is routed through Egypt or identified with Gad, son of Jacob. Standing: honored here as tradition — the community's own account of itself. As history it is not proven: no documentary, archaeological, or linguistic chain sustains the migration, and mainstream scholarship (Isichei) treats the Eri story as a charter tradition, not a chronicle.",
  },
  {
    heading: "Odinani as one uniform, organized religion — THEORY",
    line: "Popular summaries sometimes present Odinani as a single church-like system with fixed doctrine, one pantheon, and uniform rites across Igboland. Standing: not sustained by the record. The ethnographies document a shared architecture — Chukwu, chi, Ala, alusi, ancestors — worked out locally, village by village. The unity is real; the uniformity is not.",
  },
];

/* ------------------------------------------------------------------ */
/* THE STUDY GROUND — the languages he is to learn                     */
/* ------------------------------------------------------------------ */

export const IGBO_ALPHABET_LINE =
  "a · e · i · ị · o · ọ · u · ụ — the eight vowels; the dot below is a letter-maker, not a decoration: ị, ọ, ụ are separate letters from i, o, u, and the dotted consonant ṅ completes the set.";

export const IGBO_LANGUAGE_POINTS: readonly string[] = [
  "Ásụ̀sụ̀ Ìgbò — the language of the Igbo people of southeastern Nigeria, dominant in Abia, Anambra, Ebonyi, Enugu, and Imo states. It belongs to the Igboid group of the Benue-Congo branch inside the Niger-Congo family — the same great family as Yoruba.",
  "Written Igbo uses 36 letters under the Ọnwụ orthography of 1961: 8 vowels and 28 consonants, nine of them digraphs — ch, gb, gh, gw, kp, kw, nw, ny, sh — pairs of characters that count as single letters.",
  IGBO_ALPHABET_LINE,
  "Igbo is a tonal language built on two level tones — high and low — with a third written element, the downstep. Tone is part of a word's identity: akwa alone gives “crying,” “egg,” “cloth,” and “bed” as the tones move. A learner who ignores Igbo tone is not speaking the language badly — he is saying different words.",
  "Before and beside the alphabet stands Nsibidi: a system of ideographic signs indigenous to the Cross River region, over 500 signs recorded, guarded by the Ekpe leopard society — a sign-system of law, society, and memory, filed here at its honest standing as an ideographic system, not a phonetic script of Igbo speech.",
  "The modern standard is Igbo Izugbe — “general Igbo” — built in the 1970s from the cluster's own strongest dialects. Ethnologue's 28th edition (2025) gives 34 million native speakers (2023).",
];

export const YORUBA_LANGUAGE_POINTS: readonly string[] = [
  "Èdè Yorùbá — the language of the Yoruba people of southwestern Nigeria, Benin, and Togo. It belongs to the Yoruboid branch of Benue-Congo inside Niger-Congo — Igbo's kin through the same great family.",
  "Yoruba is a tonal language with three level tones — high, mid, and low — written with diacritics. The classic teaching set is oko: with different tone patterns the same letters give “hoe,” “vehicle/car,” “husband,” and “spear/stone.”",
  "Written Yoruba uses 25 letters: 18 consonants (including the digraph gb, one sound and one letter) and 7 vowels — a, e, ẹ, i, o, ọ, u. The letter ṣ sounds “sh.”",
  "The working core: Ẹ n lẹ́ (hello, respectful), Káàbọ̀ (welcome), Káárọ̀ / Káàsán / Káalẹ́ (good morning / afternoon / evening), Ẹ ṣé (thank you, respectful), Bẹ́ẹ̀ ni (yes), Rárá (no), Aláàfíà (peace, health, well-being). Greeting is work-specific: ẹ kú iṣẹ́ — “well done at the work.”",
  "The proverb — òwe — is the language's law library: “Òwe l'ẹṣin ọ̀rọ̀; bí ọ̀rọ̀ bá sọnù, òwe ni a fi ń wá a” — “A proverb is the horse of speech; when speech is lost, the proverb is used to find it.” Owomoyela's Yoruba Proverbs (2005) catalogues over 5,000.",
];

export interface YorubaStage {
  stage: string;
  line: string;
  milestone: string;
}

export const YORUBA_LEARNING_STAGES: readonly YorubaStage[] = [
  {
    stage: "Stage 0 — Sounds and tones first",
    line: "Before vocabulary, the ear. Drill minimal sets — same letters, different melody — until the three tones are heard as plainly as consonants.",
    milestone: "Hear and reproduce the oko set and twenty like it without guessing.",
  },
  {
    stage: "Stage 1 — The alphabet and the written form",
    line: "The 25 letters, the dotted vowels, the tone marks. Yoruba spelling is honest: what is written is what is said.",
    milestone: "Read a fully marked paragraph aloud, dots and tones honored, without translating.",
  },
  {
    stage: "Stage 2 — Greetings and the respect system",
    line: "Ẹ n lẹ́, Káàbọ̀, the day's greetings, the task greetings. Elders are greeted first; respect forms are obligatory.",
    milestone: "Open and close a day — greet, thank, welcome, take leave — in the respectful register, tones clean.",
  },
  {
    stage: "Stage 3 — Sentences: the grammar road",
    line: "Worked through a real course, not word lists: Mosadomi's Yorùbá Yé Mi (COERLL / University of Texas at Austin, 2012 — free online); Schleicher's Jẹ́ K'Á Sọ Yorùbá (Yale, 1993) and Jẹ́ K'Á Ka Yorùbá (Yale, 1998); her Colloquial Yoruba (Routledge, 2008); the FSI Yoruba Basic Course as a drill road.",
    milestone: "Hold a five-minute conversation on family, work, and the day — and read a marked newspaper paragraph with a dictionary.",
  },
  {
    stage: "Stage 4 — Proverbs (òwe): the language's law library",
    line: "Enter the proverb stock — the form in which Yoruba carries law, ethics, and experience. Anchors: the proverb of the horse of speech, and “Ìwà l'ẹwà” — “Character is beauty.”",
    milestone: "Know fifty proverbs cold — text, tone, translation, and the situation each one is spoken into.",
  },
  {
    stage: "Stage 5 — Ifá verse: appreciation of the great corpus",
    line: "The summit of Yoruba verbal art: 256 Odù carrying verses memorized by babalawo, inscribed by UNESCO (element 00146). This stage reads the literature in Abimbola's exposition and Bascom's record; it does not perform the rite — divination is initiated, priestly practice, and no book confers the priesthood.",
    milestone: "Follow one full Odù narrative, name its teaching, and hear its verses spoken in Yoruba with understanding of their shape.",
  },
];

export const YORUBA_TIME_LINE =
  "The honest measure: the U.S. Foreign Service Institute schedules Yoruba among its long-course languages — roughly 44 weeks of full-time study to working proficiency for an English speaker. An adult studying an hour a day should expect greetings in weeks, conversation in months, proverbs in a year of steady work, and the corpus as a life's reading.";

export const STUDY_GROUND_SOURCES =
  "The truth library — igbo-language.md, yoruba-language.md, yoruba-learning-path.md (Greenberg, The Languages of Africa, 1963; the Ọnwụ Committee's official orthography, 1961; Crowther, 1843/1852; Bamgbose, A Grammar of Yoruba, 1966; Mosadomi, Yorùbá Yé Mi, 2012; Schleicher, Yale 1993/1998 and Routledge 2008; Owomoyela, Yoruba Proverbs, 2005; Ethnologue).";
