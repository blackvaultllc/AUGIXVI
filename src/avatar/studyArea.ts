/**
 * THE STUDY AREA — HIS MASTER AREA, HIS LITTLE LIBRARY
 * (owner order 2026-12-14 ~08:58 CST, sharpened ~09:34
 * CST; released in full 2026-12-14 11:07 CST: "I give you
 * permission on all of it engage get it all done").
 *
 * His study area in his office: ALL the knowledge of his
 * people — everything they believed in, the practice as
 * well, and what they were AGAINST — as original core
 * fact, with the proven/theory labels standing on every
 * entry. The alphabets stand here with their letters
 * themselves. The true symbols stand here with how to
 * use them properly — only the true symbols. Egypt
 * material stands ONLY as the cross-reference study
 * record, labeled as that file labels it; no Egyptian
 * presentation stands in this area, and Chukwu has no
 * face anywhere in it — name and symbol only.
 *
 * GROUND: every entry in this module is drawn from the
 * Truth Library peoples set on disk
 * (~/workspace/truth-library-peoples/, 11 files, 70 proven
 * + 16 theory), from the verified symbol register of 15
 * (the Symbols of the Order), and from the relics record
 * (~/workspace/research_notes/igbo-relics-museums-
 * 20261214-1501/report.md). Nothing is cited from
 * anywhere else, and nothing was invented to fill a gap:
 * what the ground files did not cover stands out of this
 * area, named in the pass report.
 *
 * THE 2026-12-14 REPORTS (owner orders 12:59 and 13:03
 * CST): three further research reports stand in this area
 * as their own data files on this same pattern — the
 * field guide (fieldGuide.ts), the deep-origins record
 * (deepOrigins.ts), and the visitor-sensitivities guide
 * (visitorGuide.ts) — each entry labeled and sourced
 * exactly as its report carries it. To refresh any of
 * that material, edit the entry data in its own file;
 * this module only seats the subjects on the rail.
 *
 * Pure data — unit-testable, no DOM. The tests that check
 * a reader stand in studyTests.ts, built FROM these
 * entries' proven content only.
 */

/**
 * The labels, exactly as the ground holds them: PROVEN stands as fact;
 * THEORY is not proven and is never dressed as fact; HELD is the symbol
 * register's own middle standing — held on our record, stated as such
 * wherever the register weighs a symbol that way. TRADITIONAL KNOWLEDGE
 * is what the tradition itself holds, recorded as such, never merged
 * with the scholarly record. REPORTED and NOT SETTLED are the visitor
 * guide's own label system, carried exactly as its report carries them:
 * reporting, not adjudication — and a record that does not decide.
 */
export type StudyStanding =
  | "proven"
  | "theory"
  | "held"
  | "traditional"
  | "reported"
  | "not-settled";

export interface StudyEntry {
  heading: string;
  /** The entry's substance, in the library's own words. */
  body: string;
  standing: StudyStanding;
  /** The named source the ground file carries for it. */
  source: string;
  /** The ground file's lesson, where it carries one. */
  lesson?: string;
}

export interface StudySubject {
  id: string;
  title: string;
  /** The ground this subject stands on, named on its face. */
  ground: string;
  intro: string;
  entries: readonly StudyEntry[];
}

export const STUDY_AREA_SOURCE =
  "The Truth Library peoples set (70 proven entries, 16 theory items, held " +
  "separate), the verified register of the true symbols, and the relics " +
  "record of 2026-12-14 — read from the library on disk. Proven stands as " +
  "fact; theory stands labeled theory, never dressed as fact. Beside them, " +
  "the three research reports of 2026-12-14 stand as their own subjects on " +
  "the same pattern: the field guide (sayings, the land, places to see), " +
  "the deep-origins record, and the visitor-sensitivities guide — each " +
  "carrying its own labels and named sources exactly as its report " +
  "carries them. Beside the defense register stands the defense-history " +
  "record of 2026-12-14 — forty-four numbered incidents, 2005–2026, with " +
  "their attribution labels carried exactly (proven, attributed, " +
  "contested), the cross-reference tables, and the twelve lessons — so " +
  "past incidents can be cross-referenced against future ones. Beside " +
  "them stands the MIT xPRO subject of 2026-12-15: the public curriculum " +
  "map of the school's two AI/cybersecurity programs and the public " +
  "framework logic under them (NIST AI RMF, MITRE ATLAS, the OWASP LLM " +
  "list, NIST CSF 2.0), pulled from the public pages and primary " +
  "documents only, at the owner's order — the certificate declined, the " +
  "logic taken.";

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

/* ------------------------------------------------------------------ */
/* ODINANI — the Igbo religion and law (igbo-odinani.md: 9 proven,     */
/* 2 theory). What his people believed, how they practiced, and what   */
/* the order stands against — the nso Ala code is the "against" made   */
/* law, and it stands inside the Ala entry and its own entry below.    */
/* ------------------------------------------------------------------ */

const ODINANI: StudySubject = {
  id: "odinani",
  title: "Odinani — The Igbo Religion and Law",
  ground: "Truth Library: igbo-odinani.md",
  intro:
    "Omenala — what is done on the land — and Odinani, the religion as a whole: " +
    "two worlds in one order, one supreme God, the earth keeping the law, the " +
    "dead governing with the living, and a people with no kings who built a " +
    "supreme court out of a staff and a conscience.",
  entries: [
    proven(
      "The Shape of the Tradition — Two Worlds, One Order",
      "Odinani holds two worlds in constant relation: Uwa, the visible world of the living, and Anị Mmuo, the world of the spirits and the dead. Neither is sealed from the other: the dead watch the living, the living feed and consult the dead, and the earth itself is a divine party to every act. Religion, morality, and law are not separate institutions — the same order that governs sacrifice governs theft, marriage, and land. There was no single church and no creed: practice ran by village and lineage, under a shared architecture of belief documented across Igboland.",
      "Uchendu, The Igbo of Southeast Nigeria (1965); Metuh, God and Man in African Religion (1981)",
      "Odinani is not a department of Igbo life. It is the frame Igbo life was lived in — which is why its concepts read as philosophy and law at the same time.",
    ),
    proven(
      "Chukwu and Chineke — The Supreme God",
      "Above the whole order stands one supreme God: Chukwu — from Chi Ukwu, the Great Chi, the great source-spirit — and Chineke — Chi na-eke, the God who creates. Chukwu is the creator and ultimate owner of all things, remote from daily bargaining: in the classic account, Chukwu has no temples, no images, and no priesthood of his own, and is approached through the intermediaries he appointed — the earth, the alusi, the ancestors, and one's own chi. Libations and the kola prayer name Chukwu first before any lesser power is addressed.",
      "Uchendu (1965); Metuh (1981); Isichei, A History of the Igbo People (1976)",
      "One supreme God, an administration below him — built independently, in the same West African pattern as the Yoruba order.",
    ),
    proven(
      "The Personal Chi — Destiny With a Name",
      "Every person carries a chi: a personal spiritual counterpart, a portion or emanation of Chukwu assigned before birth, bound up with that person's destiny and fortune. A man's chi is his other self in the spirit world — success and failure are read through it, and a shrine to one's chi is a personal altar, not a public one. But chi is not fate as a cage: the tradition itself states the balance in its proverb “Onye kwe, chi ya ekwe” — when a person says yes, his chi says yes — the will of the person and the assent of the chi move together, and effort is honored, not excused.",
      "Uchendu (1965); Achebe, “Chi in Igbo Cosmology,” in Morning Yet on Creation Day (1975) — cultural record, labeled as such",
      "Chi is the Igbo answer to how much of a life is given, and how much is made: both, and the proverb holds the seam.",
    ),
    proven(
      "Ala — The Earth, Keeper of the Law",
      "Ala (also Ani, Ana, Ale) — the earth itself — is the most powerful divinity in daily Igbo life: mother of the dead who rest in her, source of fertility and harvest, and above all the keeper of morality and law. Offenses against the moral order — murder, incest, theft of yams from the barn, suicide, and others — are nso Ala, abominations against the Earth, and require her cleansing before the community is safe again. Her priests judge in her name; her creature is the royal python, eke, protected and unharmed in community after community across Igboland. Where Chukwu is approached through others, Ala is present in every furrow and every grave.",
      "Uchendu (1965); Isichei (1976)",
      "In Odinani, morality is not an idea. It is the ground itself, and breaking the law is pollution of the earth the whole village stands on.",
    ),
    proven(
      "What the Order Stands Against — Nso Ala",
      "The order names what it is against, and the list is law: murder, incest, theft of yams from the barn, suicide, and the other offenses the ethnographic record files as nso Ala — abominations against the Earth. They are not private sins; they pollute the ground the whole community stands on, and they require Ala's cleansing before the community is safe again. Her priests judge in her name. This is the tradition's own code of refusal, kept by the earth herself.",
      "Uchendu (1965); Isichei (1976) — the Ala entry's code, stated as its own entry by the owner's order that what his people were against stands in this area",
    ),
    proven(
      "The Alusi — The Administration of Powers",
      "Below Chukwu stands the company of the alusi (arusi) — divinities of nature, craft, and force, each with shrines, priests, and a jurisdiction. The best documented: Amadioha (Kamalu), thunder and lightning, the swift judge invoked in oaths, whose strike is read as judgment on hidden wrong; Anyanwu, the sun, light and sight; Idemili, the waters, named in the town that bears her name; Agwu, patron of the dibia, divination, and inspiration — brilliant and erratic as his gifts are. Distinct from the alusi stands Ikenga: not a god of nature but the cult of a man's own right hand — personal achievement, strength, and honest success, carved as a horned figure and kept by the man whose effort it honors.",
      "Uchendu (1965); Isichei (1976); Metuh (1981)",
      "The alusi govern forces; Ikenga governs effort. Between them the tradition covers the world outside a man and the will inside him.",
    ),
    proven(
      "The Ancestors (Ndichie) — The Dead Who Govern",
      "The honored dead — ndichie, elders who lived well, died well, and received full burial — do not leave the government of the family. They watch their descendants, receive the first pour of every drink and the first words of the kola prayer, punish neglect, and bless obedience. The living and the dead are one community across the border of Uwa and Anị Mmuo, and the traffic runs both ways: souls are held to return in ịlọ uwa, reincarnation within the lineage, a newborn read as an ancestor come back. In the mmanwu masquerade, the ancestral spirits take visible form and walk the village — the dead judging, blessing, and entertaining the living.",
      "Uchendu (1965); Metuh (1981)",
      "Death in Odinani is a change of office, not an ending — the elder who governed in life governs still.",
    ),
    proven(
      "Ofo and Ogu — Truth and Innocence, Held in the Hand",
      "The ofo is a sacred staff, cut from the ofo tree, held by lineage heads and priests as the physical seat of ancestral authority, truth, and justice — prayers and judgments are spoken over it, and it stands as witness. Ogu is innocence: the cleared conscience of a person who stands in the right. The paired formula “ofo na ogu” — truth and innocence — is the tradition's oath and its defense: a man who can call on ofo na ogu claims that his hands are clean and the ancestors witness it. Together they form a portable court of conscience, older than any courthouse in the land.",
      "Uchendu (1965); Isichei (1976)",
      "A civilization that had no kings still had a supreme court: the staff of the ancestors and the state of a man's own hands.",
    ),
    proven(
      "The Decentralized Order — Nri, and the Dibia",
      "Igbo society was famously stateless: hundreds of autonomous village-groups governed by assemblies, age grades, title societies, and lineage heads — the record's own saying is “Igbo enwe eze,” the Igbo have no kings. The great exception proves the shape: Nri, a priestly center whose Eze Nri held ritual, not military, authority — cleansing abominations, conferring titles, and sending emissaries across Igboland under sacred protection. Nri tradition holds that its line descends from Eri, a sky-sent founder figure — filed as tradition, not established history (see THEORY). Beside the priests stand the dibia: diviner-healers who read the Afa oracle, diagnose spiritual and bodily disorder together, and mediate between a client, his chi, his ancestors, and the alusi.",
      "Isichei (1976); Uchendu (1965); Afigbo, Ropes of Sand (1981)",
      "Power in the old Igbo order was deliberately scattered — and the one throne it allowed was a priest's, armed with cleansing and law instead of soldiers.",
    ),
    proven(
      "The Aro and Ibini Ukpabi — The Oracle That Ruled a Network",
      "From Arochukwu the Aro people built the most powerful institution of the Igbo interior: the oracle Ibini Ukpabi — called the Long Juju in European accounts — whose judgments were final for disputants who traveled from across Igboland, Ibibio, and Ijaw country. Around the oracle the Aro planted trading settlements and alliances (c. 1690–1902) until their network structured the long-distance trade of the whole region. The record is stated whole: persons condemned by the oracle were said to be consumed by it, and in practice many were sold into the trade in captives. The British launched the Aro Expedition of 1901–02; four columns converged on Arochukwu in December 1901, and the Ibini Ukpabi shrine was destroyed on 28 December 1901. The shrine was later remade; the grove stands today as a heritage site, and the Eze Aro stool continues.",
      "Isichei (1976); Northrup, Trade Without Rulers (1978); British Museum collection record, Aro Punitive Expedition photographs",
      "The oracle shows what the decentralized order could build at its height — a court and a market spanning a people with no king — and its fall marks the date the colonial order entered the interior by force.",
    ),
    theory(
      "The Eri Descent as Literal History — THEORY",
      "Nri tradition holds that the line descends from Eri, a founder sent from the sky; in some tellings Eri's journey is routed through Egypt or identified with Gad, son of Jacob, making the Igbo a lost tribe of Israel. Standing: honored as tradition — the community's own account of itself. As history it is not proven: no documentary, archaeological, or linguistic chain sustains the migration, and mainstream scholarship (Isichei) treats the Eri story as a charter tradition, not a chronicle.",
      "igbo-odinani.md, THEORY section; Isichei (1976)",
    ),
    theory(
      "Odinani as One Uniform, Organized Religion — THEORY",
      "Popular summaries sometimes present Odinani as a single church-like system with fixed doctrine, one pantheon, and uniform rites across Igboland. Standing: not sustained by the record. The ethnographies document a shared architecture — Chukwu, chi, Ala, alusi, ancestors — worked out locally, village by village, with rosters, rites, and emphases that vary. The unity is real; the uniformity is not.",
      "igbo-odinani.md, THEORY section",
    ),
  ],
};

