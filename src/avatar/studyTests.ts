/**
 * THE STUDY AREA TESTS — questions and answers on everything
 * in the study area, per subject (owner order 2026-12-14:
 * "questions and answers / tests on everything in the study
 * area, per subject").
 *
 * THE LAW OF THESE TESTS: every question is built FROM its
 * subject's own proven content in studyArea.ts — the correct
 * answer is the record's own statement, and the record line
 * under each question names the entry it came from. A
 * question about a theory item is flagged `theory` and its
 * text names theory outright ("stands in the record as
 * THEORY — not proven"), so theory is never presented as
 * fact, in the questions or in the answers. His answers are
 * checked against the record, and the score is shown to him.
 *
 * Pure data and pure functions — unit-testable, no DOM.
 */

export interface StudyQuestion {
  subjectId: string;
  question: string;
  options: readonly string[];
  /** Index into options of the record's answer. */
  answer: number;
  /** The record line shown after answering — the entry this
   *  question was built from, in the subject's own words. */
  record: string;
  /** True when the question is about a THEORY item. Its text
   *  names theory outright; it never presents theory as fact. */
  theory?: boolean;
}

function q(
  subjectId: string,
  question: string,
  options: readonly string[],
  answer: number,
  record: string,
  theory = false,
): StudyQuestion {
  return theory
    ? { subjectId, question, options, answer, record, theory: true }
    : { subjectId, question, options, answer, record };
}

