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

  /* ---------------- HOW THEY SPEAK ---------------- */
  q(
    "how-they-speak",
    "What is the traditional Igbo greeting that stands all day, at any hour?",
    [
      "Ụtụtụ ọma",
      "Ndeewo — the general greeting, answered with Ndeewo",
      "Mgbede ọma",
      "Ka chi bọọ",
    ],
    1,
    "The record: in the tradition there are no specific greetings for afternoon and evening — Ndeewo and Daalụ are the traditional greetings during the day. The time-of-day forms are a modern layer, taught in schools.",
  ),
  q(
    "how-they-speak",
    "What does Nnọọ mean, and who says it?",
    [
      "“Thank you” — said by the guest on arrival",
      "“Welcome” — said by the host to the arriver",
      "“Please” — said to an elder",
      "“Sorry” — said at a funeral",
    ],
    1,
    "The record: Nnọọ is the host's welcome to the arriver. A guest receives it, then replies Ndeewo or Daalụ; it also serves as a reply to thanks.",
  ),
  q(
    "how-they-speak",
    "What does Daalụ carry besides thanks?",
    [
      "A blessing on the house",
      "Encouragement to a person at work — from Da alụ ọlụ, “keep up the work”",
      "A farewell until morning",
      "A call for the gathering's attention",
    ],
    1,
    "The record: Echeruo's dictionary gives Daalụ from Da alụ ọlụ — the verb daa carries “keep doing”, so Daalụ is thanks and encouragement both, and Daalụ ọrụ is itself the greeting to a person working.",
  ),
  q(
    "how-they-speak",
    "At a kola-nut prayer, what response seals the prayer?",
    [
      "Kwenu",
      "Ndeewo",
      "Ise — “So be it”",
      "Biko",
    ],
    2,
    "The record: Ise (Isee) is the attested assent that seals a prayer or blessing — the prayer ends and all present respond “Ise”, as Ikenga-Metuh documented in 1985.",
  ),
  q(
    "how-they-speak",
    "Which of these stands in the record as THEORY — not proven?",
    [
      "Ndeewo is the traditional greeting during the day",
      "Ise is the response that seals a prayer",
      "The elder-in-the-tree-tops proverb, as proven to a scholarly-edition standard",
      "Daalụ is both thanks and encouragement at work",
    ],
    2,
    "The record: “What an elder sees sitting on the ground, a youth cannot see from the top of a tree” is widely collected, but stands THEORY — not proven to a scholarly-edition standard in the report's search.",
    true,
  ),

  /* ---------------- THE LAND AND ITS CREATURES ---------------- */
  q(
    "the-land-and-its-creatures",
    "What is the proven main creature risk in the southeast?",
    [
      "Tsetse flies and sleeping sickness",
      "Mosquitoes — falciparum malaria, endemic and year-round",
      "The emperor scorpion",
      "Leishmaniasis from sandflies",
    ],
    1,
    "The record: malaria, mainly Plasmodium falciparum, is endemic and year-round across Nigeria; CDC guidance recommends prophylaxis for all travellers, and Anopheles bite mainly dusk to dawn.",
  ),
  q(
    "the-land-and-its-creatures",
    "A snake bites. What course does the record's WHO guidance direct?",
    [
      "A tight tourniquet and herbal first aid",
      "Cut and suck the wound",
      "Immobilise the person, splint the limb, and transport to a health facility without delay — antivenom is the only specific treatment",
      "Apply a black stone and wait",
    ],
    2,
    "The record: WHO — move away, remove rings and tight items, immobilise and splint, facility without delay. Never a tight tourniquet; avoid incision, suction, black stones, and herbal first aid.",
  ),
  q(
    "the-land-and-its-creatures",
    "When does the record place the highest combined snake and human activity in the southeast?",
    [
      "December to February, the harmattan",
      "April to August, in the wet season",
      "Only on dry-season nights",
      "March alone",
    ],
    1,
    "The record: Akani's 16-year field study found above-ground activity of all venomous snakes peaked in the wet season, correlating most strongly with human activity April–August.",
  ),
  q(
    "the-land-and-its-creatures",
    "The emperor scorpion's sting stands in the record as what?",
    [
      "Deadly without antivenom",
      "Mild — comparable to a bee sting for most people",
      "Completely painless",
      "A proven cause of river blindness",
    ],
    1,
    "The record: Pandinus imperator, the big black rainforest scorpion of southern Nigeria — its sting is mild for most people, and adults prefer to pinch.",
  ),
  q(
    "the-land-and-its-creatures",
    "Which of these stands in the record as THEORY — not proven?",
    [
      "Malaria is endemic and year-round",
      "The five-sacred-animals list as a canonical set",
      "Anopheles bite mainly dusk to dawn",
      "WHO directs facility, immobilise, antivenom for snakebite",
    ],
    1,
    "The record: the neat five-sacred-animals list was found only on a local blog and stands THEORY — not proven as a canonical set. The tortoise and leopard are genuinely symbolic; the list is not proven.",
    true,
  ),

  /* ---------------- PLACES TO SEE ---------------- */
  q(
    "places-to-see",
    "Igbo-Ukwu's bronzes are radiocarbon-dated to when?",
    [
      "The 15th century",
      "The 9th–10th century — the oldest known bronze castings in West Africa",
      "The 1st century BCE",
      "The 19th century",
    ],
    1,
    "The record: Shaw's excavations at Igbo Isaiah, Igbo Richard, and Igbo Jonah yielded some 700 copper and bronze objects and about 165,000 beads, dated 9th–10th century.",
  ),
  q(
    "places-to-see",
    "What is the Ogbunike Caves' UNESCO standing?",
    [
      "An inscribed World Heritage Site",
      "On the Tentative List since 2007 (Ref. 5174) — NOT an inscribed World Heritage Site",
      "Rejected by UNESCO",
      "A UNESCO regional office",
    ],
    1,
    "The record: Tentative List since 8 October 2007, submitted by NCMM — despite local signage claiming otherwise. Descent is by about 317 steps; bring a torch.",
  ),
  q(
    "places-to-see",
    "What stands proven about Mbari houses for a visitor today?",
    [
      "They are built new every dry season",
      "They have not been built since the 1960s and little trace remains — the way to see them is G.I. Jones's photographs",
      "A cement Mbari in Owerri is the region's top tourist site",
      "They were all moved to Lagos",
    ],
    1,
    "The record: Mbari were left to decay and return to Ala by design; none have been built since the 1960s. Jones photographed them in the 1930s; the photographs stand at Cambridge MAA.",
  ),
  q(
    "places-to-see",
    "The Ojukwu Bunker was built when, and how deep?",
    [
      "In 1960, 10 feet deep",
      "April to June 1968, in 90 days, 26.9 feet deep",
      "In 1970, after the war ended",
      "In 1959, 100 feet deep",
    ],
    1,
    "The record: the “Subterranean Office of the Government of Biafra” — parlour, secretary's room, kitchen, bathroom, and store — built in 90 days in 1968, an annex of the National War Museum, Umuahia.",
  ),
  q(
    "places-to-see",
    "Which of these stands in the record as THEORY — not proven?",
    [
      "Igbo-Ukwu was excavated by Thurstan Shaw",
      "A Nike Art Gallery in Enugu, as the listicles describe it",
      "The National Museum of Unity, Enugu, was established in 1972",
      "The Ogbunike Caves stand on UNESCO's Tentative List",
    ],
    1,
    "The record: listings conflate Nike Lake Resort (proven as a resort), the famous Nike Art Gallery in Lagos, and an Enugu gallery for which no primary source was retrieved — THEORY, not proven on this record.",
    true,
  ),

  /* ---------------- DEEP ORIGINS — MOROCCO ---------------- */
  q(
    "deep-origins-morocco",
    "What do the Jebel Irhoud fossils show?",
    [
      "A skull modern in every feature",
      "A modern-looking face and teeth combined with a large, elongated, archaic-looking braincase",
      "The first written language",
      "A single family buried together",
    ],
    1,
    "The record: 22 specimens from at least five individuals — the mosaic of modern face and archaic braincase is the point: modern features appear in different places at different times.",
  ),
  q(
    "deep-origins-morocco",
    "How was Jebel Irhoud dated?",
    [
      "By radiocarbon on the bones themselves",
      "By thermoluminescence of heated flints from the same deposits — about 315,000 ± 34,000 years",
      "By the pottery layers above it",
      "By Moroccan king lists",
    ],
    1,
    "The record: Richter et al. (2017) — the flints' thermoluminescence pushed the oldest securely dated Homo sapiens fossils back by about 100,000 years.",
  ),
  q(
    "deep-origins-morocco",
    "What are the Bizmoune Cave beads?",
    [
      "Glass trade beads, 2,000 years old",
      "33 perforated sea-snail shell beads, at least 142,000 years old — the oldest shell beads yet recovered",
      "Gold beads from Igbo-Ukwu",
      "Beads from the Taforalt burials",
    ],
    1,
    "The record: Sehasseh et al. (2021) — Tritia gibbosula beads from Bizmoune Cave near Essaouira, evidence of symbolic behaviour in early Middle Stone Age North Africa.",
  ),
  q(
    "deep-origins-morocco",
    "Which of these stands in the record as THEORY — not proven?",
    [
      "Jebel Irhoud holds fossils about 300,000 years old",
      "The weakly structured stem is the settled replacement for the pan-African picture",
      "The pan-African framework is the currently favoured one",
      "Taforalt genomes link North and sub-Saharan Africa",
    ],
    1,
    "The record: Ragsdale et al. (2023) is a competing quantitative model — THEORY, not a settled replacement. The favoured framework remains the subdivided pan-African one (Scerri 2018).",
    true,
  ),

  /* ---------------- THE DEEP WEST AFRICAN RECORD ---------------- */
  q(
    "deep-west-african-record",
    "What does the Shum Laka DNA show about the four children?",
    [
      "They were the direct ancestors of all Bantu speakers",
      "Their ancestry is most similar to present-day hunter-gatherers of western Central Africa — later Bantu speakers are not descended substantially from that population",
      "They carried ancestry from outside Africa",
      "They were Nile Valley farmers",
    ],
    1,
    "The record: Lipson et al. (2020) — all four, at about 8,000 and about 3,000 years ago, in what linguists regard as the probable Bantu homeland.",
  ),
  q(
    "deep-west-african-record",
    "One Shum Laka boy, buried about 8,000 years ago, carried what?",
    [
      "A written inscription in an early script",
      "The deeply divergent Y-chromosome haplogroup A00, found today almost exclusively in the same region",
      "Iron tools in his grave",
      "A bronze crown",
    ],
    1,
    "The record: A00 is among the deepest known Y-chromosome lineages — deep, distinct lineages stood in this region for tens of thousands of years.",
  ),
  q(
    "deep-west-african-record",
    "What stands proven about ancient DNA from Nigeria itself?",
    [
      "A published sequence of Igbo genomes reaching back 10,000 years",
      "No ancient DNA from Nigeria has been published in the sources read — Igbo ancestry before recent centuries is inferred, not measured",
      "DNA proved a direct Moroccan origin for the Igbo",
      "Iwo Eleru yielded a complete genome",
    ],
    1,
    "The record: the anchors near the region are North, East, and Southern African. The absence is the archive's rot in the tropics — not evidence people were absent.",
  ),
  q(
    "deep-west-african-record",
    "Which of these stands in the record as THEORY — not proven?",
    [
      "Iwo Eleru is a burial about 13,000 years old",
      "The Iwo Eleru skull's meaning — admixture, relict population, or isolation",
      "Shum Laka held burials about 8,000 and about 3,000 years ago",
      "Gobero holds about 200 burials",
    ],
    1,
    "The record: three explanations for the skull's archaic features circulate; none is proven, and no DNA has been recovered from Iwo Eleru.",
    true,
  ),

  /* ---------------- IRON, FARMING, AND IGBO-UKWU ---------------- */
  q(
    "iron-farming-and-igbo-ukwu",
    "Yam genomics shows white Guinea yam was domesticated from what?",
    [
      "A savanna grass",
      "A forest species, with yam agriculture expanding from the Niger River basin",
      "An imported Asian tuber",
      "The oil palm",
    ],
    1,
    "The record: Scarcelli et al. (2019) — Dioscorea rotundata from the forest species D. praehensilis, supporting the Niger vicinity as a major cradle of African agriculture.",
  ),
  q(
    "iron-farming-and-igbo-ukwu",
    "Nok iron stands securely by when?",
    [
      "2000 BCE",
      "About 550 BCE — the Taruga furnaces",
      "100 CE",
      "The 9th century, with Igbo-Ukwu",
    ],
    1,
    "The record: 13 furnaces at Taruga, excavated by Bernard Fagg — Nok iron securely by at least about 550 BCE, possibly 750–550 BCE.",
  ),
  q(
    "iron-farming-and-igbo-ukwu",
    "Isotope analysis of Igbo-Ukwu's metal indicates what?",
    [
      "It was imported from Europe",
      "It is of local origin — lead consistent with Abakaliki-area sources",
      "It was cast in Nok workshops",
      "It is meteoric iron",
    ],
    1,
    "The record: local metal, long before European contact — 700+ objects and about 165,000 beads in a wealthy ritual centre of the 9th–11th centuries.",
  ),
  q(
    "iron-farming-and-igbo-ukwu",
    "Which of these stands in the record as THEORY — not proven?",
    [
      "Igbo-Ukwu held 700+ copper-alloy objects",
      "Lejja smelting in 2000 BCE",
      "Nok terracottas appear from about 900 BCE",
      "Shaw excavated Igbo-Ukwu in 1959 and 1964",
    ],
    1,
    "The record: Eze-Uzomaka et al. (2024) themselves call Lejja's oldest dates controversial and contested; the secure regional iron horizon is about 750–550 BCE.",
    true,
  ),

  /* ---------------- THE BANTU QUESTION ---------------- */
  q(
    "the-bantu-question",
    "Where do the converging lines of evidence place the Bantu homeland?",
    [
      "The Nile Valley",
      "The Nigeria–Cameroon borderland, with Benue-Congo diversity centred on Nigeria",
      "South Africa",
      "The centre of the Congo Basin",
    ],
    1,
    "The record: greatest Bantu diversity in the northwest, Benue-Congo diversity centred near the Niger–Benue confluence, and Shum Laka's describers naming western Cameroon the probable homeland.",
  ),
  q(
    "the-bantu-question",
    "What is Igbo's classification?",
    [
      "A Bantu language of the Benue-Congo branch",
      "Niger-Congo → Benue-Congo → Igboid — a cousin of Bantu within Benue-Congo, not Bantu itself",
      "Afroasiatic, like Hausa",
      "An isolate with no known relatives",
    ],
    1,
    "The record: Britannica — Igboid is a subbranch of Benue-Congo. Bantu is a separate, nested subgroup inside Bantoid. Igbo was never reclassified as Bantu.",
  ),
  q(
    "the-bantu-question",
    "Older books call Igbo “Kwa” and newer ones “Benue-Congo / Volta-Niger”. What does the record hold?",
    [
      "Igbo was reclassified as Bantu",
      "The labels name the same relationship differently — Igbo was never reclassified as Bantu in any of them",
      "The newer books are simply wrong",
      "Kwa is a branch of Afroasiatic",
    ],
    1,
    "The record: Williamson (1989), Williamson & Blench (2000), and current Volta-Niger schemes label the same grouping; Güldemann questioned the divisions — the relationship stands, the labels shift.",
  ),
  q(
    "the-bantu-question",
    "Which of these stands in the record as THEORY — not proven?",
    [
      "Proto-Bantu is reconstructed from 500+ related languages",
      "Armstrong's 4,000–6,000-year figure for Igbo's separation, resting on glottochronology",
      "The dispersal of Bantu-speaking farmers happened",
      "Igbo is not a Bantu language",
    ],
    1,
    "The record: glottochronology's constant-rate assumption is widely criticised — 4,000–6,000 years is an estimate, consistent with long presence but not proof of it.",
    true,
  ),

  /* ---------------- THE ERI TRADITION ---------------- */
  q(
    "the-eri-tradition",
    "What does history — apart from the tradition's own charter — hold about Nri?",
    [
      "Nri's priests ruled by a standing army",
      "Nri's priestly network — title-taking, cleansing, dispute settlement, without an army — is a documented institution that spread shared Igbo forms",
      "Nri was a coastal port",
      "The Nri institution was a colonial invention",
    ],
    1,
    "The record: the institution is history; its sky-descent charter is tradition. Both statements are held at once, and separately.",
  ),
  q(
    "the-eri-tradition",
    "How does the record hold the Nri institution and its charter?",
    [
      "Both as archaeology",
      "The institution as history, the charter as traditional knowledge — set beside the scholarship, never merged",
      "Both as colonial fabrication",
      "The charter disproves the institution",
    ],
    1,
    "The record: archaeology can neither confirm nor refute the tradition's account, and this area does not pretend otherwise.",
  ),
  q(
    "the-eri-tradition",
    "Which of these stands in the record as THEORY — not proven?",
    [
      "The conversion of the Nri king list into firm calendar dates",
      "Nri's priestly network existed",
      "Jeffreys recorded the Eri tradition in 1956",
      "The tradition names Eri's children",
    ],
    0,
    "The record: the reconstructions disagree by centuries — Eri in 948 CE, Ìfikuánim from 1043, about 1225, or Eri's settlement as late as the 1500s. No one of these dates is proven.",
    true,
  ),

  /* ---------------- SAY THIS, NOT THAT ---------------- */
  q(
    "say-this-not-that",
    "Per the EUAA's advisor source, if Biafra-linked content is found on a phone at a southeast checkpoint, what happens?",
    [
      "Nothing — a phone is private",
      "It is treated as an offense — arrest, detention, or being made to “bail” oneself, another word for extortion",
      "A small fine at the next police station",
      "The phone is photographed and handed back",
    ],
    1,
    "The record: EUAA, Nigeria Country Focus §2.9.1 — security forces are “negatively disposed” to any expression of sympathy with the Biafran cause, and phone content is treated as an offense at checkpoints.",
  ),
  q(
    "say-this-not-that",
    "What does the FCDO say photography of government, military buildings, and airports may lead to?",
    [
      "A verbal warning",
      "Arrest",
      "A permit issued on the spot",
      "Confiscation of the camera only",
    ],
    1,
    "The record: FCDO, “Using cameras in secure areas” — “Photography of government, military buildings and airports may lead to arrest.” Smartraveller carries the same line for military and police locations and personnel.",
  ),
  q(
    "say-this-not-that",
    "When was IPOB proscribed as a terrorist organisation?",
    [
      "2001",
      "20 September 2017",
      "2023, by the Enugu High Court",
      "It was never proscribed",
    ],
    1,
    "The record: the Nigeria Sanctions Committee listing — proscribed 20 September 2017; the Court of Appeal upheld the proscription in January 2025.",
  ),
  q(
    "say-this-not-that",
    "What did Governor Sanwo-Olu say of Lagos in August 2024, answering #IgboMustGo?",
    [
      "That Igbo residents should prepare to leave",
      "That Lagos “remains home to every Nigerian citizen regardless of their ethnic nationality”",
      "That Alaba market would be demolished in full",
      "Nothing stands on the record",
    ],
    1,
    "The record: the Lagos State Government distanced itself from the “reckless, divisive and dangerous rhetoric” and asked security agencies to investigate those behind the handle. Africa Check separately corrected the Alaba claim: 17 distressed buildings, not the whole market.",
  ),

  /* ---------------- DEFENSE HISTORY ---------------- */
  q(
    "defense-history",
    "In the TJX breach (2005–2007), how did the intruders first get in, per the proven record?",
    [
      "Through weak WEP Wi-Fi at a store, then on to the central payment systems",
      "Through a phishing email to the chief executive",
      "Through a compromised software update",
      "Through a help-desk password reset",
    ],
    0,
    "The record: weak WEP at a store, about 18 months inside; Gonzalez was prosecuted as ringleader and sentenced to 20 years.",
  ),
  q(
    "defense-history",
    "What was PROVEN about the Mirai botnet's creators?",
    [
      "Nothing — they were never identified",
      "Paras Jha, Josiah White and Dalton Norman pleaded guilty in December 2017",
      "A state intelligence service admitted building it",
      "The botnet was built by a security vendor",
    ],
    1,
    "The record: the three pleaded guilty (DOJ, Dec 2017). The DOJ record does not establish that they personally aimed Mirai at Dyn.",
  ),
  q(
    "defense-history",
    "In the Capital One case, what did the court-proven attack turn on?",
    [
      "A zero-day in the mail server",
      "A server-side request forgery to the cloud metadata service, with an over-broad IAM role",
      "A stolen laptop",
      "An insider selling passwords",
    ],
    1,
    "The record: SSRF to the instance-metadata service; the firewall's IAM role opened about 700 S3 buckets. Paige Thompson was convicted in June 2022.",
  ),
  q(
    "defense-history",
    "What does the record say the 19 July 2024 CrowdStrike event was?",
    [
      "A ransomware attack",
      "A state-sponsored intrusion",
      "An outage, NOT an attack — a faulty content update crashed Windows machines",
      "A data breach of 8.5 million people",
    ],
    2,
    "The record: Channel File 291 expected 21 input fields, the sensor supplied 20 — an out-of-bounds read. CrowdStrike's CEO stated the same day: “This was not a cyberattack.”",
  ),
  q(
    "defense-history",
    "In the PowerSchool case, what happened after the ransom was paid for deletion of the data?",
    [
      "The data was destroyed, verified",
      "The data was not destroyed — individual districts were extorted again from May 2025",
      "The attacker surrendered to police",
      "Nothing further is on the record",
    ],
    1,
    "The record: Matthew D. Lane pleaded guilty (May 2025) and was sentenced to 4 years; the paid-for deletion did not happen.",
  ),
  q(
    "defense-history",
    "What is Log4Shell in this record?",
    [
      "A single attack by one group",
      "A vulnerability event (CVE-2021-44228, CVSS 10.0) exploited by every class of actor at once — not one attack",
      "A ransomware strain",
      "An outage",
    ],
    1,
    "The record: the Cyber Safety Review Board called it an “endemic vulnerability”; one federal department spent about 33,000 hours just on response.",
  ),

  /* ---------------- MIT xPRO — AI AND CYBERSECURITY LOGIC ---------------- */
  q(
    "mit-xpro-ai-cybersecurity",
    "What are the four core functions of the NIST AI Risk Management Framework?",
    [
      "Govern, Map, Measure, Manage",
      "Identify, Protect, Detect, Respond",
      "Plan, Build, Test, Ship",
      "Reconnaissance, Access, Execution, Impact",
    ],
    0,
    "The record: the AI RMF Core is GOVERN (cross-cutting), MAP, MEASURE, and MANAGE — 19 categories and 72 subcategories in NIST AI 100-1.",
  ),
  q(
    "mit-xpro-ai-cybersecurity",
    "In MITRE ATLAS, which tactic covers the adversary's level of access to the model itself, from inference API queries to the full weights?",
    [
      "Initial Access",
      "AI Model Access",
      "Collection",
      "Discovery",
    ],
    1,
    "The record: AI Model Access (AML.TA0000) is ATLAS's own tactic, with no ATT&CK counterpart — Initial Access is entry to the system or its environment.",
  ),
  q(
    "mit-xpro-ai-cybersecurity",
    "What does the record say the 24-week Professional Certificate in Cybersecurity requires to pass?",
    [
      "A proctored final exam at 90%",
      "Attendance at every live session",
      "A cumulative score of 75% across assignments, quizzes, and a final project — pass/fail, and no academic credit",
      "A published research paper",
    ],
    2,
    "The record: pass/fail grading, 75% cumulative to pass, 36 CEUs and a certificate of completion — and the program does not grant academic credit.",
  ),
  q(
    "mit-xpro-ai-cybersecurity",
    "What is LLM01 in the OWASP Top 10 for LLM Applications (2025)?",
    [
      "Unbounded Consumption",
      "Excessive Agency",
      "System Prompt Leakage",
      "Prompt Injection",
    ],
    3,
    "The record: LLM01:2025 is Prompt Injection — crafted inputs alter the model's behavior in unintended ways.",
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