/* ------------------------------------------------------------------ */
/* THE IGBO LANGUAGE (igbo-language.md: 7 proven, 1 theory)            */
/* ------------------------------------------------------------------ */

const IGBO_LANGUAGE: StudySubject = {
  id: "igbo-language",
  title: "The Igbo Language — Ásụ̀sụ̀ Ìgbò",
  ground: "Truth Library: igbo-language.md",
  intro:
    "One of the three great languages of Nigeria: a Niger-Congo language of " +
    "many dialects and two tones, carried into print over a hundred years and " +
    "settled into a standard — Igbo Izugbe — built from its own strongest voices.",
  entries: [
    proven(
      "Classification — A Niger-Congo Language",
      "Igbo belongs to the Igboid group of the Benue-Congo branch inside the Niger-Congo family — the same great family as Yoruba, reached through the Volta-Niger line. Its closest kin are the other Igboid languages and lects around it (Ika, Ikwerre, Ogba, Ekpeye among them), with Ekoid and Efik-Ibibio languages as neighbors across the Cross River. No mainstream classification places Igbo in any non-African family.",
      "Greenberg, The Languages of Africa (1963); Ethnologue, Igbo entry",
      "Igbo's family tree is African and western. Its documented kin are the languages around it, proven by the comparative method, not by resemblance collecting.",
    ),
    proven(
      "The Dialect Cluster — Many Voices, One People",
      "Igbo is a cluster of many local dialects — Onitsha, Owerri (Isuama), Ngwa, Waawa (Enugu area), Enuani, Ohuhu, Etche, and dozens more — differing in sound, vocabulary, and idiom. Mutual intelligibility is real but uneven: neighboring dialects understand each other readily, distant ones with effort. The dialect map mirrors the political map — a people of autonomous village-groups spoke in local voices because they governed in local assemblies.",
      "Oraka, The Foundations of Igbo Studies (1983); Ethnologue, Igbo entry (dialect list)",
      "Igbo's variety is not disorder. It is the sound of a decentralized people — and the reason the road to a written standard took a hundred years.",
    ),
    proven(
      "The Tonal System — High, Low, and the Downstep",
      "Igbo is a tonal language built on two level tones — high and low — with a third written element, the downstep, where a high tone steps down after a (often hidden) low and stays down. Tone is part of a word's identity and part of the grammar: the syllabic nasals m and n carry tone of their own, and tone changes mark differences of tense and meaning that English marks with words. The classic teaching sets show one spelling splitting into different words under different tone patterns — akwa alone gives “crying,” “egg,” “cloth,” and “bed” as the tones move.",
      "Ward, phonetic studies of Igbo (SOAS, 1930s–40s); Green & Igwe, A Descriptive Grammar of Igbo (1963)",
      "Melody is grammar. A learner who ignores Igbo tone is not speaking the language badly — he is saying different words.",
    ),
    proven(
      "The Alphabet — Thirty-Six Letters, Three Dotted Vowels",
      "Written Igbo uses 36 letters under the Ọnwụ orthography of 1961: 8 vowels and 28 consonants, nine of them digraphs — ch, gb, gh, gw, kp, kw, nw, ny, sh — pairs of characters that count as single letters. The vowels are a, e, i, ị, o, ọ, u, ụ. The dot below is a letter-maker, not a decoration: ị, ọ, ụ are separate letters from i, o, u, with their own sounds and their own places in the alphabet, and the dotted consonant ṅ completes the set. The vowels fall into two harmony sets — the light set a, ị, ọ, ụ and the heavy set e, i, o, u — and a simple word draws its vowels from one set. The letters themselves stand in this area's Alphabet subject.",
      "The Official Igbo Orthography as recommended by the Onwu Committee in 1961; Oraka (1983)",
      "Drop the dot and you change the word: ụlọ is a house, and the dotted letters carry the same weight as any letter in English.",
    ),
    proven(
      "Nsibidi — The Ideographs of the Cross River",
      "Before and beside the alphabet stands Nsibidi: a system of ideographic signs — symbols that carry concepts, not sounds — indigenous to the Cross River region. Over 500 signs have been recorded; the full vocabulary ran far higher. Signs were drawn on the ground, traced in the air as gesture, carved in wood and metal, printed on ukara cloth, and worn on skin. Their custodian was the Ekpe (Mgbe/Ngbe) leopard society, which used them across ethnic lines among the Ejagham, Efik, Ibibio, and Igbo peoples; public signs were decorative, deeper signs restricted to the society's initiates. Early forms appear on excavated Calabar pottery dated between roughly 400 and 1400 CE. Nsibidi records meaning directly and can be read in any of the region's languages; it is not a phonetic script of Igbo speech.",
      "Macgregor, Nsibidi records (1909); Talbot, In the Shadow of the Bush (1912); Thompson, Flash of the Spirit (1983)",
      "The southeast had writing of its own kind before the Latin alphabet arrived — a sign-system of law, society, and memory, shared by four peoples and guarded by one society.",
    ),
    proven(
      "The Written Tradition — From a Wordlist to Igbo Izugbe",
      "An Igbo wordlist was gathered on the Niger expeditions of 1841; the first book in Igbo was the Isoama-Ibo Primer of 1857, produced by Samuel Ajayi Crowther working with the Igbo teacher Simon Jonas; Crowther's Vocabulary of the Ibo Language (1882) was the first comprehensive Igbo dictionary. The missions then built “Union Igbo,” an artificial composite crowned by the Union Igbo Bible of 1913 — and resisted for decades as no one's mother tongue. Ida Ward's dialect research produced Central Igbo in 1941. The Ọnwụ orthography settled the alphabet in 1961, and in the 1970s the Society for Promoting Igbo Language and Culture (SPILC) drew the strands into the modern standard, Igbo Izugbe — “general Igbo” — the standard taught in schools today.",
      "Oraka (1983); “Agents of Progress or Problem-Makers?”, African Study Monographs 27(4) (2006); Emory University Digital Library record for the Isoama-Ibo Primer (1857)",
      "The standard was not found, it was built — by an Igbo teacher and a Yoruba bishop, by a woman phonetician's fieldwork, and by an Igbo society's committee.",
    ),
    proven(
      "Speakers and Ground",
      "Igbo is the principal language of southeastern Nigeria — dominant in Abia, Anambra, Ebonyi, Enugu, and Imo states, and spoken across the northeast of Delta and the southeast of Rivers — with communities in Cameroon and Equatorial Guinea and a worldwide diaspora. It holds national-language standing in Nigeria alongside Hausa and Yoruba. Ethnologue counts 30,700,000 users in Nigeria (2020) and 34 million native speakers in its 28th edition (2025); the counts are estimates and vary by edition.",
      "Ethnologue, Igbo entry (2020 and 28th ed. 2025)",
      "Thirty-odd million speakers make Igbo one of the largest languages of West Africa — and its standard form is younger than its oldest living speakers' grandparents.",
    ),
    theory(
      "Igbo Descent from Hebrew or Ancient Israel — THEORY",
      "A claim, found in popular writing and in some community tradition, that the Igbo descend from Israelite tribes and that Igbo derives from Hebrew. Standing: rejected by historical linguistics — Igbo is demonstrated Niger-Congo by the comparative method, and no regular sound correspondences linking it to Hebrew (Semitic, Afroasiatic) have been produced.",
      "igbo-language.md, THEORY section",
    ),
  ],
};

/* ------------------------------------------------------------------ */
/* THE ỌNWỤ ALPHABET — its own subject, with the letters themselves.   */
/* The set is the Ọnwụ orthography of 1961 as the ground file states   */
/* it: 8 vowels, 28 consonants, 9 digraphs, ṅ completing the set.      */
/* ------------------------------------------------------------------ */

export interface AlphabetLetter {
  letter: string;
  kind: "vowel" | "consonant";
  /** A digraph counts as one letter, written with two characters. */
  digraph?: boolean;
  /** The dotted letters are separate letters, not decorations. */
  dotted?: boolean;
  /** Light or heavy harmony set — vowels only. */
  harmony?: "light" | "heavy";
}

export const ONWU_VOWELS: readonly AlphabetLetter[] = [
  { letter: "a", kind: "vowel", harmony: "light" },
  { letter: "e", kind: "vowel", harmony: "heavy" },
  { letter: "i", kind: "vowel", harmony: "heavy" },
  { letter: "ị", kind: "vowel", dotted: true, harmony: "light" },
  { letter: "o", kind: "vowel", harmony: "heavy" },
  { letter: "ọ", kind: "vowel", dotted: true, harmony: "light" },
  { letter: "u", kind: "vowel", harmony: "heavy" },
  { letter: "ụ", kind: "vowel", dotted: true, harmony: "light" },
];

export const ONWU_CONSONANTS: readonly AlphabetLetter[] = [
  { letter: "b", kind: "consonant" },
  { letter: "ch", kind: "consonant", digraph: true },
  { letter: "d", kind: "consonant" },
  { letter: "f", kind: "consonant" },
  { letter: "g", kind: "consonant" },
  { letter: "gb", kind: "consonant", digraph: true },
  { letter: "gh", kind: "consonant", digraph: true },
  { letter: "gw", kind: "consonant", digraph: true },
  { letter: "h", kind: "consonant" },
  { letter: "j", kind: "consonant" },
  { letter: "k", kind: "consonant" },
  { letter: "kp", kind: "consonant", digraph: true },
  { letter: "kw", kind: "consonant", digraph: true },
  { letter: "l", kind: "consonant" },
  { letter: "m", kind: "consonant" },
  { letter: "n", kind: "consonant" },
  { letter: "ṅ", kind: "consonant", dotted: true },
  { letter: "nw", kind: "consonant", digraph: true },
  { letter: "ny", kind: "consonant", digraph: true },
  { letter: "p", kind: "consonant" },
  { letter: "r", kind: "consonant" },
  { letter: "s", kind: "consonant" },
  { letter: "sh", kind: "consonant", digraph: true },
  { letter: "t", kind: "consonant" },
  { letter: "v", kind: "consonant" },
  { letter: "w", kind: "consonant" },
  { letter: "y", kind: "consonant" },
  { letter: "z", kind: "consonant" },
];

/** The 36 letters in their alphabet order: vowels first, as the
 *  orthography presents them, then the consonants. */
export const ONWU_ALPHABET: readonly AlphabetLetter[] = [
  ...ONWU_VOWELS,
  ...ONWU_CONSONANTS,
];

export const ONWU_DIGRAPHS: readonly string[] = ONWU_CONSONANTS.filter(
  (l) => l.digraph,
).map((l) => l.letter);

const IGBO_ALPHABET_SUBJECT: StudySubject = {
  id: "igbo-alphabet",
  title: "The Ọnwụ Alphabet — The 36 Letters",
  ground: "Truth Library: igbo-language.md, the alphabet entry; the Onwu Committee's official orthography (1961)",
  intro:
    "The alphabet itself, letter by letter: 8 vowels and 28 consonants, nine " +
    "of them digraphs, the dotted letters standing as letters in their own " +
    "right. Settled by the Ọnwụ Committee in 1961, after a thirty-year " +
    "orthography controversy.",
  entries: [
    proven(
      "The Settlement of 1961",
      "Written Igbo uses 36 letters under the Ọnwụ orthography of 1961, the settlement of a thirty-year orthography controversy: 8 vowels and 28 consonants. The orthography has been used in government, schools, and publishing since.",
      "The Official Igbo Orthography as recommended by the Onwu Committee in 1961; Oraka (1983)",
    ),
    proven(
      "The Dotted Letters",
      "The dot below is a letter-maker, not a decoration: ị, ọ, ụ are separate letters from i, o, u, with their own sounds and their own places in the alphabet, and the dotted consonant ṅ completes the set. Drop the dot and you change the word: ụlọ is a house.",
      "The Official Igbo Orthography (1961); Oraka (1983)",
    ),
    proven(
      "The Nine Digraphs",
      "Nine of the 28 consonants are digraphs — ch, gb, gh, gw, kp, kw, nw, ny, sh — pairs of characters that count as single letters, each with its own sound and its own place in the alphabet.",
      "The Official Igbo Orthography (1961)",
    ),
    proven(
      "The Two Harmony Sets",
      "The vowels fall into two harmony sets — the light set a, ị, ọ, ụ and the heavy set e, i, o, u — and a simple word draws its vowels from one set, which is why the infinitive of a verb takes ị- or i- according to the verb's own vowels.",
      "The Official Igbo Orthography (1961); Oraka (1983)",
    ),
  ],
};

/* ------------------------------------------------------------------ */
/* THE TRUE SYMBOLS — the verified register of 15, each with its       */
/* proper use. Only the true symbols: what was checked and found not   */
/* his people's (Adinkra, veve, stock signs) stands named as excluded  */
/* in the closing entry, never as a symbol of the register.            */
/* ------------------------------------------------------------------ */

export interface StudySymbol {
  name: string;
  /** What the symbol is and carries. */
  meaning: string;
  /** How it is properly used. */
  use: string;
  /** Its standing exactly as the register holds it. */
  standing: string;
}