export const STUDY_QUESTIONS: readonly StudyQuestion[] = [
  /* ---------------- ODINANI ---------------- */
  q(
    "odinani",
    "Who stands above the whole order in Odinani?",
    ["Ala, the earth", "Chukwu — Chineke, the God who creates", "Amadioha, the thunder", "The Eze Nri"],
    1,
    "The record: Chukwu — from Chi Ukwu, the Great Chi — and Chineke, the God who creates, stand above the whole order, approached through the intermediaries he appointed.",
  ),
  q(
    "odinani",
    "What are nso Ala?",
    [
      "Festivals held for Ala",
      "Titles conferred by Ala's priests",
      "Abominations against the Earth — offenses against the moral order that require her cleansing",
      "The names of Ala's shrines",
    ],
    2,
    "The record: murder, incest, theft of yams from the barn, suicide, and others are nso Ala — they pollute the ground the community stands on and require Ala's cleansing.",
  ),
  q(
    "odinani",
    "What does the proverb “Onye kwe, chi ya ekwe” state?",
    [
      "A man's chi decides everything, and his will counts for nothing",
      "When a person says yes, his chi says yes — the person's will and the chi's assent move together",
      "The chi must be fed before any work begins",
      "No man may speak before his chi",
    ],
    1,
    "The record: chi is not fate as a cage — the proverb holds the seam between what is given and what is made, and effort is honored, not excused.",
  ),
  q(
    "odinani",
    "What is ofo na ogu?",
    [
      "A market toll paid in kola",
      "Truth and innocence — the oath and defense of a man whose hands are clean, witnessed by the ancestors",
      "The two gates of the spirit world",
      "A title taken at Nri",
    ],
    1,
    "The record: the ofo is the staff of ancestral authority, truth, and justice; ogu is innocence. Together, a portable court of conscience.",
  ),
  q(
    "odinani",
    "What were the dibia?",
    [
      "Tax collectors of the Aro network",
      "Diviner-healers who read the Afa oracle and diagnosed spiritual and bodily disorder together",
      "The king's guard at Nri",
      "Carvers of ikenga figures",
    ],
    1,
    "The record: the dibia mediate between a client, his chi, his ancestors, and the alusi — the tradition's physicians of both worlds.",
  ),
  q(
    "odinani",
    "Which of these stands in the record as THEORY — not proven?",
    [
      "Ala keeps the moral law of the community",
      "The ofo is a staff of truth and justice",
      "The Eri descent as literal history",
      "The Aro network structured the trade of the interior",
    ],
    2,
    "The record: the Eri descent is honored as tradition — Nri's own account of itself. As history it is not proven; scholarship treats it as a charter tradition, not a chronicle.",
    true,
  ),

  /* ---------------- IGBO LANGUAGE ---------------- */
  q(
    "igbo-language",
    "To what language family does Igbo belong?",
    [
      "Afroasiatic",
      "Niger-Congo — the Igboid group of Benue-Congo",
      "Nilo-Saharan",
      "A family of its own, unrelated to its neighbors",
    ],
    1,
    "The record: Igbo is Niger-Congo, Atlantic-Congo, Volta-Congo, Benue-Congo, Igboid (Greenberg, 1963; Ethnologue). No mainstream classification places it in any non-African family.",
  ),
  q(
    "igbo-language",
    "How many letters stand in the Ọnwụ orthography of 1961?",
    ["26", "30", "36", "42"],
    2,
    "The record: 36 letters — 8 vowels and 28 consonants, nine of them digraphs.",
  ),
  q(
    "igbo-language",
    "What does the word akwa teach about Igbo?",
    [
      "That Igbo words never change meaning",
      "That one spelling gives different words as the tones move — “crying,” “egg,” “cloth,” and “bed”",
      "That Igbo has no tones",
      "That spelling follows English rules",
    ],
    1,
    "The record: tone is part of a word's identity — melody is grammar. A learner who ignores tone is saying different words.",
  ),
  q(
    "igbo-language",
    "What is Nsibidi?",
    [
      "A phonetic alphabet for Igbo speech",
      "An ideographic sign-system of the Cross River — signs that carry concepts, not sounds",
      "A missionary script of the 1800s",
      "The secret name of the Ekpe society",
    ],
    1,
    "The record: over 500 signs recorded, custodied by the Ekpe society, shared among Ejagham, Efik, Ibibio, and Igbo — it records meaning directly and is not a phonetic script.",
  ),
  q(
    "igbo-language",
    "What is Igbo Izugbe?",
    [
      "The oldest Igbo dialect",
      "The Union Bible's language",
      "The modern standard — “general Igbo” — drawn together by SPILC in the 1970s",
      "A pidgin of the Sierra Leone settlements",
    ],
    2,
    "The record: built from generalized Owerri–Umuahia and Onitsha forms, the standard taught in schools today. The standard was not found, it was built.",
  ),
  q(
    "igbo-language",
    "Which of these stands in the record as THEORY — not proven?",
    [
      "Igbo descent from Hebrew or ancient Israel",
      "Igbo is a tonal language",
      "The Ọnwụ orthography was settled in 1961",
      "Igbo holds national-language standing in Nigeria",
    ],
    0,
    "The record: the Hebrew-descent claim is rejected by historical linguistics — Igbo is demonstrated Niger-Congo by the comparative method, and no regular sound correspondences to Hebrew have been produced.",
    true,
  ),

  /* ---------------- THE ỌNWỤ ALPHABET ---------------- */
  q(
    "igbo-alphabet",
    "How many vowels stand in the Ọnwụ alphabet?",
    ["5", "7", "8", "9"],
    2,
    "The record: 8 vowels — a, e, i, ị, o, ọ, u, ụ.",
  ),
  q(
    "igbo-alphabet",
    "Which of these is a digraph — one letter written with two characters?",
    ["b", "gb", "m", "z"],
    1,
    "The record: nine digraphs count as single letters — ch, gb, gh, gw, kp, kw, nw, ny, sh.",
  ),
  q(
    "igbo-alphabet",
    "What does the dot below a letter do?",
    [
      "It marks the letter as silent",
      "It makes a separate letter with its own sound — ị is not i",
      "It shows the word is borrowed",
      "Nothing — it is decoration",
    ],
    1,
    "The record: the dot below is a letter-maker, not a decoration. Drop the dot and you change the word: ụlọ is a house.",
  ),
  q(
    "igbo-alphabet",
    "Which set is the light vowel harmony set?",
    ["e, i, o, u", "a, ị, ọ, ụ", "a, e, i, o", "ị, ọ, ụ, ṅ"],
    1,
    "The record: the light set is a, ị, ọ, ụ; the heavy set is e, i, o, u — and a simple word draws its vowels from one set.",
  ),
  q(
    "igbo-alphabet",
    "In what year was the Ọnwụ orthography settled?",
    ["1913", "1941", "1961", "1975"],
    2,
    "The record: the Onwu Committee's official orthography, adopted 1961, settled a thirty-year orthography controversy.",
  ),

  /* ---------------- THE TRUE SYMBOLS ---------------- */
  q(
    "symbols",
    "How does Chukwu stand in the register of symbols?",
    [
      "By a carved figure of an elder",
      "By name and symbol only — no face, no statue of human or animal likeness",
      "By the python and the crescent",
      "By the ofo staff",
    ],
    1,
    "The record: Chukwu has no image in the tradition — he is named first in prayer and approached through intermediaries; the mark is the practice: name, nzu, kola, ofo prayer.",
  ),
  q(
    "symbols",
    "What does the omu — the young palm frond — declare when it is fixed on land or a thing?",
    [
      "The land is for sale",
      "A market will be held there",
      "The land or thing is protected — do not touch",
      "A shrine will be built there",
    ],
    2,
    "The record: omu fixed on land or objects means protected, do not touch. Its standing in the register is moderate — ritual use documented, the protected-mark standing resting on our own record.",
  ),
  q(
    "symbols",
    "What does “Onye wetara ọjị, wetara ndụ” mean?",
    [
      "He who plants kola owns the land",
      "He who brings kola brings life",
      "The kola is broken at funerals only",
      "Kola is the food of the ancestors alone",
    ],
    1,
    "The record: no serious talk stands before the kola. It is hospitality, goodwill, peace-making, and the link between human beings and the divine (Kanu, 2020).",
  ),
  q(
    "symbols",
    "In the reading of the kola lobes, what does four stand for?",
    [
      "Distinction",
      "Celebration",
      "The ordinary blessing of the four market days",
      "A warning",
    ],
    2,
    "The record: three lobes for distinction, four for the ordinary blessing of the four market days — Eke, Orie, Afo, Nkwo — six for celebration.",
  ),
  q(
    "symbols",
    "Which symbol's sign — the white ram and thunder — is HELD ON OUR RECORD rather than proven?",
    ["Ikenga", "Amadioha", "Ofo", "Nzu"],
    1,
    "The record states it plainly: Amadioha's white ram and thunder stand on our own scholarly ground; web corroboration is thin, and the register says so.",
  ),
  q(
    "symbols",
    "Which of these is NOT Igbo, and stands excluded from the register?",
    ["Nsibidi", "Uli", "Adinkra — the Akan signs of Ghana", "Omu"],
    2,
    "The record: Adinkra is Akan, of Ghana; the veve are Haitian Vodou; stock signs carry no ancient grounding. Only the true symbols stand in the register.",
  ),

  /* ---------------- YORUBA RELIGION ---------------- */
  q(
    "yoruba-religion",
    "Who stands at the head of Ìṣẹ̀ṣe?",
    ["Ọ̀rúnmìlà", "Olódùmarè — Ọlọ́run, Owner of the Sky", "Ṣàngó", "Èṣù"],
    1,
    "The record: one supreme being, remote from daily cult, with no temples, priesthood, or images of his own — the orishas administer the world under him (Idowu, 1962).",
  ),
  q(
    "yoruba-religion",
    "On how many signs — odù — can an Ifá casting land?",
    ["16", "64", "256", "401"],
    2,
    "The record: 256 odù — 16 principal and 240 in combination — each carrying a body of memorized verses. UNESCO inscribed Ifá in 2008.",
  ),
  q(
    "yoruba-religion",
    "What is orí?",
    [
      "The divining chain",
      "The personal divinity, chosen before birth, whose assent every blessing needs",
      "The king's crown",
      "A festival drum",
    ],
    1,
    "The record: “no divinity blesses a man without the consent of his orí” — destiny is chosen, carried on one's own head, and negotiated with for life.",
  ),
  q(
    "yoruba-religion",
    "What is àṣẹ?",
    [
      "A market tax",
      "The power-to-make-things-happen, flowing from Olodumare through the orishas, ancestors, and the spoken word",
      "The name of the four-day week",
      "A priestly title",
    ],
    1,
    "The record: àṣẹ is why speech matters in this tradition — the word is not description, it is an instrument (Thompson, 1983).",
  ),
  q(
    "yoruba-religion",
    "Which of these stands in the record as THEORY — not proven?",
    [
      "Oduduwa's migration from the East as literal history",
      "Ilé-Ifẹ̀ is the tradition's sacred city",
      "Egungun festivals are documented across Yorubaland",
      "Each orisha has its priesthood and festival days",
    ],
    0,
    "The record: the Oduduwa tradition is documented and honored as tradition; the migration as a historical event is not established by archaeology or linguistics.",
    true,
  ),

  /* ---------------- YORUBA LANGUAGE ---------------- */
  q(
    "yoruba-language",
    "How many level tones does Yoruba carry?",
    ["Two", "Three — high, mid, and low", "Four", "None — tone is emphasis only"],
    1,
    "The record: three level tones, written with diacritics — the oko set gives “hoe,” “vehicle/car,” “husband,” and “spear/stone” as the pattern moves.",
  ),
  q(
    "yoruba-language",
    "Who founded the Latin-script written tradition of Yoruba?",
    [
      "Leo Frobenius",
      "Samuel Ajayi Crowther — Vocabulary in 1843, Grammar in 1852",
      "Ida Ward",
      "Wande Abimbola",
    ],
    1,
    "The record: Crowther, a Yoruba man enslaved, liberated, and educated in Sierra Leone, later led the Bible translation that fixed the standard written form and became the first African Anglican bishop.",
  ),
  q(
    "yoruba-language",
    "What is òwe?",
    [
      "The proverb — knowledge in carried form, quoted to settle arguments and teach",
      "The divining chain",
      "A tone mark",
      "The respectful greeting",
    ],
    0,
    "The record: Owomoyela's Yoruba Proverbs (2005) catalogues over 5,000. Before the dictionary, there was the proverb.",
  ),
  q(
    "yoruba-language",
    "“Òwe l'ẹṣin ọ̀rọ̀” — a proverb is what?",
    [
      "The horse of speech — when speech is lost, the proverb is used to find it",
      "The king's horse",
      "A burden to carry",
      "The last word in court",
    ],
    0,
    "The record: the culture states the principle itself in a proverb — proverbs are how Yoruba knowledge was built to be carried in memory and spoken at the right moment.",
  ),
  q(
    "yoruba-language",
    "Which of these stands in the record as THEORY — not proven?",
    [
      "Yoruba is an isolating language",
      "Yoruba was written in Ajami",
      "Yoruba as a direct descendant of ancient Egyptian",
      "Crowther's Grammar appeared in 1852",
    ],
    2,
    "The record: rejected by mainstream historical linguistics — Yoruba is demonstrated Niger-Congo by the comparative method, and no regular sound correspondences to Egyptian have been produced.",
    true,
  ),

  /* ---------------- YORUBA LEARNING PATH ---------------- */
  q(
    "yoruba-learning-path",
    "What stands first on the learning path, before vocabulary?",
    ["Proverbs", "Sounds and tones", "Ifá verse", "The dictionary"],
    1,
    "The record: Stage 0 is the ear — in Yoruba pitch is spelling, and the ear is retrained before bad habits set.",
  ),
  q(
    "yoruba-learning-path",
    "How many letters stand in the Yoruba alphabet?",
    ["26", "25 — 18 consonants and 7 vowels", "36", "30"],
    1,
    "The record: 25 letters; the dot below makes ẹ and ọ separate letters from e and o, and ṣ sounds “sh.”",
  ),
  q(
    "yoruba-learning-path",
    "What is the field's honest planning figure for an English speaker to reach working proficiency in Yoruba?",
    [
      "Six weeks of app study",
      "Roughly 44 weeks of full-time study (the FSI figure)",
      "One semester of evenings",
      "It cannot be estimated",
    ],
    1,
    "The record: the U.S. Foreign Service Institute schedules Yoruba among its long-course languages — tone must be trained into the ear, not read off a page.",
  ),
  q(
    "yoruba-learning-path",
    "Which of these stands in the record as THEORY — not proven?",
    [
      "Mosadomi's Yorùbá Yé Mi is free online through COERLL",
      "Fluency in weeks by app or shortcut",
      "Stage 5 reads Ifá verse as appreciation, not initiation",
      "Greetings stand early on the path",
    ],
    1,
    "The record: no evidence supports the shortcut promise for a tonal language learned by an adult without speakers around him. Apps can drill vocabulary; they do not install an ear.",
    true,
  ),

  /* ---------------- SWAHILI LANGUAGE ---------------- */
  q(
    "swahili-language",
    "What engine does Swahili grammar run on?",
    [
      "Arabic verb roots",
      "The Bantu noun-class system — prefixes echoing through the whole sentence",
      "Tone, like Yoruba",
      "Word endings for tense and number",
    ],
    1,
    "The record: mtoto mmoja anasoma / watoto wawili wanasoma — the class prefix moves through verb, adjective, and pronoun. The engine is African and Bantu.",
  ),
  q(
    "swahili-language",
    "Dini, sheria, biashara, safari — these words entered Swahili from which layer?",
    ["Portuguese", "German", "Arabic — carried in by trade and Islam", "Persian royal courts"],
    2,
    "The record: the Arabic layer is concentrated in religion, law, trade, seafaring, and abstract terms — a trade ledger written into speech (TUKI; Krumm, 1940).",
  ),
  q(
    "swahili-language",
    "The Utendi wa Tambuka, among the earliest dated Swahili manuscripts, is dated to what year?",
    ["1107", "1498", "1728", "1885"],
    2,
    "The record: dated 1728, by Mwengo bin Athumani — Swahili was a written, literary language in Arabic letters long before it was printed in Latin ones.",
  ),
  q(
    "swahili-language",
    "Which of these stands in the record as THEORY — not proven?",
    [
      "Swahili as a Persian creation",
      "Swahili is official in Tanzania and Kenya",
      "Swahili spread inland along the caravan routes",
      "UNESCO proclaimed World Kiswahili Language Day in 2021",
    ],
    0,
    "The record: the linguistics are settled against it — grammar, sound system, and core vocabulary are Bantu (Nurse & Hinnebusch, 1993). The Shirazi tradition is a legitimating genealogy, not the language's origin.",
    true,
  ),

  /* ---------------- SWAHILI WORLD ---------------- */
  q(
    "swahili-world",
    "Which city-state was the greatest of the coast chain?",
    ["Lamu", "Kilwa Kisiwani — its Great Mosque the largest in sub-Saharan Africa of its age", "Sofala", "Malindi"],
    1,
    "The record: Kilwa controlled the gold trade from Sofala; Ibn Battuta, visiting in 1331, called it one of the most beautiful and well-constructed cities in the world.",
  ),
  q(
    "swahili-world",
    "What ran the coast's trade system?",
    [
      "Portuguese caravels",
      "The monsoon winds — south on the winter monsoon, home on the summer one",
      "The trans-Saharan caravans",
      "Steamships",
    ],
    1,
    "The record: the Indian Ocean was a single trading world centuries before Europeans entered it, and the monsoon was its timetable.",
  ),
  q(
    "swahili-world",
    "When did Fort Jesus fall, ending Portuguese rule on the coast north of Mozambique?",
    ["1505", "1596", "1698 — after a three-year siege", "1830"],
    2,
    "The record: the coast outlasted the empire that came to take it — Fort Jesus, built 1593–96, fell in 1698.",
  ),
  q(
    "swahili-world",
    "Which of these stands in the record as THEORY — not proven?",
    [
      "The Shirazi prince-foundation as literal history",
      "Kilwa minted its own copper coins",
      "Zheng He's fleets reached the coast",
      "Islam reached the coast by trade from roughly the 8th century",
    ],
    0,
    "The record: the tradition is documented in the chronicles; as literal history it is not sustained — archaeology shows the stone towns growing from local African settlement.",
    true,
  ),

  /* ---------------- EGYPT CROSS-REFERENCES ---------------- */
  q(
    "egypt-cross-references",
    "What is the strongest documented Egypt–West Africa connection in the record?",
    [
      "A shared language origin",
      "The Sahel road — contact by caravan: gold going north, books and faith coming south, for centuries",
      "A migration of the Yoruba out of Egypt",
      "Egyptian priests founding Ifá",
    ],
    1,
    "The record: al-Bakri (c. 1068), Mansa Musa in Cairo (1324, recorded by al-Umari), Ibn Battuta in Mali (1352–53) — a shared road, proven by the men who traveled it and wrote it down.",
  ),
  q(
    "egypt-cross-references",
    "In the standard classification, Yoruba is Niger-Congo. Ancient Egyptian is what?",
    ["Niger-Congo as well", "Afroasiatic", "Nilo-Saharan", "Unclassified"],
    1,
    "The record: the comparative method has produced no demonstrated genealogical link between Yoruba and Egyptian — resemblance is not descent (Greenberg, 1963).",
  ),
  q(
    "egypt-cross-references",
    "What did Willett's archaeology establish about the Ife heads?",
    [
      "That they were made by a Greek colony",
      "That they are Yoruba work of the 12th–15th centuries — Frobenius's Atlantis claim rejected",
      "That they were imported from Egypt",
      "That they cannot be dated",
    ],
    1,
    "The record: the claim and its rejection are both documented. The rejection is the proven part: Ife art is Yoruba art.",
  ),
  q(
    "egypt-cross-references",
    "What is a typological parallel, in this record?",
    [
      "Proof that one culture descended from another",
      "A similar solution built independently by societies facing similar questions — a mirror, not a road",
      "A word borrowed between languages",
      "A trade route",
    ],
    1,
    "The record: parallels can teach — they cannot prove travel. Parallel invention is the ordinary explanation where no transmission route is documented.",
  ),
  q(
    "egypt-cross-references",
    "Which of these stands in the record as THEORY — not proven?",
    [
      "The Sahel road carried gold north for centuries",
      "Direct orisha-to-Egyptian-god descent — Ṣàngó = Amun, Ọ̀ṣun = Isis, and the like",
      "Nok's development is treated as indigenous",
      "Diop's descent claims were debated and not adopted at the 1974 Cairo symposium",
    ],
    1,
    "The record: no documentary, archaeological, or linguistic chain supports the equations; they rest on resemblance of domains, which is the typological pattern. Honored as belief where held — not filed as history.",
    true,
  ),

  /* ---------------- VODOU ---------------- */
  q(
    "vodou",
    "Under what one God do the lwa serve in Vodou?",
    ["Olodumare, by that name", "Bondye — the Good God, remote and supreme", "The Baron", "No God stands above the lwa"],
    1,
    "The record: Bondye, from French Bon Dieu, stands remote and supreme — exactly as Olodumare stands above the orishas (Métraux, 1958).",
  ),
  q(
    "vodou",
    "Who is Legba in Vodou?",
    [
      "The gatekeeper and messenger, first saluted at every ceremony — from the Fon Legba and the Yoruba Èṣù/Elegba",
      "The sea sovereign",
      "The keeper of the dead",
      "A New World creation with no African root",
    ],
    0,
    "The record: the crossroads officer himself, aged into an old man with a crutch at the gate.",
  ),
  q(
    "vodou",
    "What are Rada and Petwo?",
    [
      "Two rival religions",
      "Nations inside the one religion — Rada African-born, cool and ordered; Petwo Creole-born, hot and fierce",
      "The priest and the priestess",
      "Two islands where Vodou is practiced",
    ],
    1,
    "The record: Rada is the memory of home; Petwo is the temper of the place they were brought to. The religion keeps both, on purpose.",
  ),
  q(
    "vodou",
    "Under what law was Vodou born in 1685?",
    [
      "The Haitian constitution",
      "The Code Noir — which ordered Catholic baptism and forbade the public exercise of any other religion",
      "The concordat of 1860",
      "No law touched it",
    ],
    1,
    "The record: Vodou was born illegal — its shape, hidden and family-held, is what a religion looks like when the law orders it not to exist.",
  ),
  q(
    "vodou",
    "Which of these stands in the record as THEORY — not proven?",
    [
      "The uprising of 22–23 August 1791 opened the Haitian Revolution",
      "Haiti recognized Vodou in law in 2003",
      "“The pact with the devil” at Bois Caïman",
      "Refugees from Saint-Domingue reached New Orleans in 1809–10",
    ],
    2,
    "The record: no historical source records any such pact; the ceremony's recorded prayer calls on the God of the oppressed against the god of the masters. The claim is theology aimed at Haiti, not history about it.",
    true,
  ),

  /* ---------------- HOODOO ---------------- */
  q(
    "hoodoo",
    "What is hoodoo, in the record's own distinction?",
    [
      "An organized religion with temples and clergy",
      "A folk practice — a craft of working knowledge, not a religion you join",
      "Another name for Vodou",
      "A church founded in New Orleans",
    ],
    1,
    "The record: Vodou is a religion you belong to. Hoodoo is a craft you practice (Chireau, 2003; Hurston, 1931).",
  ),
  q(
    "hoodoo",
    "Who wrote the foundational insider account “Hoodoo in America” (1931)?",
    ["Harry Middleton Hyatt", "Zora Neale Hurston — who apprenticed herself to New Orleans conjure doctors", "Marie Laveau", "Franz Boas"],
    1,
    "The record: Hurston recorded the rites, formulas, and doctor lineages from inside, then expanded the account in Mules and Men (1935).",
  ),
  q(
    "hoodoo",
    "What is a mojo hand?",
    [
      "A card trick",
      "A small flannel bag of roots, herbs, minerals, and personal concerns — dressed with oil, fed, and carried on the person",
      "A priest's staff",
      "A divining chain",
    ],
    1,
    "The record: the mojo is a technology with a theory inside it — power can be gathered, contained, fed, and carried. That theory has a Kongo name and an American address.",
  ),
  q(
    "hoodoo",
    "Which of these stands in the record as THEORY — not proven?",
    [
      "The Clotilda reached Mobile Bay in 1860",
      "Hoodoo as one surviving African religion, transplanted whole as a church",
      "Hyatt interviewed some 1,600 practitioners",
      "Turner documented some 4,000 African-derived items in Gullah speech",
    ],
    1,
    "The record: the scholarly record shows a folk-practice synthesis — African in root and grammar, American in assembly, never an organized religion with doctrine or membership.",
    true,
  ),

  /* ---------------- WHERE THE RELICS ARE ---------------- */
  q(
    "relics",
    "Where does the main Igbo-Ukwu bronze corpus stand today?",
    [
      "The British Museum",
      "National Museum Lagos (NCMM) — excavated for the Nigerian Department of Antiquities",
      "Cambridge MAA",
      "Igbo-Ukwu itself",
    ],
    1,
    "The record: Shaw excavated for the Nigerian Department of Antiquities (1959–60); only five pieces, from the 1938 find and donated by F.W. Carpenter, stand in the British Museum. Igbo-Ukwu is not a loot case.",
  ),
  q(
    "relics",
    "What is the largest documented Igbo-related archive abroad?",
    [
      "The Oldman collection at the British Museum",
      "Cambridge MAA's Northcote Thomas collection — over 2,000 objects housed, 3,600+ in the 2024 count",
      "The Met's Rockefeller collection",
      "The Fowler's Wellcome core",
    ],
    1,
    "The record: Thomas collected in 1909–13 as government anthropologist, by trade, barter, payment, and gift; the two counts differ because they count differently, and the record states the range.",
  ),
  q(
    "relics",
    "What happened at Arochukwu on 28 December 1901?",
    [
      "The Ibini Ukpabi shrine was dynamited in the Aro Expedition",
      "The shrine's objects were shipped to London",
      "The oracle was moved to Lagos",
      "The Eze Aro signed a treaty",
    ],
    0,
    "The record: destruction, not loot — no named shrine object is traced to any museum. The oracle was later revived, and the grove stands today as a heritage site.",
  ),
  q(
    "relics",
    "The famous three-tier horned figure at the British Museum (Af1949,46.192), long shown as an ikenga, is now catalogued as what?",
    ["Yoruba", "Igala — not Igbo", "Edo", "Nok"],
    1,
    "The record keeps the caution on its face: the Museum now catalogues the piece as Igala. Neighboring peoples' work is never presented as Igbo in this area.",
  ),
  q(
    "relics",
    "How many completed Igbo-specific foreign restitutions were found in the published record searched?",
    ["Seven", "Three", "One — a single ikenga", "None"],
    3,
    "The record: every headline Nigerian return of 2021–2026 is Benin/Edo or another people's. Igbo-Ukwu's claim is internal — access from Lagos, declined on security grounds; the remedy standing is digitisation and replicas.",
  ),

  /* ---------------- DRESS AND ADORNMENT ---------------- */
  q(
    "dress-and-adornment",
    "In the isiagu's name, agụ — the animal the name speaks of — is which animal?",
    [
      "The lion",
      "The leopard — the woven head is the lion, which came on the imported cloth; the name stayed the people's own",
      "The tiger",
      "The elephant",
    ],
    1,
    "The record: agụ is the leopard, the apex predator of Igbo cosmology. The lion's head arrived printed on imported European velvet; Igbo elites adopted the cloth and kept their own name for it.",
  ),
  q(
    "dress-and-adornment",
    "Who was the isiagu traditionally reserved for?",
    [
      "Traders and farmers",
      "Titled men — chiefs and title holders such as Nze, Ozo, and Ichie; a man received it with his chieftaincy title",
      "Priests alone",
      "Only the Eze Nri",
    ],
    1,
    "The record: the isiagu was given to a man when he received a chieftaincy title. Today it is worn widely, by men and women both, at weddings, title-taking, festivals, and coronations.",
  ),
  q(
    "dress-and-adornment",
    "George cloth — jioji — is woven at Akwete. Its designs were inspired by imports from where?",
    ["Madras and Pulicat, in India", "Manchester, in England", "Venice, in Italy", "Kyoto, in Japan"],
    0,
    "The record: Akwete's women weavers took the striped and checked patterns of Indian Madras cloth and transformed them on their own vertical looms into a ceremonial cloth of their own.",
  ),
  q(
    "dress-and-adornment",
    "What is the okpu ozo?",
    [
      "A knitted wool cap in leopard stripes",
      "The sacred feathered red cap of the Nze na Ozo title holders, presented at the capping ceremony",
      "A bride's beaded crown",
      "A warrior's helmet of palm leaves",
    ],
    1,
    "The record: a high-crowned cap of hide, usually encircled with eight eagle feathers — paraphernalia of office, sacred, not to be touched by ordinary people. Its wearers are the red cap chiefs.",
  ),
  q(
    "dress-and-adornment",
    "What did ichi marks announce about the man who wore them?",
    [
      "That he was a trader of the Aro network",
      "That he had passed initiation into the Nze na Ozo society — nobility, authorized to cleanse abominations and confer titles",
      "That he was a dibia",
      "That he had taken the kola oath",
    ],
    1,
    "The record: the mgburuichi were regarded as Nri men — exempt from menial labor, and less likely to be taken as slaves. The Nri style's lines imitate the rays of the sun.",
  ),
  q(
    "dress-and-adornment",
    "What is uli, as dress?",
    [
      "A woven cloth of the Akwete looms",
      "The women's art of drawing on the body and walls for occasions — drawn to be seen, then to fade",
      "A style of facial scarification",
      "A beaded crown",
    ],
    1,
    "The record: uli is ephemeral by nature — what the museums hold is the record of it, drawings on paper by Igbo women of the 1930s–40s at the Pitt Rivers.",
  ),

  /* ---------------- CUSTOMS NOTES ---------------- */
  q(
    "customs-notes",
    "What is igba ita?",
    [
      "A game of chance with cowrie shells, played by men in the marketplace",
      "A divination board",
      "A market toll",
      "A title-taking rite",
    ],
    0,
    "The record: four shells tossed, the pot won on all up, all down, or two and two — documented in a university thesis on gaming among enslaved Africans, which traced the game to Barbados.",
  ),
  q(
    "customs-notes",
    "What does the record hold on earrings and Odinani?",
    [
      "Odinani forbids earrings",
      "No ancient prohibition stands — earrings are old in the Igbo craft record, forged by ironworkers by the first millennium",
      "Earrings arrived with the missions",
      "Only priests could wear them",
    ],
    1,
    "The record: coral beads were worn as earrings by men and women both, a mark of standing. The one complaint on file (IGIRIGI, 2021) is a modern opinion about fashion, not ancient law.",
  ),
];

/** The questions of one subject, in their written order. */
export function questionsForSubject(subjectId: string): StudyQuestion[] {
  return STUDY_QUESTIONS.filter((question) => question.subjectId === subjectId);
}

/** One answer, checked against the record. */
export function gradeAnswer(question: StudyQuestion, choice: number): boolean {
  return choice === question.answer;
}

export interface StudyScore {
  correct: number;
  total: number;
  /** Whole percent, rounded — the score as shown to him. */
  pct: number;
}

/**
 * Score a finished test: `answers` maps each question's index
 * within its subject to the choice he picked. Unanswered
 * questions count as not correct — the score never guesses.
 */
export function scoreTest(
  subjectId: string,
  answers: Readonly<Record<number, number>>,
): StudyScore {
  const questions = questionsForSubject(subjectId);
  let correct = 0;
  questions.forEach((question, index) => {
    const choice = answers[index];
    if (choice !== undefined && gradeAnswer(question, choice)) correct += 1;
  });
  const total = questions.length;
  return {
    correct,
    total,
    pct: total === 0 ? 0 : Math.round((correct / total) * 100),
  };
}