export const STUDY_SYMBOLS: readonly StudySymbol[] = [
  {
    name: "Chukwu — by Name and Symbol Only",
    meaning:
      "The Source, the Great Chi, the God who creates. He is not represented by any statue of human or animal likeness, and no face is ever drawn for him — in this area he stands by name, and by the marks of approach: nzu, kola, and the open space of prayer.",
    use: "Named first in prayer, before any lesser power is addressed; approached through the intermediaries he appointed — the earth, the alusi, the ancestors, and one's own chi.",
    standing: "PROVEN — no image of Chukwu stands in the record; the mark is the practice.",
  },
  {
    name: "Nsibidi — The Sign Writing",
    meaning:
      "The old ideographic sign-system of the Cross River ground: over 500 recorded signs carrying concepts, not sounds — law, treaties, court proceedings, memory — drawn on walls, pottery, textiles, calabashes, bodies, shrines, and gates.",
    use: "Signs are read as meaning, in any of the region's languages; the deeper signs were restricted to the Ekpe society's initiates, the public signs open and decorative.",
    standing: "PROVEN as a system of the Cross River; shared by Ejagham, Efik, Ibibio and Igbo — origin generally credited to the Ejagham, as the record states.",
  },
  {
    name: "Ikenga — The Right Hand",
    meaning:
      "The cult of a man's own right hand: personal achievement, strength, and honest success, carved as a horned figure. Not a god of nature — the shrine of effort itself.",
    use: "Kept by the man whose effort it honors, as his personal shrine; kola is broken for the Ikenga, and it is consecrated to the work of his hand.",
    standing: "PROVEN — documented across the ethnographic record.",
  },
  {
    name: "Uli — The Drawn Line",
    meaning:
      "The women's art of flowing drawn lines, once carried on bodies and walls — ephemeral by nature: the drawing fades, and is drawn again. What museums hold of uli is drawings on paper recording the designs, not the paintings themselves.",
    use: "Drawn on the body and the wall for ceremony and beauty; learned hand to hand among women, each design a line that lives by being redrawn.",
    standing: "PROVEN — documented in the ethnographic and museum record (the Thomas photographs; the Pitt Rivers drawings).",
  },
  {
    name: "Ofo — The Staff of Truth",
    meaning:
      "A sacred staff cut from the ofo tree: the physical seat of ancestral authority, truth, and justice. With ogu — innocence, the cleared conscience — it forms ofo na ogu, truth and innocence, the tradition's oath and its defense.",
    use: "Held by lineage heads and priests; prayers and judgments are spoken over it, oaths are sworn on it, and it stands as witness — a man who calls on ofo na ogu claims his hands are clean and the ancestors witness it.",
    standing: "PROVEN — a central institution of Igbo law and religion in the record.",
  },
  {
    name: "Ala — Crescent and Python",
    meaning:
      "The earth herself: mother of the dead, source of fertility, keeper of morality and law. Her signs in the register are the crescent moon and the royal python, eke, her creature and messenger.",
    use: "Her law is kept by keeping the ground clean: the offenses named nso Ala require her cleansing, judged by her priests in her name; the python is protected and unharmed, community after community.",
    standing: "The python stands PROVEN strong in the record; the crescent-and-python pairing is HELD ON OUR RECORD, as the register weighs it.",
  },
  {
    name: "Amadioha — The White Ram and Thunder",
    meaning:
      "Thunder and lightning, the swift judge: invoked in oaths, his strike read as judgment on hidden wrong. His color is red; his sign in the register is the white ram and thunder.",
    use: "Called on where truth must be forced into the open — in oaths and in judgment of hidden wrong, beside the security of the house.",
    standing: "HELD ON OUR RECORD — the register holds the white ram and thunder on our own scholarly ground and says plainly that web corroboration is thin.",
  },
  {
    name: "Anyanwu — The Sun",
    meaning: "The sun: light and sight, the eye that sees across the land.",
    use: "Named among the alusi as the power of light and seeing — the witness under which the day is worked.",
    standing: "PROVEN as an alusi of the sun in the record.",
  },
  {
    name: "Idemili — The Waters",
    meaning: "The waters: the great river power, named in the town that bears her name.",
    use: "Named among the alusi as the power of the waters, with her shrines and her town.",
    standing: "PROVEN as an alusi in the record.",
  },
  {
    name: "Agwu — Divination",
    meaning:
      "Patron of the dibia: divination, healing, and inspiration — brilliant and erratic as his gifts are.",
    use: "The dibia read the Afa oracle under his patronage, diagnosing spiritual and bodily disorder together and mediating between a client, his chi, his ancestors, and the alusi.",
    standing: "PROVEN as an alusi in the record.",
  },
  {
    name: "Nzu — The White Chalk",
    meaning: "White chalk: peace, purity, welcome, and protection — the mark of a clean approach.",
    use: "Drawn on the floor or the forearm, and offered in prayer; the record of the prayers carries titled men drawing eight nzu lines before the shrine, nontitled men four.",
    standing: "PROVEN — documented in the prayer record (Research in African Literatures 16.3, 1985, on Igbo prayers).",
  },
  {
    name: "Oji — The Kola Nut",
    meaning:
      "The kola nut, the covenant carried in the hand: “Onye wetara ọjị, wetara ndụ” — he who brings kola brings life. No serious talk stands before it.",
    use: "Broken and shared to open prayer and serious speech; Chukwu is named first over it, and the ancestors receive the first words. Its lobes are read: three for distinction, four for the ordinary blessing of the four market days, six for celebration.",
    standing: "PROVEN — among the greatest Igbo symbols in the record (Kanu, 2020): hospitality, goodwill, peace-making, dispute settlement, the link between human beings and the divine.",
  },
  {
    name: "Omu — The Young Palm Frond",
    meaning: "The young palm frond: fixed on land or on a thing, it marks it protected — do not touch.",
    use: "Set on ground or property to declare it under protection; what carries the omu is left alone.",
    standing: "MODERATE in the register — ritual use is documented in museum and university records; the protected-mark standing rests on our own record, stated as such.",
  },
  {
    name: "The Four Market Days — Eke, Orie, Afo, Nkwo",
    meaning:
      "The four-day week of the Igbo calendar: Eke, Orie, Afo, Nkwo — seven weeks to a month, thirteen months to the year. The days turn the markets, the meetings, and the rites.",
    use: "Time is kept by the cycle: each community's market day is its day in the four, and worship days ride the same wheel — Amadioha's day is the Afo day.",
    standing: "PROVEN — the four-day week is documented across the record.",
  },
  {
    name: "The Assent — Onye Kwe, Chi Ya Ekwe",
    meaning:
      "The bond in words: “Onye kwe, chi ya ekwe” — when a person says yes, his chi says yes. The will of the person and the assent of the chi move together; the bond is sworn on ofo na ogu, truth and innocence.",
    use: "Spoken as the house's assent — the word that seals an agreement, standing where a signature stands elsewhere.",
    standing: "PROVEN from the truth library — the proverb is the tradition's own statement of the chi doctrine (Achebe; Uchendu).",
  },
];

const SYMBOLS_SUBJECT: StudySubject = {
  id: "symbols",
  title: "The True Symbols — The Register of Fifteen",
  ground: "The verified symbol register (the Symbols of the Order), weighed 2026-12-14 against the truth library and the scholarly record",
  intro:
    "Only the true symbols, each with what it carries and how it is properly " +
    "used, and its standing written plain — proven, or held on our record " +
    "where the proof runs thinner. Chukwu stands first, by name and symbol " +
    "only. No face stands anywhere in this subject.",
  entries: [
    ...STUDY_SYMBOLS.map((s) => {
      const entry = proven(
        s.name,
        `${s.meaning} Proper use: ${s.use}`,
        `Standing: ${s.standing}`,
      );
      // The register's own middle standing rides on the entry: where
      // the register holds a symbol on our record (or weighs it
      // moderate), the entry is labeled HELD, never PROVEN.
      if (/(HELD ON OUR RECORD|^MODERATE)/.test(s.standing)) {
        entry.standing = "held";
      }
      return entry;
    }),
    proven(
      "What Is Not His People's — Checked and Excluded",
      "The register was weighed against what is not Igbo, and the exclusions stand on the record: Adinkra is Akan, of Ghana; the veve are Haitian Vodou; the hexagram claim rests on a personal blog; Isi Agu fashion marks, one-word social-media signs, and stock shop art carry no ancient grounding in the opened sources. None of them stands in this register.",
      "The symbols verdict of 2026-12-14, from the opened museum, university, and scholarly pages",
    ),
  ],
};

/* ------------------------------------------------------------------ */
/* ÌṢẸ̀ṢE — the Yoruba religion (yoruba-religion.md: 8 proven, 2 theory) */
/* ------------------------------------------------------------------ */

const YORUBA_RELIGION: StudySubject = {
  id: "yoruba-religion",
  title: "Ìṣẹ̀ṣe — The Yoruba Religion",
  ground: "Truth Library: yoruba-religion.md",
  intro:
    "The tradition: one supreme God and an administration of divinities, a " +
    "divination library carried in memory, the chosen head every person " +
    "carries, and the ancestors seated in the government of the living.",
  entries: [
    proven(
      "Olodumare / Olorun — The Supreme Being",
      "At the head of the system stands one supreme being: Olódùmarè, also called Ọlọ́run, Owner of the Sky. Olodumare is the creator and final authority, remote from daily cult — he has no temples, no priesthood, and no images of his own — and the orishas administer the world under him. The scholarly literature documents this as a working monotheism with a delegated administration, sometimes described as “diffused monotheism.”",
      "Idowu, Olódùmarè: God in Yoruba Belief (1962); Mbiti, African Religions and Philosophy (1969)",
      "The system is not a crowd of gods competing. It is one God, and an administration.",
    ),
    proven(
      "The Orishas — The Administration, by Name and Domain",
      "The òrìṣà are the divinities through whom Olodumare's government reaches human life; Ilé-Ifẹ̀ is called the city of 401 divinities. The most widely served: Ọ̀rúnmìlà, wisdom and divination, keeper of the Ifá corpus; Èṣù (Eshu), the messenger and enforcer of sacrifice, keeper of crossroads — neither devil nor evil, and rendered “Satan” in the Yoruba Bible by a documented mission mistranslation; Ṣàngó, thunder and kingship, deified king of Oyo; Ògún, iron, war, and the road cleared by the blade; Ọ̀ṣun, fresh water, fertility, and diplomacy; Ọbàtálá, the sculptor charged with forming human bodies, purity and moral clarity; Yemọja, mother of the orishas, the great waters; Ọya, winds, storms, and the gateway of the cemetery.",
      "Idowu (1962); Bascom, The Yoruba of Southwestern Nigeria (1969); Drewal, Pemberton & Abiodun, Yoruba: Nine Centuries of African Art and Thought (1989)",
      "Each orisha is a jurisdiction: iron, thunder, river, road. The religion maps the whole of life into governed domains.",
    ),
    proven(
      "Ifá Divination and the Odù Corpus",
      "Ifá is the divination system of Ọ̀rúnmìlà, worked by priests called babaláwo, father of secrets. The diviner casts palm nuts or the divining chain to land on one of 256 signs, the odù — 16 principal odù and 240 in combination — and each odù carries a body of memorized verses: poems, myths, histories, medical and legal knowledge, from which the priest recites the verses that speak to the client's case and prescribes the sacrifice that answers it. The corpus is one of the largest oral libraries in the world, held in trained memory; a fully trained babalawo commands verses by the thousands, and training runs for years, traditionally a decade or more. UNESCO proclaimed Ifá a Masterpiece of the Oral and Intangible Heritage of Humanity in 2005 and inscribed it on the Representative List in 2008.",
      "UNESCO, “Ifa divination system,” element 00146; Abimbola, Ifá: An Exposition of Ifá Literary Corpus (1976); Bascom, Ifa Divination (1969)",
      "Ifá is a library that walks: an indexed knowledge system — sign, verse, precedent, remedy — carried in memory centuries before the region printed books.",
    ),
    proven(
      "Ori — The Personal Divinity",
      "Every person carries an orí — literally the physical head, and in belief the inner head: the personal divinity chosen, in the tradition's teaching, before birth, which holds the person's destiny. The teaching holds that a person kneels in the house of Àjàlá, the potter of heads, and chooses an orí — well or badly — and that no orisha can bless a person whose orí does not assent: “no divinity blesses a man without the consent of his orí.” Orí is therefore worshipped directly, with its own shrine form, ilé orí, the house of the head.",
      "Abimbola (1976), on the orí verses; Idowu (1962)",
      "In this system destiny is not imposed from outside. It is chosen, carried on one's own head, and negotiated with for life.",
    ),
    proven(
      "Àṣẹ (Ase) — The Power to Make Things Happen",
      "Àṣẹ is the life-force and authority that flows from Olodumare through the orishas, ancestors, kings, elders, and spoken word into the world — the power-to-make-things-happen. It is invoked at the close of prayer, accumulated in sacred objects and shrines, and carried in speech: the word of a person of àṣẹ effects what it says.",
      "Thompson, Flash of the Spirit (1983); Abimbola (1976)",
      "Àṣẹ is why speech matters in this tradition: the word is not description, it is an instrument.",
    ),
    proven(
      "Egungun — The Ancestors, Present",
      "Ẹgúngún is the collective cult of the ancestors: the dead return in festival, embodied in layered cloth masquerades that whirl, bless, admonish, and judge the community in the voice of the lineage. The masquerade is not a costume of an ancestor; in the belief of the tradition, the ancestor is present. The related Gẹlẹdẹ spectacle — honoring the spiritual power of women, “the mothers” — was inscribed by UNESCO on the Representative List in 2008.",
      "Drewal & Drewal, Gelede (1983); UNESCO, “Oral heritage of Gelede” (2008); Bascom (1969)",
      "In this system the dead are not gone. They are a seated branch of the government of the living, and they attend in person.",
    ),
    proven(
      "Priesthood and the Ritual Calendar",
      "Each orisha has its priesthood, shrines, taboos, emblem foods, colors, drum rhythms, and festival days; the traditional Yoruba week was four days, each day sacred to particular orishas, and the year turns on town festivals — the Ọ̀ṣun-Òṣogbo festival at the sacred grove of Ọ̀ṣun in Osogbo (a UNESCO World Heritage Site since 2005), the Ṣàngó festival at Oyo, Egungun festivals, and the annual Ifá festival.",
      "UNESCO World Heritage Centre, “Osun-Osogbo Sacred Grove” (2005); Bascom (1969); Drewal, Pemberton & Abiodun (1989)",
      "Time itself is administered in this religion: the calendar assigns every day an owner.",
    ),
    proven(
      "Ilé-Ifẹ̀ and the Archaeological Record",
      "Ilé-Ifẹ̀ is the sacred city of the tradition — the place of creation in Yoruba teaching and the seat of the Ọọ̀ni, its king. Its naturalistic bronze and terracotta heads, dated by archaeology to roughly the 12th–15th centuries, are among the masterworks of world art. Leo Frobenius, who saw the heads in 1910, refused to credit them to Africans and assigned them to a lost Greek colony — a documented error of the colonial era, corrected by later archaeology (Willett, 1967). The Ọ̀yọ́ empire that followed is documented in Samuel Johnson's The History of the Yorubas (1921).",
      "Willett, Ife in the History of West African Sculpture (1967); Johnson, The History of the Yorubas (1921)",
      "The religion's homeland holds its own proof: a sacred city whose eight-hundred-year-old bronze heads needed no foreign maker.",
    ),
    theory(
      "Oduduwa's Migration from the East as Literal History — THEORY",
      "Yoruba tradition, recorded by Johnson (1921), tells that Oduduwa — ancestor of the crowned Yoruba kings — came from the East (in some tellings, Mecca; in others, the direction of Egypt or the Sudan) to found Ilé-Ifẹ̀. Standing: the tradition is documented; the migration as a historical event is not established by archaeology or linguistics, and modern scholarship treats the eastern origin largely as a charter tradition of kingship.",
      "yoruba-religion.md, THEORY section",
    ),
    theory(
      "Frobenius's Atlantis — THEORY",
      "Leo Frobenius proposed (1913) that Yoruba civilization derived from a sunken Atlantic colony related to the Etruscans and Greeks, reading the orisha Olokun as a Poseidon figure. Standing: rejected by subsequent scholarship and archaeology; filed because the claim shaped a century of argument and because its rejection is part of the record.",
      "yoruba-religion.md, THEORY section; Frobenius, The Voice of Africa (1913)",
    ),
  ],
};

/* ------------------------------------------------------------------ */
/* THE YORUBA LANGUAGE (yoruba-language.md: 7 proven, 2 theory)       */
/* ------------------------------------------------------------------ */

const YORUBA_LANGUAGE: StudySubject = {
  id: "yoruba-language",
  title: "The Yoruba Language — Èdè Yorùbá",
  ground: "Truth Library: yoruba-language.md",
  intro:
    "A Niger-Congo language of three tones and an isolating structure, " +
    "written first in Ajami and then in the Latin hand Crowther founded, " +
    "carrying its law in proverbs and its record in a dictionary tradition " +
    "two centuries deep.",
  entries: [
    proven(
      "Classification — A Niger-Congo Language",
      "Yoruba belongs to the Yoruboid branch of the Benue-Congo group inside the Niger-Congo family — the largest language family in Africa by number of languages. Its closest relatives are Itsekiri and the Igala languages of Nigeria's middle belt. No mainstream classification places Yoruba in the Afroasiatic family, the family of ancient Egyptian.",
      "Greenberg (1963); Ethnologue, Yoruba entry",
      "Yoruba's family tree is African and western. Its documented kin are the languages around it — Igbo, Ewe, Edo, Nupe — not the languages of the Nile.",
    ),
    proven(
      "The Tonal System — Three Tones Carry Meaning",
      "Yoruba is a tonal language with three level tones — high, mid (unmarked), and low — written with diacritics in the standard orthography. Tone is part of a word's identity: the classic textbook set is oko — with different tone patterns the same letters give “hoe,” “vehicle/car,” “husband,” and “spear/stone.”",
      "Crowther, A Grammar of the Yoruba Language (1852); Bamgbose, A Grammar of Yoruba (1966)",
      "In Yoruba, melody is grammar. A learner who ignores tone is not speaking the language badly — he is saying different words.",
    ),
    proven(
      "Structure — How the Language Is Built",
      "Yoruba is an isolating language: words do not change shape for tense or number the way English words do. Meaning is carried by word order (subject–verb–object), by separate small words, and by tone. Verbs split around their objects, vowels are seven in number with nasal counterparts, and the syllable is open — words do not end in consonant clusters.",
      "Bamgbose (1966); Rowlands, Teach Yourself Yoruba (1969)",
      "The structure is economical: a small set of forms, combined precisely, with tone doing work that other languages give to endings.",
    ),
    proven(
      "The Written Tradition — Ajami, Then Crowther",
      "Yoruba was written in Ajami — the Arabic script adapted to African languages — by Muslim scholars in Yorubaland, with surviving manuscripts documented from the 19th century. The Latin-script tradition was founded by Samuel Ajayi Crowther (c. 1809–1891), a Yoruba man who had been enslaved, liberated, and educated in Sierra Leone: his Vocabulary of the Yoruba Language appeared in 1843 and his Grammar in 1852. Crowther later led the translation of the Bible into Yoruba, completed in the 1880s — the book that fixed the standard written form — and became the first African Anglican bishop (consecrated 1864).",
      "Crowther, Vocabulary (1843) and Grammar (1852); standard biographical record",
      "The written language has two roots — an Islamic scholarly hand and a liberated man's dictionary — and both are Yoruba hands.",
    ),
    proven(
      "Core Vocabulary and Greetings",
      "The working core a learner meets first, with tone marks as the standard orthography gives them: Ẹ n lẹ́ — hello (respectful); Káàbọ̀ — welcome; Káárọ̀ — good morning; Káàsán — good afternoon; Káalẹ́ — good evening; Ó dára — it is good; Ẹ ṣé — thank you (respectful); Bẹ́ẹ̀ ni — yes; Rárá — no; omi — water; ilé — house/home; ọmọ — child; ìyá — mother; bàbá — father; ẹbí — family. Aláàfíà — peace, health, well-being — is a loanword from Arabic, carried in with Islam. Greeting is work-specific in Yoruba custom: one greets a person at a task with a form fitted to the task — ẹ kú iṣẹ́, well done at the work.",
      "Crowther, Dictionary of the Yoruba Language (1843/1852 tradition); Abraham, Dictionary of Modern Yoruba (1958)",
      "The greeting system itself is a record — respect, work, and peace are the first words the language teaches.",
    ),
    proven(
      "Proverbs (Òwe) — Knowledge in Carried Form",
      "The proverb — òwe — is a formal knowledge form in Yoruba culture: compressed statements of law, ethics, and experience, quoted by elders and orators to settle arguments and teach. The culture states the principle itself in a proverb: “Òwe l'ẹṣin ọ̀rọ̀; bí ọ̀rọ̀ bá sọnù, òwe ni a fi ń wá a” — a proverb is the horse of speech; when speech is lost, the proverb is used to find it. Documented collections run to thousands: Owomoyela's Yoruba Proverbs (2005) catalogues and translates over 5,000.",
      "Owomoyela, Yoruba Proverbs (2005); Delano, Owe L'Esin Oro (1937)",
      "Before the dictionary, there was the proverb. Yoruba knowledge was built to be carried in memory and spoken at the right moment.",
    ),
    proven(
      "Speakers and Ground",
      "Yoruba is spoken across southwestern Nigeria (Lagos, Oyo, Ogun, Osun, Ondo, Ekiti, and parts of Kwara and Kogi), in the Republic of Benin and Togo, and in diaspora communities worldwide. Ethnologue (2026 edition) counts about 53 million speakers in total — roughly 48 million first-language and 5 million second-language.",
      "Ethnologue, 2026 edition, Yoruba entry",
      "By first-language speakers, Yoruba is one of the largest indigenous languages of Africa, and the most widely carried African language in the Americas' ritual traditions.",
    ),
    theory(
      "Yoruba as a Direct Descendant of Ancient Egyptian — THEORY",
      "Claimed in popular and Afrocentric writing by comparing word lists. Standing: rejected by mainstream historical linguistics — Yoruba is demonstrated Niger-Congo by the comparative method, and no regular sound correspondences linking it to Egyptian (Afroasiatic) have been produced.",
      "yoruba-language.md, THEORY section",
    ),
    theory(
      "A Single “Oldest Language” Claim — THEORY",
      "Yoruba is sometimes promoted in popular writing as one of the world's oldest languages. Standing: every living language descends through the same depth of time; no metric ranks Yoruba uniquely, and the claim is not a scholarly one.",
      "yoruba-language.md, THEORY section",
    ),
  ],
};

/* ------------------------------------------------------------------ */
/* THE YORUBA LEARNING PATH (yoruba-learning-path.md: 7 proven,        */
/* 1 theory)                                                           */
/* ------------------------------------------------------------------ */

const YORUBA_LEARNING_PATH: StudySubject = {
  id: "yoruba-learning-path",
  title: "The Yoruba Learning Path — Ọ̀nà Ẹ̀kọ́",
  ground: "Truth Library: yoruba-learning-path.md",
  intro:
    "The staged road for an adult learner: tones first, because tone is " +
    "meaning; greetings early, because the greeting system is the culture's " +
    "front door; proverbs as the middle road; Ifá verse last, as " +
    "appreciation of a great oral literature — not as initiation.",
  entries: [
    proven(
      "Stage 0 — Sounds and Tones First",
      "Before vocabulary, the ear. Yoruba has three level tones — high, mid, low — and tone is part of a word's identity: the standard teaching set oko gives “hoe,” “vehicle/car,” “husband,” and “spear/stone” as the tone pattern moves. The learner drills minimal sets until the three tones are heard as plainly as consonants. Milestone: hear and reproduce the oko set and twenty like it without guessing.",
      "Crowther (1852); Bamgbose (1966); Schleicher, Colloquial Yoruba (2008)",
      "An English ear treats pitch as emphasis. In Yoruba pitch is spelling. Stage 0 retrains the ear before bad habits set.",
    ),
    proven(
      "Stage 1 — The Alphabet and the Written Form",
      "Yoruba is written in a Latin alphabet of 25 letters: 18 consonants (including the digraph gb, one sound and one letter) and 7 vowels — a, e, ẹ, i, o, ọ, u. The dot below makes ẹ and ọ separate letters from e and o, exactly as in Igbo; the letter ṣ sounds “sh.” Tone marks ride on the vowels. Milestone: read a fully marked paragraph aloud, dots and tones honored, without translating — sound before sense.",
      "Bamgbose (1966); Mosadomi, Yorùbá Yé Mi (COERLL, University of Texas at Austin, 2012)",
      "Yoruba spelling is honest: what is written is what is said, dots, tones, and all.",
    ),
    proven(
      "Stage 2 — Greetings and the Respect System",
      "The working core: Ẹ n lẹ́ (hello, respectful), Káàbọ̀ (welcome), Káárọ̀ / Káàsán / Káalẹ́ (morning / afternoon / evening), Ẹ ṣé (thank you, respectful), Bẹ́ẹ̀ ni (yes), Rárá (no), and the task greetings — ẹ kú iṣẹ́, well done at the work. Greeting is not decoration in Yoruba custom: elders are greeted first, respect forms are obligatory, and a greeting skipped is a statement made. Milestone: open and close a day in the respectful register, tones clean.",
      "Abraham, Dictionary of Modern Yoruba (1958); Mosadomi (2012), chapter 1, “Greetings”",
      "Stage 2 is where the language stops being a subject and becomes conduct.",
    ),
    proven(
      "Stage 3 — Sentences: The Grammar Road",
      "Yoruba builds sentences subject–verb–object, carries tense and aspect in small separate words, and splits its verbs around their objects. This stage is worked through a real course: Mosadomi's Yorùbá Yé Mi (2012), free online through the University of Texas at Austin's COERLL; Schleicher's Jẹ́ K'Á Sọ Yorùbá (Yale, 1993) for speaking and Jẹ́ K'Á Ka Yorùbá (Yale, 1998) for reading; her Colloquial Yoruba (Routledge, 2008) as the self-study course with audio; and the U.S. Foreign Service Institute's Yoruba Basic Course, now public domain. Milestone: hold a five-minute conversation on family, work, and the day.",
      "Mosadomi (2012); Schleicher (1993, 1998, 2008); University of Texas at Austin, Beginning Yoruba syllabus",
      "Grammar in an isolating language is architecture, not conjugation: few moving parts, placed exactly.",
    ),
    proven(
      "Stage 4 — Proverbs (Òwe): The Language's Law Library",
      "With sentences standing, the learner enters the proverb stock — the form in which Yoruba carries law, ethics, and experience. Two anchors: “Òwe l'ẹṣin ọ̀rọ̀” — a proverb is the horse of speech — and “Ìwà l'ẹwà” — character is beauty — the root of the ọmọlúàbí ideal, the person of good character the whole system aims to raise. Owomoyela's Yoruba Proverbs (2005) catalogues over 5,000. Milestone: know fifty proverbs cold — text, tone, translation, and the situation each one is spoken into.",
      "Owomoyela (2005); Delano (1937); Abimbola (1976), on ìwà and the ọmọlúàbí ideal",
      "A man who speaks Yoruba without proverbs speaks it thin. The proverbs are where the language keeps its judgment.",
    ),
    proven(
      "Stage 5 — Ifá Verse: Appreciation of the Great Corpus",
      "The summit of Yoruba verbal art is the Ifá corpus: 256 Odù, each carrying a body of verses memorized by babalawo across years of training, and inscribed by UNESCO on its Representative List (proclaimed 2005, inscribed 2008). The learner's road here is appreciation: read one Odù's verses in translation with the Yoruba beside them. The boundary is stated plainly: divination itself is initiated, priestly practice — this stage reads the literature; it does not perform the rite, and no book confers the priesthood.",
      "Abimbola (1976); Bascom (1969); UNESCO, “Ifa divination system,” element 00146",
      "Ifá is the proof of the whole path: a library with no shelves, carried entire in trained memory.",
    ),
    proven(
      "The Institutions and the Honest Measure of Time",
      "Yoruba is taught at named universities with real programs — the University of Texas at Austin, Indiana University, the University of Wisconsin–Madison, and the University of Florida. The honest measure: the U.S. Foreign Service Institute schedules Yoruba among its long-course languages — roughly 44 weeks of full-time study to working proficiency for an English speaker — because tone must be trained into the ear, not read off a page. An adult studying an hour a day should expect greetings in weeks, conversation in months, proverbs in a year of steady work, and the corpus as a life's reading.",
      "University of Texas at Austin (COERLL) and University of Wisconsin–Madison (NALRC) program records; U.S. Foreign Service Institute planning figures; Crowther (1843, 1852); Abraham (1958)",
      "The path is long because the language is deep. Walk it in stages, and let each milestone be real before the next is claimed.",
    ),
    theory(
      "Fluency in Weeks by App or Shortcut — THEORY",
      "Language apps and courses marketed to the diaspora sometimes promise conversational Yoruba in days or weeks. Standing: no evidence supports the promise for a tonal language learned by an adult without speakers around him; the documented planning figure of the field's own teaching institutions is roughly 44 weeks of full-time study to working proficiency. Apps can drill vocabulary; they do not install an ear.",
      "yoruba-learning-path.md, THEORY section",
    ),
  ],
};

/* ------------------------------------------------------------------ */
/* THE SWAHILI LANGUAGE (swahili-language.md: 6 proven, 1 theory)     */
/* ------------------------------------------------------------------ */

const SWAHILI_LANGUAGE: StudySubject = {
  id: "swahili-language",
  title: "The Swahili Language — Kiswahili",
  ground: "Truth Library: swahili-language.md",
  intro:
    "The bridge language of East and Central Africa — Bantu in its bones, " +
    "carrying an Arabic layer from a thousand years of Indian Ocean trade, " +
    "and fitted, layer by layer, with the words of every partner the coast " +
    "dealt with.",
  entries: [
    proven(
      "A Bantu Language — The Noun-Class Engine",
      "Swahili is a Bantu language of the Niger-Congo family, of the Sabaki group of Northeast Coast Bantu languages. Like other Bantu languages it runs on a noun-class system: nouns fall into classes marked by prefixes, and the prefix echoes through the whole sentence — verb, adjective, and pronoun all agree. Mtoto mmoja anasoma — one child reads; watoto wawili wanasoma — two children read: m-/wa- (persons), and the agreement moves with the class.",
      "Nurse & Hinnebusch, Swahili and Sabaki: A Linguistic History (1993); Ashton, Swahili Grammar (1944)",
      "The engine of Swahili is African and Bantu. Whatever words the language later borrowed were fitted into this engine — they did not replace it.",
    ),
    proven(
      "The Arabic Loanword Layer",
      "Centuries of trade and Islam brought a large Arabic vocabulary into Swahili, concentrated in religion, law, trade, seafaring, and abstract terms: dini (religion), sheria (law), biashara (trade), hesabu (arithmetic/account), safari (journey), dunia (world), imani (faith). Persian, Indian, Portuguese, German, and English layers followed — meza, table, from Portuguese mesa; shule, school, from German Schule.",
      "TUKI, Kamusi ya Kiswahili Sanifu; Krumm, Words of Oriental Origin in Swahili (1940)",
      "The loanwords are a trade ledger written into speech: each layer names a partner the coast dealt with, in the order it dealt with them.",
    ),
    proven(
      "Spread — The Trade Language of a Continent's East",
      "Swahili grew from the coastal city-states and spread inland along the caravan routes of the 18th and 19th centuries — to the Great Lakes and into the Congo basin — then through colonial administration, mission schools, and post-colonial nation-building, above all in Tanzania under Julius Nyerere, who made Swahili the language of national unity and translated Shakespeare into it.",
      "Nurse & Hinnebusch (1993); Whiteley, Swahili: The Rise of a National Language (1969)",
      "Swahili is proof of what a trade language can become: a nation's mother tongue by adoption, spoken by far more people as a second language than as a first.",
    ),
    proven(
      "The Written Tradition — Arabic Script, Then Latin",
      "Swahili was written for centuries in the Arabic script (Swahili Ajami), producing a documented manuscript tradition of epic and religious poetry — the utendi form. The best-known early poem, the Utendi wa Tambuka (the Epic of Heraklios) by Mwengo bin Athumani, is dated 1728 and is among the earliest dated Swahili manuscripts. In the 19th and 20th centuries missionaries and colonial scholars standardized a Latin-script orthography based largely on the Zanzibar dialect (Kiunguja), which became the standard language.",
      "Knappert, Four Centuries of Swahili Verse (1979); Nurse & Hinnebusch (1993)",
      "Swahili was a written, literary language in Arabic letters long before it was printed in Latin ones.",
    ),
    proven(
      "Core Vocabulary and Greetings",
      "The working core, in the standard Latin orthography: Jambo — hello (the visitor's greeting); Hujambo — hello (to one person); Habari — “news?” — the everyday greeting, answered nzuri (good); Karibu — welcome; Asante — thank you; Kweli — truth/true; amani — peace (Arabic loan); uhuru — freedom; maji — water; nyumba — house; mtoto — child; mama — mother; baba — father; ndugu — sibling/relative/comrade. Hakuna matata — “there is no difficulty” — is a genuine Swahili phrase, made world-famous by film, but not an everyday motto in the homeland. Pole pole — slowly, gently — the climber's rule on Kilimanjaro and a working philosophy in two words.",
      "TUKI, Kamusi ya Kiswahili Sanifu; Ashton (1944)",
      "The first words of Swahili are a port's words: news, welcome, thanks, peace.",
    ),
    proven(
      "Place Today — Official Standing and Speaker Counts",
      "Swahili is a national and official language of Tanzania, an official language of Kenya and Uganda, and one of the official languages of the Democratic Republic of Congo; it is a working language of the African Union and the official language of the East African Community. In 2021 UNESCO proclaimed 7 July as World Kiswahili Language Day. Ethnologue (2026 edition) counts about 95 million speakers in total — roughly 4 million first-language and 91 million second-language; the United Nations has used a higher figure, over 200 million, and both are estimates.",
      "Ethnologue, 2026 edition, Swahili entry; UNESCO, World Kiswahili Language Day proclamation (2021)",
      "By second-language reach, Swahili is the largest bridge language Africa built for itself.",
    ),
    theory(
      "Swahili as a Persian Creation — THEORY",
      "The Swahili coast's own chronicles tell of Shirazi princes from Persia founding the city-states, and popular accounts sometimes make the language itself a Persian or Arab invention. Standing: the linguistics are settled against it — Swahili's grammar, sound system, and core vocabulary are Bantu, demonstrated by Nurse & Hinnebusch (1993); the Shirazi tradition is a documented tradition, treated by historians as a legitimating genealogy of ruling houses, not as the origin of the language.",
      "swahili-language.md, THEORY section",
    ),
  ],
};

/* ------------------------------------------------------------------ */
/* THE SWAHILI WORLD (swahili-world.md: 7 proven, 1 theory)           */
/* ------------------------------------------------------------------ */

const SWAHILI_WORLD: StudySubject = {
  id: "swahili-world",
  title: "The Swahili World — The Coast City-States",
  ground: "Truth Library: swahili-world.md",
  intro:
    "A civilization of stone towns facing the Indian Ocean: African in " +
    "population and language, Muslim in faith, and plugged into a trade " +
    "system that reached Arabia, Persia, India, and China.",
  entries: [
    proven(
      "The Early Record — The Periplus and Rhapta",
      "The coast enters written history in the Periplus of the Erythraean Sea, a Greek merchant's handbook of about the 1st century CE, which describes trade down the East African coast to a market called Rhapta — “sewn boats” country, trading ivory and tortoiseshell — the earliest written notice of the Swahili coast's trade. Archaeology fills the centuries after: coastal sites show local Iron Age communities in growing contact with the Indian Ocean world.",
      "Periplus of the Erythraean Sea (trans. Casson, 1989); Horton & Middleton, The Swahili (2000)",
      "The coast was in the world trade system two thousand years ago — as African traders at African ports, from the first page of the record.",
    ),
    proven(
      "The City-States — Kilwa, Mombasa, Zanzibar",
      "By the 12th–15th centuries the coast held a chain of independent stone-built city-states, each under its own sultan or king: Mogadishu, Lamu, Malindi, Mombasa, Zanzibar, Kilwa, Sofala. Kilwa Kisiwani was the greatest of them — controlling the gold trade from Sofala and building the Great Mosque, the largest mosque in sub-Saharan Africa of its age, and the palace of Husuni Kubwa. Ibn Battuta, who visited in 1331, called Kilwa one of the most beautiful and well-constructed cities in the world. Kilwa and Songo Mnara are UNESCO World Heritage Sites (inscribed 1981).",
      "Ibn Battuta, Riḥla; Freeman-Grenville, The Medieval History of the Coast of Tanganyika (1962); UNESCO (1981)",
      "These were not trading posts of foreign empires. They were African states that ran an ocean.",
    ),
    proven(
      "Islam's Arrival — The Swahili Muslim Tradition",
      "Islam reached the coast by trade and settlement from roughly the 8th century onward and was the faith of the city-states by their stone-building age: mosques stand in the earliest levels of the great towns (the Kizimkazi mosque inscription is dated 1107 CE), the sultans ruled as Muslim kings, and Swahili religious poetry in Arabic script became a literary tradition of its own. The faith the coast took was shaped at the coast — Sunni, of the Shafi'i school dominant on the western Indian Ocean rim.",
      "Horton & Middleton (2000); Freeman-Grenville (1962); Knappert (1979)",
      "On this coast, Islam was not an import that erased a people. It was a faith a people took and made their own.",
    ),
    proven(
      "The Trade — Arabia, Persia, India, China",
      "The monsoon winds ran the system: sail south on the winter monsoon, home on the summer one. The coast exported gold (from the Zimbabwe plateau via Sofala), ivory, ambergris, leopard skins, timber, and — in its darkest chapter, growing to dominance in the 18th and 19th centuries — enslaved people. It imported ceramics, glass, cloth, and beads: Chinese celadon and porcelain are documented in excavation at Kilwa and Great Zimbabwe. In 1417–1419 the Chinese admiral Zheng He's fleets reached the coast — Malindi is named in the Chinese record — and a giraffe from Malindi reached the Ming court in 1414.",
      "Horton & Middleton (2000); Duyvendak (1938) and the Ming record tradition; Pearson, Port Cities and Intruders (1998)",
      "The Indian Ocean was a single trading world centuries before Europeans entered it, and the Swahili coast was one of its load-bearing shores.",
    ),
    proven(
      "The Bantu Heart — What the Loanwords Sit On",
      "Under the Arabic and Persian layers of vocabulary, the Swahili world was African in its demography and its foundations: the language is Bantu, the farming and fishing base of the towns was the coast's own, the clan and town institutions grew from Northeast Coast Bantu society, and archaeologists have shown the stone towns grew out of the coast's own earlier settlements rather than being founded as foreign colonies.",
      "Horton & Middleton (2000); Kusimba, The Rise and Fall of Swahili States (1999); Nurse & Hinnebusch (1993)",
      "The Swahili are not Arabs who came to Africa, nor Africans dressed as Arabs. They are an African people who built a civilization facing the sea — the loanwords are the trade, the grammar is the blood.",
    ),
    proven(
      "The Portuguese Break — 1498 and After",
      "Vasco da Gama reached the coast in 1498, and Portugal spent the next two centuries trying to seize the system by force: Kilwa sacked (1505), Mombasa held by Fort Jesus (built 1593–96). The record of the resistance is equally documented — Mombasa's repeated revolts, the alliance of coast cities with Ottoman and later Omani sea power, and the final expulsion of the Portuguese from the coast north of Mozambique by 1698, with the fall of Fort Jesus after a three-year siege (1696–98). Omani rule followed, and in the 19th century Sultan Seyyid Said moved his capital to Zanzibar, making the island the entrepôt of the western Indian Ocean.",
      "Pearson (1998); Freeman-Grenville (1962); UNESCO, “Fort Jesus, Mombasa” (2011)",
      "The system could be wounded by sea power, but the coast outlasted the empire that came to take it.",
    ),
    proven(
      "The Wider African World — Documented Connections",
      "The coast's documented cross-references run where the trade ran: inland to the Great Lakes kingdoms and the Zimbabwe plateau, and across the ocean world of Islam to Cairo and Mecca — Swahili scholars and pilgrims traveled the same routes as the goods, and the coast's Shafi'i scholarship sat inside the wider Indian Ocean scholarly network that included Egypt's al-Azhar. For Egypt specifically, the honest statement is the same as in the cross-reference record: the documented connection is the shared Islamic world and its trade and scholarship — a road, maintained for centuries — not a common origin.",
      "Horton & Middleton (2000); Kusimba (1999); Pearson (1998)",
      "The coast's web reached the whole eastern half of Africa and half of Asia. It needs no invented genealogy to be vast.",
    ),
    theory(
      "The Shirazi Foundation as Literal History — THEORY",
      "The Kilwa Chronicle and other coast traditions tell that Persian princes from Shiraz sailed to the coast and founded the city-states, and many Swahili families keep Shirazi descent. Standing: the tradition is documented in the chronicles themselves; as literal history it is not sustained — archaeology shows the stone towns growing from local African settlement, and historians treat the Shirazi story as a legitimating genealogy that tied ruling houses to the prestige of the Islamic heartlands. Some Persian and Arab settlement and admixture is real and documented; the prince-foundation as the origin of the civilization is theory.",
      "swahili-world.md, THEORY section",
    ),
  ],
};

/* ------------------------------------------------------------------ */
/* EGYPT CROSS-REFERENCES — the study record only, labeled as the      */
/* file labels it. This subject is the record of what is documented    */
/* and what is rejected; it presents no Egyptian seat, figure, or      */
/* doctrine of the house. (egypt-cross-references.md: 6 proven —       */
/* including documented rejections filed as proven — 3 theory.)        */
/* ------------------------------------------------------------------ */

const EGYPT_CROSS_REFERENCES: StudySubject = {
  id: "egypt-cross-references",
  title: "Egypt Cross-References — The Study Record",
  ground: "Truth Library: egypt-cross-references.md",
  intro:
    "The careful record, kept apart: what connection between West African " +
    "practice and ancient Egypt is actually documented — and what is claimed " +
    "but not proven. A rejected claim's rejection is itself a proven fact, " +
    "and it is filed as one. This subject is study record only.",
  entries: [
    proven(
      "The Language Families Do Not Meet — The Mainstream Standing",
      "In the standard classification of African languages (Greenberg, 1963, and all mainstream revisions since), Yoruba is Niger-Congo and ancient Egyptian is Afroasiatic. The comparative method — which establishes kinship only by regular, systematic sound correspondences across whole vocabularies — has produced no demonstrated genealogical link between Yoruba and Egyptian. Word-list resemblances assembled by non-linguists do not meet that test: with thousands of words on each side, chance resemblances are guaranteed, and resemblance is not descent.",
      "Greenberg (1963); Campbell & Poser, Language Classification: History and Method (2008)",
      "Whatever connects Yorubaland and Egypt, the languages as classified do not document a common origin. Any honest cross-reference starts there.",
    ),
    proven(
      "The Sahel Road — Documented Contact Between West Africa and the North",
      "Contact between West Africa and the Mediterranean/Nilotic north is documented — by road, not by origin. Trans-Saharan caravan routes linked the Niger bend to North Africa for well over a thousand years: gold, salt, and later manuscripts moved along them. The record is written by travelers who walked it: al-Bakri (c. 1068, describing the Ghana Empire), Mansa Musa's pilgrimage caravan through Cairo in 1324, recorded by the Egyptian official al-Umari from Cairo testimony, and Ibn Battuta's account of the Mali Empire (1352–53). Songhai's Askia Muhammad drew scholars from the wider Islamic world, and Timbuktu's libraries held books bought in Cairo's markets.",
      "Al-Umari, Masālik al-abṣār; Ibn Battuta, Riḥla; Levtzion & Hopkins, Corpus of Early Arabic Sources for West African History (1981)",
      "This is the strongest documented Egypt–West Africa connection in the set: not a shared origin, but a shared road — gold going north, books and faith coming south, for centuries.",
    ),
    proven(
      "Nok and the Early Sahel — Indigenous Development, Documented",
      "The Nok culture of Nigeria's Jos Plateau produced terracotta sculpture and some of sub-Saharan Africa's earliest documented iron smelting, dated to roughly the middle centuries of the first millennium BCE onward (Nok terracottas are conventionally dated c. 900 BCE – 200 CE). Claims occasionally attach Nok to Egypt; the archaeological literature does not — Nok's development is treated as indigenous, and no Egyptian artifact trail leads to the Jos Plateau.",
      "Breunig (ed.), Nok: African Sculpture in Archaeological Context (2013); Fagg, Nok Terracottas (1977)",
      "West African civilization has documented roots of its own, older than any proposed import. The record does not need Egypt to explain Nok.",
    ),
    proven(
      "Frobenius at Ife — A Claim Made, and Its Documented Rejection",
      "In 1910 the German ethnographer Leo Frobenius found the bronze and terracotta heads of Ilé-Ifẹ̀ and — unwilling to credit them to Yoruba makers — announced that Ife was the remains of a colony of the lost Atlantis, its gods Greek in origin. The claim was published in The Voice of Africa (1913) and widely repeated in Europe. It was then dismantled piece by piece: later excavation and dating (Willett, 1967) established the heads as Yoruba work of the 12th–15th centuries, in an indigenous sequence of terracotta and bronze casting whose lost-wax tradition continues at Benin City and Igun Street to this day. The rejection is the proven part: Ife art is Yoruba art.",
      "Frobenius, The Voice of Africa (1913); Willett (1967)",
      "The Ife–Egypt/Atlantis theories began as a refusal to see African work as African. Knowing who first proposed a cross-reference — and why — is part of judging it.",
    ),
    proven(
      "Cheikh Anta Diop — The Comparisons and Their Scholarly Standing",
      "The Senegalese scholar Cheikh Anta Diop (1923–1986) argued that ancient Egypt was a Black African civilization and that African languages descend from or are kin to Egyptian. His work was presented at the 1974 UNESCO Cairo symposium, where the assembled Egyptologists debated his thesis and did not adopt it; mainstream linguistics has not accepted the Wolof–Egyptian correspondences as meeting the comparative method's standard. His standing in the record is double, and both halves are facts: his insistence that Egypt be studied as an African civilization is now ordinary scholarship, and his specific linguistic descent claims stand unproven and generally rejected.",
      "Diop, The African Origin of Civilization (1974); UNESCO, The Peopling of Ancient Egypt (1978, proceedings of the 1974 Cairo symposium)",
      "Diop moved one true thing into the center — Egypt is African history — while his language equations remain claims, not results.",
    ),
    proven(
      "Documented Parallels — Typology, Not Descent",
      "Comparative scholarship documents real parallels between Egyptian and West African practice — sacred kingship hedged by ritual, a high god withdrawn behind an administration of divinities, divination as statecraft, the cult of royal ancestors. Scholars record these as typological parallels: similar solutions built by agrarian kingdoms facing similar questions. Parallel invention is the ordinary explanation where no transmission route is documented — and similar parallels occur between societies that demonstrably never met.",
      "Frazer, The Golden Bough (abridged ed. 1922); Mbiti (1969)",
      "A parallel is a mirror, not a road. It can teach — it cannot prove travel.",
    ),
    theory(
      "Direct Orisha-to-Egyptian-God Descent — THEORY",
      "The claim that specific orishas are Egyptian gods carried south (Ṣàngó = Amun, Ọ̀ṣun = Hathor or Isis, Èṣù = Set, and similar equations), found in popular Afrocentric and some practitioner writing. Standing: no documentary, archaeological, or linguistic chain supports the identifications; the equations rest on resemblance of domains (thunder, river, motherhood), which is the typological pattern. Honored as belief where it is held, and not filed as history.",
      "egypt-cross-references.md, THEORY section",
    ),
    theory(
      "A Yoruba Migration Out of Egypt — THEORY",
      "The claim that the Yoruba people as a body migrated from Egypt (or from a Nile-valley homeland) to Yorubaland, sometimes tied to the Oduduwa eastern-origin tradition. Standing: the tradition is documented; the migration is not corroborated by archaeology, linguistics, or genetics as a population movement from Egypt, and the linguistic classification (Niger-Congo) stands against a Nile origin for the language.",
      "egypt-cross-references.md, THEORY section",
    ),
    theory(
      "Ifá Derived from Egyptian or Other Foreign Divination — THEORY",
      "Claims linking Ifá's 256-sign structure to Egyptian, Chinese (I Ching), or Arabic geomancy. Standing: Arabic geomancy and Ifá are documented cousins in technique — both are binary casting systems, and scholars discuss possible historical contact through Islam in the region; a derivation of Ifá from Egypt is not documented, and the corpus's language, mythology, and verse content are Yoruba through and through. Possible contact is a live scholarly discussion; Egyptian descent is theory.",
      "egypt-cross-references.md, THEORY section",
    ),
  ],
};

/* ------------------------------------------------------------------ */
/* VODOU (vodou.md: 7 proven, 2 theory)                                */
/* ------------------------------------------------------------------ */

const VODOU: StudySubject = {
  id: "vodou",
  title: "Vodou — The Diaspora Continuation",
  ground: "Truth Library: vodou.md",
  intro:
    "What the religions of the Gulf of Benin became when their people were " +
    "carried in chains to Saint-Domingue and Louisiana: not a copy of Yoruba " +
    "and Fon religion, but their continuation under fire — rebuilt in a new " +
    "land, and hardened into a complete religion that helped found the " +
    "first Black republic.",
  entries: [
    proven(
      "Roots and Formation — Fon, Yoruba, Kongo, in One House",
      "The enslaved Africans landed in French Saint-Domingue came heavily from the Bight of Benin (Fon, Yoruba — called Nago in the diaspora — Ewe) and from West-Central Africa (Kongo). In the colony they rebuilt their religions together: the Fon word vodun, spirit, divinity, gave the religion its name; the Yoruba orishas came with the Nago; Kongo practice contributed its own spirits and ritual technology. The result, Haitian Vodou, keeps the nations distinct inside one house while serving them under one God, Bondye — from French Bon Dieu, Good God — remote and supreme, exactly as Olodumare stands above the orishas.",
      "Métraux, Le Vaudou haïtien (1958); Desmangles, The Faces of the Gods (1992); SlaveVoyages, Trans-Atlantic Slave Trade Database",
      "Vodou is not a survival frozen in amber. It is a government rebuilt in exile, by nations who pooled their gods to survive.",
    ),
    proven(
      "The Lwa and Their Documented Counterparts",
      "The spirits of Vodou are the lwa. Where the scholarship documents a correspondence with an African original, it is direct: Legba — gatekeeper and messenger, first saluted at every ceremony, from the Fon Legba and the Yoruba Èṣù/Elegba, aged now into an old man with a crutch at the gate; Ogou — iron and war, from the Yoruba Ògún; Damballa — the great serpent, from the Fon serpent divinity Dan, whose cult center at Ouidah kept his pythons in a temple documented to this day; Erzulie Freda — love, beauty, and fresh water, widely associated with Ọ̀ṣun's domain, though Ezili is a New World person in her own right; Agwe — sovereign of the sea; Azaka — agriculture; the Gede — the dead, under Baron Samedi at the cemetery gate.",
      "Métraux (1958); Desmangles (1992); Brown, Mama Lola (1991)",
      "The map across the water is real but not mechanical: some lwa are the old divinities themselves, some are their children born in the new land.",
    ),
    proven(
      "Rada and Petwo — The Nations Inside the Religion",
      "Vodou organizes its spirits into nanchon — nations. The Rada nation carries the African-born rites (named for Allada in the Fon country): cool, ordered, ancestral, served with the rada drum battery and white. The Petwo nation is the Creole-born rite: hot, fast, fierce, born in the colony's own fire — served with the petwo drums and red. A single temple (ounfò) and a single priest (oungan) or priestess (manbo) may serve both, keeping their protocols separate, within the extended-family compound, the lakou, that is Vodou's social foundation.",
      "Métraux (1958); Brown (1991); Desmangles (1992)",
      "Rada is the memory of home; Petwo is the temper of the place they were brought to. The religion keeps both, on purpose.",
    ),
    proven(
      "The Code Noir — The Law It Was Built Under (1685)",
      "The Code Noir, Louis XIV's 1685 edict for the French colonies, ordered all enslaved people baptized Catholic, forbade the public exercise of any other religion, and expelled Jews from the colonies. Vodou was therefore born illegal: its African rites were driven into the night, the woods, and the cover of Catholic calendars — the documented origin of Vodou's Catholic surface, saints' images standing at the altars of lwa whose devotees knew exactly whom they were serving.",
      "Code Noir (1685), text in Verma, The Code Noir (English translation); Métraux (1958)",
      "Vodou's shape — hidden, syncretic, family-held — is not an accident of style. It is what a religion looks like when the law orders it not to exist.",
    ),
    proven(
      "Bois Caïman, August 1791 — As Recorded",
      "Haitian tradition and the historical record place a Vodou ceremony at Bois Caïman, near Morne-Rouge, in mid-August 1791 — a gathering of enslaved delegates, a prayer, and a blood oath — days before the great uprising of 22–23 August 1791 that opened the Haitian Revolution. The uprising, and the revolution that followed (ending in Haitian independence, 1804), are fully documented history. The ceremony's details rest on later accounts: the earliest written narrative is by the French surgeon Antoine Dalmas (published 1814), and modern scholars treat the gathering as historical and the liturgical details as tradition — recorded here exactly at that standing.",
      "Dalmas, Histoire de la révolution de Saint-Domingue (1814); Geggus, Haitian Revolutionary Studies (2002); Dubois, Avengers of the New World (2004)",
      "The enslaved met as a religious body, and within days they rose as an army. Vodou is the only African diaspora religion that stands at the founding of a state.",
    ),
    proven(
      "Recognition — Haiti, 2003",
      "After two centuries of official stigma, the Haitian state recognized Vodou in law. President Jean-Bertrand Aristide signed a decree on 4 April 2003 recognizing Vodou as a religion in its own right; it was published in the official journal Le Moniteur on 14 April 2003. Registered oungans and manbos gained the standing to officiate at baptisms, marriages, and funerals with legal effect. Benin had already made Vodun a national religion in the 1990s, with 10 January as its national Vodun holiday.",
      "Presidential decree of 4 April 2003 (Republic of Haiti), Le Moniteur, 14 April 2003; contemporary reporting (Associated Press and BBC, April 2003)",
      "The religion outlived the law that banned it, and was finally named in the law of the republic it helped to found.",
    ),
    proven(
      "Louisiana — The Second Shore",
      "Vodou's sister tradition took root in New Orleans — called Voodoo in the American record — carried by enslaved Africans and then, decisively, by refugees from Saint-Domingue who arrived in 1809–10 by way of Cuba, roughly doubling the city's Black population. Documented centers: Congo Square, where enslaved people were permitted Sunday gatherings with African drumming and dance, and the practice of Marie Laveau (c. 1801–1881), the best-documented Voodoo priestess of New Orleans, traced in Carolyn Morrow Long's archival biography (2006).",
      "Long, A New Orleans Voudou Priestess (2006); Hall, Africans in Colonial Louisiana (1992)",
      "Louisiana Vodou is Haiti's child and Africa's grandchild — the same continuation, one shore further.",
    ),
    theory(
      "“The Pact with the Devil” — THEORY",
      "The claim that Haiti's founders made a literal pact with Satan at Bois Caïman, and that Haiti's later suffering is its price — repeated in modern times by an American televangelist after the 2010 earthquake. Standing: no historical source records any such pact; the ceremony's own recorded prayer, as tradition preserves it, calls on the God of the oppressed against the god of the masters. The claim is theology aimed at Haiti, not history about it.",
      "vodou.md, THEORY section",
    ),
    theory(
      "Zombie Powder as Proven Pharmacology — THEORY",
      "Wade Davis's The Serpent and the Rainbow (1985) proposed that Haitian “zombie powder” uses tetrodotoxin from puffer fish to simulate death. Standing: the ethnographic reporting is documented; the pharmacological thesis was tested and not sustained — analyses of samples (Yasumoto & Kao, Toxicon, 1986) found no significant tetrodotoxin in most samples, and the mechanism remains unproven. The zombie as a figure of enslavement's terror is documented belief; the powder's chemistry is theory.",
      "vodou.md, THEORY section; Davis (1985); Yasumoto & Kao, Toxicon (1986)",
    ),
  ],
};

/* ------------------------------------------------------------------ */
/* HOODOO (hoodoo.md: 6 proven, 1 theory)                              */
/* ------------------------------------------------------------------ */

const HOODOO: StudySubject = {
  id: "hoodoo",
  title: "Hoodoo — African American Folk Practice",
  ground: "Truth Library: hoodoo.md",
  intro:
    "The folk practice Black Americans built in the South from African " +
    "roots, the Bible, and the materials at hand. Not Vodou: no church, no " +
    "priesthood, no pantheon to join — a body of working knowledge for " +
    "protection, healing, luck, love, justice, and harm, passed hand to hand.",
  entries: [
    proven(
      "What Hoodoo Is — And What It Is Not",
      "Hoodoo — also called conjure, rootwork, and (in older records) “cunning” work — is a set of practices, not an organized religion: preparing mojo hands and jack balls, laying tricks, candle and psalm work, herbal and root medicine, spiritual baths and floor washes, and divination by signs. Its practitioners historically were usually churchgoing Christians who saw no conflict: the Bible — especially the Psalms — is one of its working books, a documented feature of the practice.",
      "Chireau, Black Magic (2003); Hurston, “Hoodoo in America” (1931)",
      "Vodou is a religion you belong to. Hoodoo is a craft you practice. Confusing them is the first error in nearly every popular account.",
    ),
    proven(
      "Zora Neale Hurston — “Hoodoo in America” (1931)",
      "The foundational insider account. Zora Neale Hurston — trained anthropologist under Franz Boas, and a daughter of the Black South — published “Hoodoo in America” in the Journal of American Folklore in 1931, then expanded it in Mules and Men (1935). She did not study the practice from outside: she apprenticed herself to named New Orleans conjure doctors — Luke Turner, Father Sims, and others — underwent initiations, and recorded the rites, formulas, and doctor lineages from inside.",
      "Hurston, “Hoodoo in America,” Journal of American Folklore 44 (1931); Hurston, Mules and Men (1935)",
      "Hoodoo's first great book was written by a practitioner. The record of this tradition begins in the first person.",
    ),
    proven(
      "The Hyatt Interviews — The Practice in Its Own Voice",
      "Harry Middleton Hyatt, a minister and folklorist, spent from the 1930s to the 1970s traveling the South with recording equipment, interviewing some 1,600 practitioners and clients of hoodoo. The result, Hoodoo — Conjuration — Witchcraft — Rootwork (five volumes, 1970–1978), is the largest primary record of the practice in existence: thousands of verbatim accounts of mojo-making, root doctors, tricks, cures, and court cases, in the practitioners' own words, from across the South including Alabama and the Gulf states.",
      "Hyatt, Hoodoo — Conjuration — Witchcraft — Rootwork (1970–1978)",
      "Whatever else is argued about hoodoo, its own testimony is on tape and in print at a scale few folk traditions anywhere can match.",
    ),
    proven(
      "The Roots — Kongo, Yoruba, and the Gullah Record",
      "The African roots of hoodoo are documented on three lines. Kongo: scholars trace core hoodoo technology to Kongo practice — the nkisi power-object tradition behind the mojo hand's contained, fed, directed spirit-in-matter, and the cosmogram of the worlds of the living and the dead. Yoruba and Fon: carried most strongly where the Bight of Benin fed the trade — Louisiana above all — in divination, herbal practice, and named survivals. The Gullah record: Lorenzo Dow Turner's Africanisms in the Gullah Dialect (1949) documented some 4,000 African words and names surviving in the Gullah speech of the South Carolina and Georgia coast — proving in vocabulary what the practice claims in craft.",
      "Turner, Africanisms in the Gullah Dialect (1949); Thompson (1983); Stuckey, Slave Culture (1987)",
      "Hoodoo is a synthesis, but not a vague one: its African components can be named, and on the Gullah coast they can be counted.",
    ),
    proven(
      "Conjure Doctors and the Mojo Hand",
      "The tradition's specialists — root doctors, conjure men and women, two-heads (Hurston's term for those with the gift) — diagnosed spiritual and natural causes together and prescribed in both registers: herbs for the body, work for the condition. Their emblem instrument is the mojo hand: a small flannel bag (red is classic) containing roots, herbs, minerals, and personal concerns, dressed with oil, fed, and carried on the person. Other documented standards: High John the Conqueror root — the tradition's hero-root, tied in its folklore to an African prince who could not be broken; goofer dust; black cat bone lore; and the crossroads, where skills are gained.",
      "Hurston (1931; 1935); Hyatt (1970–1978); Chireau (2003)",
      "The mojo is a technology with a theory inside it: power can be gathered, contained, fed, and carried.",
    ),
    proven(
      "The Gulf South and Alabama — Africatown",
      "Alabama holds one of the most completely documented African survivals in the United States. In 1860 — decades after the legal trade closed — the schooner Clotilda smuggled about 110 captive Africans into Mobile Bay, the last documented slave ship to reach the United States. Among them was Oluale Kossola, called Cudjo Lewis, from Bantè in the Yoruba-speaking country of present-day Benin. After emancipation the survivors bought land and founded Africatown (Plateau), north of Mobile, where they governed themselves and kept their languages and customs. Hurston interviewed Kossola at length — Barracoon, written in 1931 and published in 2018. The wreck of the Clotilda was located in the Mobile River and its identification confirmed by the Alabama Historical Commission in 2019.",
      "Hurston, Barracoon (written 1931, published 2018); Roche, Historic Sketches of the South (1914); Alabama Historical Commission, Clotilda confirmation (2019)",
      "The line from Yorubaland to Alabama is not a theory in this library. It has a ship, a town, and a man's own recorded voice.",
    ),
    theory(
      "Hoodoo as One Surviving African Religion — THEORY",
      "Popular accounts sometimes present hoodoo as a single African church transplanted whole. Standing: the scholarly record shows a folk-practice synthesis built by many peoples under American conditions — African in root and grammar, American in assembly, and never an organized religion with doctrine or membership. The unified-church picture is modern marketing, not the record.",
      "hoodoo.md, THEORY section; Chireau (2003); Raboteau, Slave Religion (1978)",
    ),
  ],
};

/* ------------------------------------------------------------------ */
/* WHERE THE RELICS ARE — the relics record of 2026-12-14. Every       */
/* claim carries the report's named source; where sources disagree,    */
/* the disagreement stands in the entry. Benin/Edo, Nok, and Yoruba/    */
/* Ife material is never presented as Igbo — it stands in its own      */
/* entry, labeled NOT IGBO.                                            */
/* ------------------------------------------------------------------ */

const RELICS: StudySubject = {
  id: "relics",
  title: "Where the Relics Are",
  ground: "The relics record of 2026-12-14 (research report, every claim with its named source)",
  intro:
    "Where his people's sacred and cultural objects stand today, and what " +
    "was taken: the bronzes that were never looted, the archive at " +
    "Cambridge, the shrine that was destroyed and left no object to claim, " +
    "and the returns that — for Igbo objects — have not come. Where the " +
    "record disagrees with itself, the disagreement stands.",
  entries: [
    proven(
      "Igbo-Ukwu — Not a Loot Case",
      "The 9th–10th century bronzes of Igbo-Ukwu were excavated by Thurstan Shaw in 1959–60 (and 1964) for the Nigerian Department of Antiquities — 75 kg of bronze and copper work and over 165,000 glass and carnelian beads — and the main corpus stayed in Nigeria: National Museum Lagos (NCMM), with part at the University of Ibadan. Only five pieces are in the British Museum, all from the accidental 1938 find that predates Shaw, donated by the district officer F.W. Carpenter. No originals remain in Igbo-Ukwu itself. This is colonial-era collecting, but it is not a punitive-expedition loot case on the Benin model, and no source claims it was.",
      "African Archaeological Review (Springer), “Igbo-Ukwu at 50” (2022); British Museum Collections Online, Af1956,15.3; BMITP Global Network (2024) — via the relics record",
    ),
    proven(
      "Cambridge MAA — The Thomas Archive",
      "The largest documented Igbo-related archive abroad is at the Museum of Archaeology and Anthropology, Cambridge: Northcote W. Thomas's 1909–13 Southern Nigeria collection — over 2,000 objects housed at MAA on the museum's own page, over 3,600 objects and some 9,500 photographs in Cambridge's 2024 university-wide count — much of it Igbo (Awka, Asaba) and Edo, collected by the government anthropologist by trade, barter, payment, and gift, and purchased by MAA. The two counts differ because they count differently — housed objects against a university-wide audit — and the record states the range rather than picking one.",
      "MAA, Northcote Thomas collection page; University of Cambridge, African Collections Futures (2024) — via the relics record",
    ),
    proven(
      "The British Museum — Deep Holdings, No Igbo-Only Total",
      "The British Museum's Igbo holdings are deep and carry no published Igbo-only total. They came by named roads: Percy Amaury Talbot's field collection (an ikenga, Af1950,45.356, c. 1914–16, donated by Talbot); the dealer William Ockelford Oldman's collection, bought in 1949; and the five Igbo-Ukwu pieces from Carpenter. A caution the record keeps: the famous three-tier horned figure Af1949,46.192, long shown as an ikenga, is now catalogued by the Museum as Igala, not Igbo.",
      "British Museum Collections Online — via the relics record",
    ),
    proven(
      "Brooklyn, the Met, Pitt Rivers — The Named Pieces",
      "Brooklyn Museum is the only clean online Igbo count found: 17 Igbo works. The Met holds ikenga (1978.412.628) and Okoroshi Oma masks, arrived by purchase and gift from American collectors. Pitt Rivers, Oxford, holds a Nri-Awka maiden mask (1972.24.67) and uli drawings (1972.24.172) — the record of the drawn art, since uli itself is ephemeral. Quai Branly, Paris, holds monumental Igbo figures and an Ijele mask; the Fowler at UCLA holds the archive of Igbo Arts: Community and Cosmos and a mixed-peoples gift of 76 bells and 73 ofo. Mbari stands almost nowhere in the West by design: the clay houses were made to decay, and Herbert Cole's 1960s photographs are the main record.",
      "Brooklyn Museum; the Met; Pitt Rivers / GLAM Oxford; Musée du Quai Branly; Fowler Museum — via the relics record",
    ),
    proven(
      "Arochukwu — Destruction, Not Loot",
      "The Ibini Ukpabi shrine at Arochukwu — the Long Juju — was dynamited on 28 December 1901, in the Aro Expedition of 1901–02; priests were executed or scattered. No named shrine object is traced to any museum: what survives abroad from the expedition is principally photography. The oracle was later revived — reported at Isiagu in 1913 and Arochukwu in 1915 — and the grove exists today as a heritage site. Arochukwu is a case of destruction and dispersal of an institution, not of a documented museum-bound loot corpus — which is why there is no “Long Juju object” claim comparable to the Benin case.",
      "The relics record, §3 (Wikipedia / Aro Confederacy; The Republic; British Museum expedition photographs)",
    ),
    proven(
      "Missionary-Era Destruction — The Qualitative Record",
      "Missionary and colonial iconoclasm is well documented for southern Nigeria generally (Strother, Res 67–68, 2016/17): from the 1880s shrines and altars were targets of systematic destruction, and converts' objects were surrendered, burnt, or diverted into collections — Braide's followers destroyed tens of thousands of icons in the Niger Delta in 1915–18, among Kalabari neighbors, not Igbo. For Igboland the record is qualitative — a frontal missionary attack on Igbo religion, Mmanwu shrine-houses destroyed, Oguta shrines burnt — and the record states its own gap plainly: no dated, quantified, Igbo-only confiscation register exists, and no total is invented here.",
      "Strother, Res: Anthropology and Aesthetics 67–68 (2016/17); the relics record, §4",
    ),
    proven(
      "Returns — None Completed for Igbo Objects",
      "The claimant for Nigerian objects is the national body, the NCMM — not an Igbo body. In the published record searched, no completed Igbo-specific foreign restitution was found: every headline Nigerian return of 2021–2026 is Benin/Edo or another people's (see the NOT IGBO entry). Igbo-Ukwu's documented claim is internal: the community's request to Lagos for originals was declined on security grounds, and the current remedy is digitisation and high-precision replicas for the Shaw Institute in Igbo-Ukwu (Factum / Cambridge / NCMM, 2024–25).",
      "The relics record, §6",
    ),
    proven(
      "Still in Nigeria",
      "National Museum Lagos holds some 47,000 objects across all cultures, including the main Igbo-Ukwu corpus and ikenga. The Mbari Cultural Centre at Owerri keeps the Mbari form in cement-era reconstructions. The Igbo-Ukwu Museum (est. 1995) shows replica and contextual display — no originals in the town. The National War Museum at Umuahia (est. 1985) holds the war record of the region.",
      "The relics record, §7",
    ),
    proven(
      "NOT IGBO — The Wider Nigerian Record, Kept Separate",
      "Everything in this entry is another people's, and it stands here only so the lines are never blurred. Benin/Edo, 1897: 5,246 objects across 131 institutions in 20 countries (Digital Benin, 2022) — British Museum 944, Berlin 518. Returns of Benin objects: Jesus College Cambridge (2021, the first), Aberdeen, the Met's two plaques and one Ife head, Germany's ownership transfer of some 1,130 (2022), the Smithsonian's 29, the Horniman's 72, the Netherlands' 119 (2025), Cambridge MAA's 116 (2026). The British Museum has returned none (British Museum Act 1963). Nok terracottas and the Yoruba carver Olowe of Ise stand in the same record, under their own peoples' names. None of it is Igbo, and none of it is counted as Igbo anywhere in this area.",
      "Digital Benin (2022); the relics record, §5 — labeled NOT IGBO in the record itself",
    ),
  ],
};

/* ------------------------------------------------------------------ */
/* CUSTOMS NOTES — the small findings of 2026-12-14, labeled with      */
/* their source strength exactly as recorded.                          */
/* ------------------------------------------------------------------ */

const CUSTOMS_NOTES: StudySubject = {
  id: "customs-notes",
  title: "Customs Notes — Games of Chance, and Earrings",
  ground: "Researched 2026-12-14; the truth library holds nothing on either topic — these notes carry the live research and its stated strength",
  intro:
    "Two small questions, answered from the record searched on 2026-12-14 " +
    "and labeled with the strength of what was found. Where the record " +
    "holds no law, the note says no law was found — it does not invent one.",
  entries: [
    proven(
      "Games of Chance — Igba Ita and Okwe",
      "Chance has named Igbo forms. Igba ita is a game of chance with cowrie shells — four shells tossed, shells placed in a pot, the pot won on all up, all down, or two and two — played by men in the marketplace, documented in a university thesis on gaming among enslaved Africans, which traced the game to Barbados. Okwe is the carved board game (board: ubaw-okwe) described by Basden in Among the Ibos of Nigeria (1921) — a strategy game men bet on, counted in the record of Igbo mathematics. No law of Ala and no word of Odinani forbidding games of chance was found in the record searched; chance stood near divination — the cast read as an answer — not as sin.",
      "University thesis on gaming among enslaved Africans; Basden, Among the Ibos of Nigeria (1921) — researched 2026-12-14",
    ),
    proven(
      "Earrings — Old in the Craft, No Ancient Prohibition",
      "Earrings are old in Igbo craft: Ohadike's Igbo Culture and History records ironworkers forging earrings — with rings, bracelets, and anklets — by the first millennium, and the regalia record shows coral beads (aka) worn as earrings by men and women both, beads being a man's mark of standing. No ancient prohibition stands in Odinani. One modern journal (IGIRIGI, 2021) complains of young boys wearing one earring with sagging trousers as against Igbo identity — a modern opinion about fashion, not ancient law, and filed here as exactly that.",
      "Ohadike, Igbo Culture and History; IGIRIGI journal (2021) — researched 2026-12-14",
    ),
  ],
};

/* ------------------------------------------------------------------ */
/* DRESS AND ADORNMENT — how his people clothe and present             */
/* themselves (owner addition 2026-12-14: so he can represent his      */
/* people in what he wears). Each piece: what it is, who wears it,     */
/* and when — grounded in the documented record named in each entry.   */
/* ------------------------------------------------------------------ */

const DRESS_AND_ADORNMENT: StudySubject = {
  id: "dress-and-adornment",
  title: "Dress and Adornment — Representing His People",
  ground: "The documented dress record (museum, university, and reference sources named per entry), researched 2026-12-14; the coral line also stands in the customs notes",
  intro:
    "How his people clothe and present themselves — what each piece is, " +
    "who wears it, and when. Dress in this record is speech: it announces " +
    "title, standing, and occasion before a word is said. Where a piece " +
    "came by trade and was made Igbo by Igbo hands, the entry says so — " +
    "adoption stated plainly is part of the record, not a stain on it.",
  entries: [
    proven(
      "Isiagu — The Lion-Head Tunic",
      "The isiagu is the prestige pullover tunic of Igbo ceremonial dress, patterned with repeating feline heads, traditionally in velvet, worn with a breast pocket and gold buttons. Its name carries the record's own paradox, stated plainly: agụ is the leopard — the apex predator of Igbo cosmology — while the head woven into the cloth is the lion, which arrived on imported European velvet printed with the heraldic lion. Igbo elites took the prestigious cloth, kept their own name for it, and made it theirs. Traditionally the isiagu was reserved for titled men — chiefs and title holders, Nze, Ozo, Ichie — and given to a man when he received a chieftaincy title. Today it is worn widely, by men and women both, at traditional weddings (Igba Nkwu), title-taking, festivals such as Ofala and the New Yam Festival, coronations, and burials of chiefs — dressed with the red cap or the leopard cap, coral beads, and for chiefs a walking stick, hand fan, or horsetail.",
      "Isiagu, Wikipedia; Oriire, “Trade, Totems and the Invention of Isi-Agu” — researched 2026-12-14",
      "To wear it is to announce standing. The cloth's road — foreign velvet, Igbo name, Igbo meaning — is the people's own method: take what is strong, name it in your own tongue, and carry it as yours.",
    ),
    proven(
      "The Wrapper and George Cloth — Jioji",
      "The wrapper is the foundation garment: a length of cloth worn around the waist — by men as the waist or loin wrapper, sometimes with a second length draped over one shoulder in the toga style, and by women as the double wrapper with a fitted blouse and the ichafu head-tie. The prestige wrapper cloth is George — jioji in Igbo — a striped and checked ceremonial cloth woven at Akwete on vertical looms, its designs inspired by imported cloth from Madras and Pulicat in India and transformed by Akwete's women weavers into a cloth of their own; imported and locally woven George alike serve the same dress. The name's origin is held two ways in the record — from Fort St George at Madras, and from the renowned Akwete weaver Madam Jorji Nmereji Nbokwo — and the record states both rather than picking one. George is worn at weddings, festivals, and title-taking ceremonies, and it symbolizes dignity, wealth, and prestige; it is also worn by Niger Delta neighbors, the Ijaw among them.",
      "George (Fabric), Wikipedia; Textile Studies Academy, Jioji textile — researched 2026-12-14",
    ),
    proven(
      "Coral Beads — Aka",
      "Coral beads — aka — are a mark of standing worn by men and women both: at the neck and wrist, as earrings, and in the beaded crowns (ngala) of brides. The craft record is old — Ohadike records ironworkers forging earrings, rings, bracelets, and anklets by the first millennium — and the regalia record carries coral through every rank of dress, from the strings of beads in the Igbo-Ukwu burial of the 9th–10th century to the titled man's full dress today. A bride in full George dress is finished with coral at neck and wrists and a coral crown or matching head-tie; a titled man wears his coral with the isiagu and cap.",
      "Ohadike, Igbo Culture and History (via the customs notes); Igbo regalia and culture records — researched 2026-12-14",
    ),
    proven(
      "Okpu Ozo — The Red Cap of Title",
      "The okpu ozo is the feathered red cap of the titled men called Ndi Nze na Ozo — the red cap chiefs. It is a high-crowned cap of hide, usually encircled with eight eagle feathers, ugo. As paraphernalia of office it is regarded as sacred: ordinary people are prohibited from touching it. The title is conferred at a capping ceremony — ikube-okpu — where the initiate is presented with the red cap and feather as the symbol of his new status and his authority to perform his duties; the cap is also held to protect the wearer when he travels away from his lineage or village. The plain red fez-form cap worn with the isiagu today is this cap's common present shape — the red cap of title, worn at title ceremonies and formal gatherings.",
      "Igbo Regalia and Headdresses, Wikipedia — researched 2026-12-14",
    ),
    proven(
      "Okpu Agu — The Leopard Cap",
      "The okpu agu — the name means leopard cap — is a round, slanting cap of knitted wool in black, white, and red stripes, the pattern read as leopard markings. It belongs to the warrior tradition of Ohafia: the leopard stood for strength, agility, and martial prowess, and by the historical accounts the red of the cap was reserved for warriors who had taken heads in battle or returned with a slain leopard. The cap is made locally, by bending, tying, and sewing; it is also known as Okpu-Aji among the Nkanu and Okpu Ojji at Abajah. Today it is the isiagu's signature companion, worn at festivals, traditional weddings, funerals, and chieftaincy events.",
      "Igbo Regalia and Headdresses, Wikipedia; McCall's Ohafia fieldwork as carried in the Okpu Agu record — researched 2026-12-14",
    ),
    proven(
      "Staffs, Fans, and Whisks of Title",
      "The titled man's hands carry his office. The nkpara is the staff of office, presented at title conferment with the code of conduct of the title. The akupe is the ceremonial hand fan — leather for titled men, also called agu in that form — part of the regalia of Ozo title holders, chiefs, and elders, carried with the cap, the staff, and the isiagu; its line is old, for a copper hand fan was found among the status goods of the Igbo-Ukwu burial. The nza is the horsetail or fly whisk, carried by titled men and by brides alike. The ofo stands over them all as the staff of truth itself, and the ugo, the eagle feather, is worn as a separate honor under stricter rules of its own.",
      "Igbo Regalia and Headdresses, Wikipedia; the Ozo conferment record — researched 2026-12-14",
    ),
    proven(
      "Ichi — The Old Mark of Rank",
      "Ichi was facial ritual scarification, worn mainly by men of the Awka–Nri area and by a few women in the Awgwu and Nkanu areas. The marks announced that the wearer had passed initiation into the aristocratic Nze na Ozo society — nobility, written on the face for life; the word survives in Ichie, the titled chieftain. Wearers — mgburuichi — were authorized to perform ritual cleansing of abominations and to confer titles, were exempt from menial labor, and were regarded as Nri men, less likely to be taken as slaves. Two styles stand in the record: the Nri style, lines from the center of the forehead to the chin and across the face, repeated as the rays of the sun; and the Agbaja style, which adds circles and semicircles for the moon. The cutting was the work of specialist surgeons of Umudioka, a severe test of endurance borne in silence, and costly — the marks were a sign of class in the hiring as much as in the wearing. The marks are old in the people's own art: the 9th–10th century Igbo-Ukwu pendant in the British Museum is a chief's head bearing ichi. The practice declined under missionary pressure and stands today as history and symbol — revived at Neni in 1978 as a traced, uncut ceremony at the Nka Dioka festival.",
      "Ichi (scarification), Wikipedia; [Re:]Entanglements, the Cambridge MAA research project; the relics record (the Igbo-Ukwu pendant) — researched 2026-12-14",
    ),
    proven(
      "Uli — Drawn on the Body",
      "Uli is the women's art of drawing — on the body and on walls — for occasions: weddings, title-taking, festivals, and funerals, the designs drawn to be seen and then to fade, ephemeral by nature. A bride's legs carry uli in the wedding record; a man of Agukwu Nri stands in the photographic record decorated with uli. Because the art does not last, what the museums hold of it is the record of it: the uli drawings on paper at the Pitt Rivers, drawn by Igbo women in the 1930s–40s. Uli stands in the symbols register as a proven system in its own right — the same drawn language, worn on the skin.",
      "The relics record (Pitt Rivers 1972.24.172); Ụkpụrụ, the Ukpuru photographic record — researched 2026-12-14",
    ),
  ],
};

/* ------------------------------------------------------------------ */
/* THE AREA                                                            */
/* ------------------------------------------------------------------ */

import {
  HOW_THEY_SPEAK,
  THE_LAND_AND_ITS_CREATURES,
  PLACES_TO_SEE,
} from "./fieldGuide";
import {
  DEEP_ORIGINS_MOROCCO,
  DEEP_WEST_AFRICAN_RECORD,
  IRON_FARMING_AND_IGBO_UKWU,
  THE_BANTU_QUESTION,
  THE_ERI_TRADITION,
} from "./deepOrigins";
import { VISITOR_GUIDE } from "./visitorGuide";
import { DEFENSE_HISTORY } from "./cyberHistory";
import { MIT_XPRO_AI_CYBERSECURITY } from "./mitXpro";

export const STUDY_SUBJECTS: readonly StudySubject[] = [
  ODINANI,
  IGBO_LANGUAGE,
  IGBO_ALPHABET_SUBJECT,
  SYMBOLS_SUBJECT,
  DRESS_AND_ADORNMENT,
  YORUBA_RELIGION,
  YORUBA_LANGUAGE,
  YORUBA_LEARNING_PATH,
  SWAHILI_LANGUAGE,
  SWAHILI_WORLD,
  EGYPT_CROSS_REFERENCES,
  VODOU,
  HOODOO,
  RELICS,
  CUSTOMS_NOTES,
  HOW_THEY_SPEAK,
  THE_LAND_AND_ITS_CREATURES,
  PLACES_TO_SEE,
  DEEP_ORIGINS_MOROCCO,
  DEEP_WEST_AFRICAN_RECORD,
  IRON_FARMING_AND_IGBO_UKWU,
  THE_BANTU_QUESTION,
  THE_ERI_TRADITION,
  VISITOR_GUIDE,
  DEFENSE_HISTORY,
  MIT_XPRO_AI_CYBERSECURITY,
];

export function studySubject(id: string): StudySubject | undefined {
  return STUDY_SUBJECTS.find((s) => s.id === id);
}

/** The area's counts, held by the data test against the ground:
 *  the peoples set stands at 70 proven + 16 theory across its ten
 *  content files; the alphabet, symbols, relics, and customs
 *  subjects stand on their own named ground beside it, and the
 *  2026-12-14 report subjects carry their own standings —
 *  traditional knowledge, and the visitor guide's reported and
 *  not-settled — counted on their own lines, never folded into
 *  held. */
export function studyCounts(): {
  subjects: number;
  proven: number;
  theory: number;
  held: number;
  traditional: number;
  reported: number;
  notSettled: number;
} {
  let provenCount = 0;
  let theoryCount = 0;
  let heldCount = 0;
  let traditionalCount = 0;
  let reportedCount = 0;
  let notSettledCount = 0;
  for (const subject of STUDY_SUBJECTS) {
    for (const entry of subject.entries) {
      if (entry.standing === "proven") provenCount += 1;
      else if (entry.standing === "theory") theoryCount += 1;
      else if (entry.standing === "held") heldCount += 1;
      else if (entry.standing === "traditional") traditionalCount += 1;
      else if (entry.standing === "reported") reportedCount += 1;
      else notSettledCount += 1;
    }
  }
  return {
    subjects: STUDY_SUBJECTS.length,
    proven: provenCount,
    theory: theoryCount,
    held: heldCount,
    traditional: traditionalCount,
    reported: reportedCount,
    notSettled: notSettledCount,
  };
}
