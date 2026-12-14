/**
 * THE FIELD GUIDE — SAYINGS, THE LAND, AND PLACES TO SEE
 * (owner order 2026-12-14 12:59 CST: "put the field guide
 * into the construct"; second order 13:03 CST folds the
 * deep-origins and visitor material in beside it).
 *
 * These subjects carry the completed research report at
 * ~/workspace/research_notes/igbo-sayings-and-the-land-
 * 20261214-1849/report.md into the Study Area on the area's
 * existing data pattern: subjects as data entries, every
 * entry labeled with its standing and its named source,
 * exactly as the report carries them — PROVEN /
 * THEORY — NOT PROVEN / TRADITIONAL KNOWLEDGE.
 *
 * THE UPDATER PATH (the owner's word: dates and facts must
 * be changeable without code surgery): to correct or refresh
 * this material, edit the entry data in THIS file — heading,
 * body, standing, source. The window, the counts, and the
 * subject rail all read from this data alone; no logic
 * anywhere else needs to change. Fees, hours, and site
 * conditions in "Places to See" are the report's dated
 * record (researched 2026-12-14) and are the first entries
 * to refresh when newer ground truth arrives.
 *
 * Traditional remedies stand here as RECORD ONLY — what the
 * record says was done — with no dosages and no preparation
 * instructions anywhere, the report's own discipline.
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

const FIELD_GUIDE_GROUND =
  "Field guide report: “Igbo Sayings, the Land, and Places to See” " +
  "(~/workspace/research_notes/igbo-sayings-and-the-land-20261214-1849/report.md), " +
  "researched 2026-12-14";

/* ------------------------------------------------------------------ */
/* HOW THEY SPEAK — SAYINGS AND GREETINGS (report Part One)            */
/* ------------------------------------------------------------------ */

export const HOW_THEY_SPEAK: StudySubject = {
  id: "how-they-speak",
  title: "How They Speak — Sayings and Greetings",
  ground: FIELD_GUIDE_GROUND + ", Part One",
  intro:
    "How his people greet, assent, bless, and season serious talk — the " +
    "greetings with their proper replies, the assent formulas the record " +
    "actually carries, the proverbs (ilu) with the situations they are used " +
    "in, and the titles a visitor will hear. Igbo spelling varies by town " +
    "and dialect; where an elder gives a different local form, the local " +
    "form governs.",
  entries: [
    proven(
      "Ndeewo — The Greeting That Stands All Day",
      "The traditional system is not a copy of English time-of-day greetings. In the tradition there are no specific greetings for afternoon and evening: Ndeewo (also written Ndewo) and Daalụ are the traditional Igbo greetings during the day, and the reply to Ndeewo is Ndeewo. The time-of-day forms — Ụtụtụ ọma (good morning), Ehihie ọma (good afternoon), Mgbede ọma (good evening) — are a modern layer, literal translations of the English greetings, taught in modern materials and schools. Both layers are in use today; a visitor should know both and be surprised by neither.",
      "Omniglot, Useful phrases in Igbo (with corrections by named Igbo language teachers); Obia (2020) and Nigerian school materials, via the field guide report §1.1",
    ),
    proven(
      "The Greetings and Their Replies",
      "How are you: Kedụ? or Kedụ ka ị mere? — answered Ọ dị mma (“It is well”), Adị m mma (“I am well”), or Ọfụma (“Very well”). The morning form is Ị bọọla chi? — “Have you woken — has the day broken for you?”; Echeruo's dictionary records saa chi as “survive the night”, so Ị saala chi? is the rhetorical “Are you up?” Parting at night: Ka chi bọọ — “Let the day break [for you]”, may you see morning — answered Ka ọ bọọ. Goodbye in general: Ka ọ dị (“Let it be [until later]”) or Ka emesịa (“Until later”).",
      "Omniglot; Harvard ELIAS Igbo course summary; Echeruo, Igbo-English Dictionary (2001) — field guide report §1.1",
    ),
    proven(
      "Nnọọ — Welcome, Said by the Host",
      "Nnọọ (also Nọọ) means “Welcome” — and it is said by the host to the arriver, not by the arriver as his own opening hello. A guest receives it, then replies Ndeewo or Daalụ. Omniglot also lists Nnọọ as a reply to thanks.",
      "Omniglot, Useful phrases in Igbo — field guide report §1.1",
    ),
    proven(
      "Daalụ — Thanks That Is Also “Keep Up the Work”",
      "Daalụ, the word of thanks, comes from Da alụ ọlụ — “keep up the work”: the verb daa carries “keep doing”, so Daalụ is both thanks and encouragement to someone at work, and Daalụ ọrụ — “well done at work” — is itself the proper greeting to a person working, answered Mhm, ndeewo or Mhm, daalụ. Ị meela also serves as thanks. Chukwu daalụ is “thanks to God”. Biko is “please”, used freely, especially to elders. Ndo is “sorry” — apology and condolence both; at a funeral, Ndo maka mwute a, answered Daalụ.",
      "Echeruo (2001), via Igbos.wiki; ScholarsHub; Harvard course summary — field guide report §1.1",
    ),
    proven(
      "Onye Kwe, Chi Ya Ekwe — The Assent",
      "“Onye kwe, chi ya ekwe” — when a person says yes, his chi says yes also. Achebe renders it so in Things Fall Apart (ch. 4) and discusses it in his essay “Chi in Igbo Cosmology” (1975): the saying is not fatalism — the person assents first, and the chi, his personal providence and spiritual double, concurs. Effort is honored; the will leads. The modern motivational gloss “where there is a will there is a way” is flagged in the report as THEORY — a simplification: it deletes chi, the second actor in the saying.",
      "Achebe, Things Fall Apart (1958) and Morning Yet on Creation Day (1975); Nnamdi Azikiwe University journal paper on chi (2019) — field guide report §1.2",
    ),
    proven(
      "Ise — “So Be It”, the Response That Seals a Prayer",
      "Ise (also written Isee) is the attested assent “So be it / Amen” — the congregational response that seals a prayer or blessing, documented in published Igbo prayer texts: the prayer ends and all present respond “Ise.” With Onye kwe, chi ya ekwe, this is the assent a visitor will actually hear at kola-nut prayers.",
      "Ikenga-Metuh, “Context and Significance of Igbo Prayers”, Research in African Literatures 16(3), 1985 — field guide report §1.2",
    ),
    proven(
      "Kwenu — The Call a Gathering Answers",
      "Kwenu (and Kwezuonu) is attested in glossaries as a salutation that draws a crowd's attention and acclaims a speaker; the gathering responds. The record flags one point unsettled: the exact response form varies in the sources and was not settled by a scholarly source in the report's search — the salutation itself stands attested, its answer does not.",
      "Published Igbo glossaries, as carried in the field guide report §1.2 (response form flagged not settled)",
    ),
    traditional(
      "The Kola Opening — “He Who Brings Kola Brings Life”",
      "“Onye wetara ọjị, wetara ndụ” — he who brings kola brings life. The kola presentation is the normal opening blessing of a visit: the eldest or the host blesses and breaks the kola (ịwa ọjị) with prayer, and the guests assent with Ise. The visitor's rule stands as the tradition holds it: wait to be offered; do not break kola yourself unless asked.",
      "Traditional knowledge as recorded in the field guide report §§1.2–1.3 (the proverb widely attested in cultural sources; the practice recorded as tradition)",
    ),
    proven(
      "Ilu — Proverbs Are the Palm-Oil Words Are Eaten With",
      "“Ilu bụ mmanụ e ji eri okwu” — proverbs are the palm-oil with which words are eaten. Achebe: “Among the Ibo the art of conversation is regarded very highly, and proverbs are the palm-oil with which words are eaten.” Ogbalu (1999): in no language do proverbs play a more important role than in Igbo; they are “the condiments to speech” — and, in the scholarly reading, the storehouse and archive of Igbo philosophy, law, and worldview. Elders use ilu to settle arguments, advise, warn, and teach without direct harshness.",
      "Achebe, Things Fall Apart (1958); Ogbalu (1999), quoted in Onuoha (2025) — field guide report §§1.3–1.4",
    ),
    proven(
      "Proverbs for Living Together",
      "Egbe bere, ugo bere; nke sị ibe ya ebela, nku kwaa ya — “Let the kite perch, let the eagle perch; whichever says the other shall not perch, may its wing break”: live-and-let-live, for settling disputes over space, land, and precedence. Aka nri kwọọ aka ekpe, aka ekpe akwọọ aka nri — “The right hand washes the left hand, the left hand washes the right hand”: reciprocity and mutual help. Igwe bụ ike — “Multitude is strength.” Otu osisi adịghị eme ọhịa — “One tree does not make a forest”: no one succeeds alone.",
      "Scholarly and established collections — Onuoha (2025), analysing Ezeobata (2019), Nchịkọta Ilu Ndị Igbo; “Philosophy in Indigenous Igbo Proverbs” — field guide report §1.3",
    ),
    proven(
      "Proverbs of Conduct",
      "Nwata kwọchaa aka ya, ọ soro ndị okenye rie nri — “If a child washes his hands well, he can eat with elders” (Achebe's version: with kings): good manners and preparation earn a young person a place among elders. Onye ajụjụ anaghị efu ụzọ — “He who asks questions does not lose his way.” Chọọ ewu ojii ka chi dị — “Look for the black goat while it is still day”: do a difficult task early, while you can see. Nkịta nwere ndidi n'eri ọkpụkpụ buru ibu — “A patient dog eats the fattest bone.”",
      "Achebe, Things Fall Apart (1958); IgboGuide proverb collection; “Philosophy in Indigenous Igbo Proverbs” — field guide report §1.3",
    ),
    theory(
      "The Elder in the Tree-Tops — Widely Collected, Not Proven to the Scholarly Standard",
      "“Ihe okenye nọ n'ala hụ, nwata anaghị ahụ ya n'elu osisi” — what an elder sees sitting on the ground, a youth cannot see from the top of a tree: defer to elders' experience. The report carries this ilu as widely collected and well attested in popular lists, but THEORY — NOT PROVEN to a scholarly-edition standard in its search. It stands here labeled exactly that way, and the long proverb lists on unsourced blogs stand flagged beside it: forms with no collection behind them are not to be quoted as established.",
      "Igbo Atlas proverb list, as weighed in the field guide report §1.3 (flagged THEORY / NOT PROVEN there)",
    ),
    proven(
      "How Speech Itself Is Regarded",
      "Proverbs belong first to elders. A documented norm-claim in the scholarship on proverbs in Igbo plays holds that young people should not use proverbs to or on their elders — the practical rule for a visitor: listen to ilu, receive them, and do not spar with an elder in proverbs. Speaking to elders: greet first, use the title or name, do not interrupt.",
      "Ossai (2024), on proverbs in Igbo plays, as carried in the field guide report §1.4 (documented norm-claim)",
    ),
    proven(
      "The Dibịa's Speech — A Secret, Apprenticed Language",
      "The dibịa is a specialist in sacred knowledge, a mediator between the human and spirit worlds — not adequately translated “witch-doctor”. The dibịa afa practises Afa divination: clients may be required to keep strict silence while the diviner questions the visitor — puts him through a catechism — then casts and interprets. Afa interpretation is a secret, apprenticed language: Shelton documented three to six months of daily memorisation of the secret language and patterns, longer for full healing training, and full spoken interpretations pass master-to-apprentice; they are not published. A dibịa's authority is tested by results and lost if diagnoses repeatedly fail.",
      "Shelton (1965); Umeh, After God is Dibia (1997); Anedo (2008), PhD thesis, Nnamdi Azikiwe University — field guide report §1.4",
    ),
    proven(
      "Weather Words",
      "The weather phrases stand proven as language material: Mmiri na-ezo — “Rain is falling”; Olee maka ụbọchị taa? — “How is the weather today?”; Ụbọchị taa dị mma — “Today is fine”; Ugbu a bụ oge ụgụrụ — “Now is harmattan season”. The words themselves: mmiri-ozuzo, rain; udu mmiri, the rainy season; ọkọchi, the dry season.",
      "IgboGuide, weather chapter — field guide report §1.4 (proven as language material)",
    ),
    traditional(
      "“Rain Flushes All Sicknesses Away” — A Single-Source Saying",
      "One saying about rain stands in the record, and it stands labeled: “There is a saying in Igboland that rain flushes all sicknesses away” appears only on IgboGuide's weather page, whose own text adds “That is debatable”. The report labels it TRADITIONAL KNOWLEDGE as reported by that single source — NOT PROVEN, and never to be repeated as a health fact. Beside it: a dibịa-and-rain proverb (“A dibịa who calls down the rain should not fear the thunderstorm that follows”) was found only on a personal blog's proverb list and stands THEORY — NOT PROVEN. And plainly: no documented formula said when rain falls — no set blessing or greeting on first rain — was found in any scholarly source in the report's search. None is invented here.",
      "IgboGuide weather page (single source, self-flagged) and a flagged blog list — field guide report §1.4 and Could-Not-Verify list",
    ),
    proven(
      "Titles and Forms of Respect",
      "Igboland is decentralised and titles vary town by town — use the title a person is introduced with; do not confer or assume one. Eze, Igwe, and Obi name the king or traditional ruler (Obi is the title at Onitsha); address a ruler by his title, not his personal name. Nze na Ozo is a major title institution, especially in Anambra: an initiated title society carrying obligations of truthfulness, justice, and community service; holders are addressed Nze or Ozo. Ichie is a titled elder or chief, commonly a king's councillor in Anambra usage. Mazi is “Mr / sir”, respectful address for an adult man; Lolo, the wife of a titled man or a titled woman in her own right, respectful address for a senior woman; Nna anyi and Nne anyi — “our father / our mother” — respectful address to senior men and women. Dede and Daada for elder brother and sister are widely used in everyday speech, but no scholarly source for them was retrieved in the report's search — everyday usage, NOT PROVEN to the report's standard.",
      "Field guide report §1.5 (structure proven with strong local variation; NCMM and Onitsha material among its sources)",
    ),
    traditional(
      "The Visitor's Rules of Respect",
      "As the tradition holds it, consistently across the report's sources: greet elders first, and by title; accept kola and offerings with both hands or with the right hand; let the eldest bless the kola; stand when a titled elder enters in formal traditional settings, with local guidance governing. To an elder, greeting comes first, by name or title if known, with a slight bow or bent posture in traditional settings — ScholarsHub states that greeting an elder standing fully upright without bending is treated as a breach, enweghị nsọpụrụ, a lack of respect; the report carries that as a teaching-source claim, traditional knowledge, not an ethnography's finding.",
      "Traditional knowledge across the field guide report §§1.1 and 1.5; ScholarsHub, Ekele na Okwu N'ọma (teaching-source claim)",
    ),
  ],
};

/* ------------------------------------------------------------------ */
/* THE LAND AND ITS CREATURES (report Part Two)                        */
/* ------------------------------------------------------------------ */

export const THE_LAND_AND_ITS_CREATURES: StudySubject = {
  id: "the-land-and-its-creatures",
  title: "The Land and Its Creatures",
  ground: FIELD_GUIDE_GROUND + ", Part Two",
  intro:
    "What bites, stings, and matters in the southeast — rainforest and " +
    "derived savanna — with where and when each creature is met and how " +
    "serious it is on the evidence. Traditional responses stand as record " +
    "only, beside what modern study shows; nothing here is medical advice, " +
    "and no dosages or preparations stand anywhere in this subject.",
  entries: [
    proven(
      "Mosquitoes — The Proven Main Risk",
      "Malaria, mainly Plasmodium falciparum, is endemic and year-round across Nigeria; CDC-based travel guidance recommends prescription antimalarial prophylaxis for all travellers to Nigeria, plus bite prevention. Anopheles — An. gambiae dominant in Anambra studies — bite mainly dusk to dawn, indoors and outdoors. In practice: treated bed nets, screened or air-conditioned rooms, EPA-registered repellent, long loose clothing, permethrin-treated clothing. Fever during or after the trip means a malaria test, urgently.",
      "CDC, Preventing Mosquito Bites While Traveling; Anambra Anopheles studies (UNIZIK) — field guide report §2.1",
    ),
    proven(
      "Day-Biters and the Other Mosquito Diseases",
      "Day-biting Aedes aegypti — abundant in Nnewi collections — transmits dengue, chikungunya, Zika, and yellow fever, all recorded as risks in Nigeria; yellow fever vaccination is recommended for Nigeria and a yellow card may be demanded. Culex quinquefasciatus and anophelines transmit lymphatic filariasis (Wuchereria bancrofti), endemic in Nigeria.",
      "CDC-based country guidance (Hospital Clínic Barcelona); Federal Ministry of Health NTD SOPs — field guide report §2.1",
    ),
    proven(
      "Tsetse Flies — Present, the Human Risk Low",
      "Riverine tsetse — Glossina palpalis palpalis and G. tachinoides — have the broadest range in Nigeria and are endemic in the rainforest zone, though not commonly encountered within Enugu metropolis. They bite by day, painfully, in riverine vegetation. Human African trypanosomiasis (sleeping sickness) is a low risk for a southeast visitor: over the past ten years only a few cases were reported in Nigeria, in Delta State. The real harm from tsetse on this trip is usually the painful bite, and animal trypanosomiasis for livestock.",
      "FAO continental tsetse atlas, Acta Tropica (2020); Enugu HAT study, Discover Public Health (2026) — field guide report §2.1",
    ),
    proven(
      "Sandflies of Imo — and Leishmaniasis Is a Northern Disease",
      "Phlebotomine sandflies are present in Imo State (Ikeduru and Mbaise studies), biting at night with painless-ish bites that itch. But cutaneous leishmaniasis in Nigeria is a disease of the north-west and north-east belt, north of 10°N; its description in the southern parts is a rarity. Leishmaniasis as a southeast visitor risk therefore stands THEORY — NOT PROVEN, and listicles that promote it to a proven southeast risk are wrong on this record.",
      "Sahel Medical Journal (2020); Imo State sandfly studies — field guide report §2.1",
    ),
    proven(
      "Black Flies and River Blindness — A Residents' Cumulative Risk",
      "The Simulium damnosum complex breeds in fast-flowing rivers and streams in the southeast and transmits onchocerciasis — river blindness. The disease follows years of repeated bites: skin disease and eye damage are a residents' cumulative risk, while a short visit's practical burden is painful, itchy daytime bites near rivers. Cover up near fast rivers.",
      "African Journal of Biotechnology (2006), southeast cytospecies identifications; Nigeria onchocerciasis elimination programme case study — field guide report §2.1",
    ),
    proven(
      "Bees, Wasps, and Driver Ants",
      "A single bee or wasp sting is painful and usually self-limiting; the danger is allergy — anaphylaxis — and mass attack: run from a disturbed swarm, do not swat, and anyone with a known venom allergy carries their prescribed auto-injector and tells their companions. Driver ants (Dorylus) move in columns of millions over ground and into houses, especially in the rains; the soldiers bite with powerful shearing jaws, hold on, and leave puncture wounds. Never step into a column; brush ants off while moving away from it; check paths and bedding in bush houses — and know that columns also clear houses of vermin and are sometimes welcomed for that.",
      "Sub-Saharan cultural review of ants, bees, and wasps; Dorylus literature summaries — field guide report §2.1",
    ),
    proven(
      "The Emperor Scorpion — A Mild Sting",
      "The big black rainforest scorpion of southern Nigeria is Pandinus imperator, the emperor scorpion: nocturnal, under logs and stones, in leaf litter and burrows. Its sting is mild — comparable to a bee sting for most people — and adults prefer to pinch, painfully. Practice: shake out shoes and clothing left on the floor, use a torch at night, do not reach under logs. Wash a sting and watch for allergy; seek care if symptoms spread or the victim is a child.",
      "Bowen University arachnology text; The Scorpion Files (NTNU); Animal Diversity Web — field guide report §2.1",
    ),
    theory(
      "Centipedes and Spiders — Severity Not Proven in This Record",
      "Large Scolopendra-type centipedes occur in the region and their bite is treated in traditional practice in Abia, but no medical study of centipede bite severity in southeast Nigeria was found — severity claims stand THEORY — NOT PROVEN in this record: treat the bite as painful and local, keep it clean, seek care for worsening signs. For spiders the record is mostly reassuring — the majority are harmless to humans — and no case series of medically significant spider bite in the southeast was found: a dangerous-spider risk for a visitor is NOT PROVEN. Do not handle large spiders; bites causing spreading pain or muscle symptoms need a facility.",
      "Bowen University arachnology text, weighed in the field guide report §2.1 (severity claims flagged THEORY / NOT PROVEN there)",
    ),
    proven(
      "Snakes — The Serious Land Risk After Malaria",
      "The venomous species of the southern rainforest and derived-savanna mosaic, on a 16-year field study including Anambra, Imo, and Abia: forest cobra (Naja melanoleuca complex), black-necked spitting cobra (Naja nigricollis — spreading into deforested areas at the forest cobra's expense), Gaboon viper (Bitis gabonica), puff adder (Bitis arietans — “more inclined to bite” than the Gaboon viper), and Jameson's mamba (Dendroaspis jamesoni). Above-ground activity of all venomous snakes peaked in the wet season, and high snake activity with high human activity correlated most strongly April–August. Most bites occur during farming, hunting, or walking to and from work. The carpet viper is the great savanna killer further north — do not assume it is the main southeast species; this southeast list governs.",
      "Akani et al. (2013), Journal of Venomous Animals and Toxins including Tropical Diseases 19:2 — field guide report §2.1",
    ),
    proven(
      "Snakebite — Facility, Immobilise, Antivenom",
      "WHO practice, and it is the key safety fact of this subject: move away; remove rings and tight items; immobilise the person and splint the limb; transport to a health facility without delay. Antivenom is the only specific treatment. Never a tight tourniquet; avoid incision, suction, black stones, and herbal first aid. An Enugu children's-hospital study (ESUTH) found none of the child snakebite patients had received WHO-concordant first aid; the commonest intervention was topical herbal concoction (37.5%), and median time to hospital was about 5¾ hours — while Nigerian studies associate tourniquets and traditional first aid with longer stays, greater antivenom need, and increased risk of death or disability.",
      "WHO snakebite-envenoming treatment guidance; ESUTH Enugu study, Annals of African Medicine (2020) — field guide report §2.1",
    ),
    proven(
      "Lassa Fever — Not a Bite",
      "Lassa fever is endemic in Nigeria with seasonal, dry-season rises — and it is not carried by a bite: it spreads from multimammate rats and contact with infected fluids. Practice: keep food covered and stored rodent-proof, and avoid contact with rodents.",
      "CDC-based travel guidance via MD Travel Health — field guide report §2.1",
    ),
    traditional(
      "The Sacred Python — Éké, Ala's Messenger",
      "The python — éké, in Idemili country the royal python, Python sebae — is Ala's messenger and the attendant of the river goddess Idemili. It must not be killed or harmed. If one is killed even accidentally, the person responsible must bury it like a person — wrapped in white cloth in a small coffin, with mourning and offerings — as Amadiume's Nnobi ethnography (1987) records and the sitting monarch of Eziowelle stated in 2025: “No true native kills or eats python… any native who mistakenly killed a python had to perform elaborate burial rites for it, just as would be done for a human being.” The visitor's rule: if a python enters a house or compound, do not touch it and do not let anyone kill it — call local people, who will lift it out and release it facing away. Pythons are non-venomous constrictors; large ones deserve distance regardless of sacred status.",
      "Traditional knowledge, proven as recorded practice: Amadiume, Male Daughters, Female Husbands (1987); Igwe Etusi of Eziowelle, press report (2025) — field guide report §2.2",
    ),
    traditional(
      "The Crocodiles of Agulu Lake",
      "Agulu Lake, in Anaocha LGA, is sacred, and its crocodiles are revered as ancestral spirits and protectors; they must never be harmed, and fishing in the lake is traditionally prohibited, with a priest-custodian tending the lake. Tradition holds that they protected Agulu in wartime. They remain wild animals: observe from the bank, at distance, with local guidance; never feed or provoke.",
      "Traditional knowledge, corroborated by Anambra State's own tourism authority — field guide report §2.2",
    ),
    theory(
      "The Five Sacred Animals List — Blog Only",
      "Lists naming a neat set of five sacred animals — owl, tortoise, vulture, leopard, python — were found only on a local blog and stand THEORY — NOT PROVEN as a canonical set. The tortoise (mbe) is genuinely central in Igbo folktale and the leopard (agu) is a prestige and danger symbol, but no scholarly source for the five-animal list was retrieved.",
      "Field guide report §2.2 (the list flagged THEORY / NOT PROVEN there)",
    ),
    traditional(
      "What Is Traditionally Done — The Record of Responses to Bites and Stings",
      "Record only — what the record says was done, never a recommendation, with no dosages and no preparation instructions. Herbal concoctions applied to or taken for snakebite are the commonest first response in practice — in the Enugu ESUTH series, topical herbal application was the leading pre-hospital intervention (37.5% of child cases). Tourniquet, incision, suction, and the “black stone” are recorded in Nigerian pre-hospital series (tourniquet in 74% in one north-central series). Plants named in the ethnobotanical record for snakebite include Mucuna pruriens (velvet bean), Annona senegalensis, neem (Azadirachta indica), Strophanthus sarmentosus, and Gmelina arborea; Tabernaemontana pachysiphon is recorded in Abia practice for bites and stings of snakes, centipedes, and scorpions. Applying a crushed scorpion to its own sting is recorded Igbo medical folklore. And consulting a dibịa or traditional healer first is the documented pattern: about 80% of snakebite victims in the cited Nigerian literature first access traditional healers.",
      "Traditional knowledge with its record: Gbolade, review of Nigerian anti-snake-venom plants; ESUTH (2020); Abia ethnobotanical survey (2024); European Scientific Journal (2014), Igbo folk medicine — field guide report §2.3",
    ),
    proven(
      "What Modern Study Shows Beside the Traditional Responses",
      "Against every traditional response in the entry above, modern study's verdict stands in the report beside it. Herbal concoctions as snakebite first aid: NOT SUPPORTED — WHO advises avoiding herbal medicines for snakebite, and Nigerian hospital data associate them with increased risk of death or disability and delayed presentation. Tourniquet, incision, suction, black stone: NOT SUPPORTED and harmful on the WHO record. Mucuna pruriens: laboratory evidence only, NOT PROVEN clinically — no human clinical trial. Annona senegalensis: a weak partial laboratory signal in rats that failed to restore liver enzyme function — NOT PROVEN clinically. Strophanthus sarmentosus: an early in-vitro signal, NOT PROVEN clinically — and the plant carries potent cardiac glycosides, a safety warning, not a remedy. Neem, Gmelina, and Tabernaemontana: NOT STUDIED to a clinical standard for these uses. Crushed scorpion on its own sting: NOT SUPPORTED — no study found. Healer-first pathways: a PROVEN delay risk, linked to worse outcomes and higher cost. For a visitor the course is the WHO course in the snakebite entry above: facility first.",
      "WHO snakebite guidance; Gbolade review; Adzu et al., Journal of Ethnopharmacology (2005); Molecules (2025) — field guide report §2.3",
    ),
    proven(
      "Seasons — What Changes Between the Rains and the Dry",
      "The southeast's rains run roughly March/April to October; the dry season November to March, with harmattan dust roughly December to February. With the rains: mosquito breeding and malaria transmission rise; venomous-snake above-ground activity peaks, with the highest combined risk April–August; driver-ant raiding increases; black-fly biting follows river flows; roads, bush paths, and cave steps turn muddy and slippery. In the dry season: dust and harmattan, easier travel, the Lassa season rises, and water sources concentrate wildlife. The precautions stand attributed: CDC for mosquitoes (repellent, nets, prophylaxis, yellow-fever vaccination) and WHO for snakes (immobilise, facility, antivenom); and common practice consistent with the creature evidence — a torch and closed boots for night and bush paths, shoes shaken out, no reaching into holes or under logs, distance kept from driver-ant columns and from all snakes, including dead ones.",
      "Climate references and IgboGuide Enugu weather; Akani et al. (2013); CDC and WHO guidance — field guide report §2.4",
    ),
  ],
};

/* ------------------------------------------------------------------ */
/* PLACES TO SEE (report Part Three)                                   */
/* ------------------------------------------------------------------ */

export const PLACES_TO_SEE: StudySubject = {
  id: "places-to-see",
  title: "Places to See",
  ground: FIELD_GUIDE_GROUND + ", Part Three",
  intro:
    "The places of the southeast as the report carries them — what each " +
    "place is, what a visitor actually sees today, and the rules that " +
    "stand at each gate. Fees and hours from listings are the report's " +
    "dated record (researched 2026-12-14) and change often: treat every " +
    "figure as historical and confirm at the gate.",
  entries: [
    proven(
      "Igbo-Ukwu — The Bronzes",
      "At Igbo-Ukwu in Anambra, Isaiah Anozie found bronzes digging a cistern in 1938; Thurstan Shaw excavated in 1959–60 and 1964 at three sites named for the landowners: Igbo Isaiah, a store and shrine of regalia and vessels; Igbo Richard, the burial chamber of a person of rank, seated, with crown, regalia, and over 100,000 beads; and Igbo Jonah, a pit of ritual objects. The corpus stands at some 700 copper and bronze objects and about 165,000 glass and carnelian beads — lost-wax castings radiocarbon-dated to the 9th–10th century, the oldest known bronze castings in West Africa.",
      "“Igbo-Ukwu at 50” symposium, African Archaeological Review (2022); Smarthistory — field guide report §3.1",
    ),
    proven(
      "Igbo-Ukwu Today — Museum and Replicas",
      "The excavation sites are not maintained as an open-air museum; the town has grown around them, and compound sites are private family land — go only with a local guide and family permission. The on-site Igbo-Ukwu Museum (National Museum, Igbo-Ukwu) in Ngo Quarter is listed Monday to Friday, 08:00–16:00, showing documentation, carvings, and replicas of the bronzes. The originals are mainly at the National Museum, Lagos, with holdings also at Enugu; one secondary source claims a dedicated Igbo-Ukwu gallery at Onitsha — the sources conflict on Onitsha against Enugu and Lagos, so plan on Lagos and Enugu for originals, and on Igbo-Ukwu itself for place, museum, and replicas. Ask before photographing people and compounds; do not dig, pick up, or buy “found” antiquities.",
      "Cultural Heritage Online; Wikivoyage, Igbo-Ukwu (updated April 2026) — field guide report §3.1 (holdings conflict flagged there)",
    ),
    proven(
      "National Museum of Unity, Enugu",
      "At 65 Abakaliki Road, GRA, Enugu, the National Museum of Unity was established in 1972, after the Civil War, to foster national integration, with galleries for unity, for Igbo architecture, religion, politics, and economy, and for Enugu the Coal City. Its curator attested in October 2026 that the holdings include an Igbo-Ukwu bronze — a leopard mounted on a snail shell, 9th century, excavated by Shaw — an Ijele masquerade from Umueri, and a Benin bronze head. The museum lost grid power for three years after transformer vandalism, staff improvising with a generator and never turning visitors away, until a funded solar system was commissioned on 28 October 2026 and the galleries stood lit and cooled again. On the report's record it is currently the best single museum stop in the southeast.",
      "NCMM official museum list; BusinessDay (October 2026), Enugu museum power restored — field guide report §3.2",
    ),
    proven(
      "Centre for Memories — Ncheta Ndigbo, Enugu",
      "At 2 Awgu Street, Independence Layout, Enugu, the Centre for Memories opened in 2017 to safeguard Igbo history and culture — especially memory of the Nigeria–Biafra War, the Aba Women's War, and the Iva Valley massacre. It carries exhibitions and documentaries, the Ozoemena exhibition on the war, a Wall of Memories, and monthly Igbo classes, a book club, and a speaker series, with more than 7,000 visitors reported. Listings give Monday to Friday 10:00–16:00, Saturday 13:00–16:00, Sunday closed, admission free in visitor reports — confirm before going. The tone is commemorative: behave as at a memorial, not an attraction.",
      "International Coalition of Sites of Conscience, member profile; BusinessDay — field guide report §3.2",
    ),
    theory(
      "A Nike Art Gallery in Enugu — Not Proven on This Record",
      "Listings conflate three different things: Nike Lake Resort, a large lakeside hotel resort at Nike, Enugu, which stands PROVEN as a resort; a “Nike Art Gallery, Enugu” in listicles, for which no primary source was retrieved — THEORY — NOT PROVEN on this record; and the famous Nike Art Gallery in Lagos, founded by Nike Davies-Okundaye, which is not in Enugu. Verify locally before promising the Enugu gallery to anyone.",
      "Field guide report §3.2 (the Enugu gallery flagged THEORY / NOT PROVEN there)",
    ),
    theory(
      "Onitsha's Chimedie Museum — Not Proven as Visitable Today",
      "The Chimedie Museum was unveiled in 2016 as a plan and private endowment by the Obi of Onitsha: a museum named for Obi Chimedie, to start from the Obi's personal collection of more than 1,200 modern African art works plus royal regalia. No source retrieved establishes its current opening status or hours for a visitor — THEORY — NOT PROVEN as a visitable site today. Ask in Onitsha; do not plan a day around it. Onitsha itself, on the Niger bank with its main market, is a working commercial city, not a museum town.",
      "2016 unveiling report, as carried in the field guide report §3.2 (current status flagged THEORY / NOT PROVEN there)",
    ),
    proven(
      "Oguta Lake",
      "Oguta Lake, some 40 km west of Owerri, is the largest natural lake in Imo State — a finger lake fed by the Njaba and Urashi system. Its famous feature is the confluence: blue lake water and muddy Urashi River water meet along a visible line and do not mix immediately, and boats run out to the line.",
      "Field guide report §3.3 (core facts proven there)",
    ),
    traditional(
      "Ogbuide and Urashi — The Lake and the River Who Will Not Mix",
      "Local tradition explains the non-mixing line on Oguta Lake as two deities — Ogbuide of the lake and Urashi of the river — who live apart and will not mix. It stands here as tradition, not hydrology.",
      "Traditional knowledge recorded in the Meridiela guide to Oguta, as carried in the field guide report §3.3",
    ),
    proven(
      "Oguta's Resort — A Celebrated Past, an Uncertain Present",
      "A lakeside resort and holiday complex with an 18-hole golf course was built up at Oguta in the 1970s–80s — motel, cruise boats, children's park, and a Biafran naval bunker relic at the complex — and those facilities stand PROVEN historically. Recent reporting (TVC News, September 2026) frames Oguta as “a celebrated past and an uncertain future”, with tourism declined and facilities faded: the resort's current condition is NOT PROVEN — expect decline and partial operation, negotiate boat hire at the shore, and go November to March for the clearest confluence contrast. Older promotional claims — “second-largest natural lake in Nigeria after Lake Chad” and “no crocodiles, safe for swimming” — are flagged in the report as promotional and NOT PROVEN; do not rely on the swimming claim.",
      "Hotels.ng and older guides; TVC News (September 2026) — field guide report §3.3 (current condition and promotional claims flagged there)",
    ),
    proven(
      "Arochukwu — The Long Juju, Stated Plainly",
      "Ibini Ukpabi — “Drum of the Creator God”, called the Long Juju by the British — was the chief oracle of the Aro Confederacy at Arochukwu from the 17th century: an apex court for cases — murder, witchcraft, poisoning, family disputes — from across the region east of the Niger. Those condemned were said to be “eaten” by the oracle; in practice priests sold many of the condemned into slavery, funnelling them through tunnels to boats for Calabar and the Atlantic trade, and verdicts were alleged to be falsified to procure captives. The oracle anchored the Aro trading network that supplied the slave trade. Britain's Anglo-Aro expedition of 1901–02 set out to destroy the shrine and break Aro power, ending the oracle's judicial role. What remains is a heritage site — sacred altar, a six-foot gully, a waterfall, the throne of judgement, the hill of rags where the condemned undressed, the tunnel of disappearance, the red river, and the Iyi-Eke outlet. Guided visits only in practice: go with a local guide, expect a solemn site, dress and behave accordingly, ask before photographing shrine areas, and follow custodians' instructions — some areas may be restricted as sacred.",
      "Scholarly consensus as summarised in reference works on Ibini Ukpabi — field guide report §3.4",
    ),
    proven(
      "Agulu Lake",
      "Agulu town, in Anaocha LGA, holds the sacred lake of the crocodile entry in “The Land and Its Creatures”; a hotel built under the Obiano administration, the Golden Tulip Agulu Lake, stands by the lake. Viewing is from the bank. Local reports conflict on the best hour — midday, when crocodiles bask, against morning or late afternoon — so ask the custodian or guide on the day. Sacred does not mean tame.",
      "Anambra State tourism authority and local reports — field guide report §3.5",
    ),
    proven(
      "Ogbunike Caves",
      "At Ogbunike, in Oyi LGA near Onitsha, a system of caves stands in a forested valley: a main chamber about 5 m high, 10 m wide, and 30 m long at the entrance, multiple tunnels, a large bat colony, and a stream beside the site. The caves stand on UNESCO's Tentative List since 8 October 2007 (Ref. 5174, submitted by NCMM) — they are NOT an inscribed World Heritage Site, despite local signage and claims to the contrary. Descent is by a walkway of about 317 steps built by Anambra State Government in the mid-1990s, to a reception and open space at the bottom. There is no lighting inside in visitor accounts — bring a torch; passages are dark, damp, and uneven, some routes require crawling, and by tradition you do not leave by the entrance you came in by.",
      "UNESCO Tentative List, Ref. 5174; ShowCaves, Ogbunike — field guide report §3.6",
    ),
    traditional(
      "The Rules of the Caves",
      "The rules a visitor must observe at Ogbunike stand as traditional knowledge, enforced at the site: remove shoes and enter barefoot; women who are menstruating are traditionally prohibited from entering; do not step into a certain small water-formed depression on the cave floor; pay the site fee or leave money at the entrance; only authorised cave managers and guides operate; no herbalist or spiritual ceremonies, no deforestation, and sacrificial items go in the Ogba river. The annual Ime Ogbe festival celebrates the caves. A visitor who cannot accept the barefoot and menstruation rules should not plan to enter — view the valley and reception area instead, and say so politely at the gate.",
      "Traditional knowledge enforced at the site — UNESCO and Google Arts & Culture descriptions and the site notice, as carried in the field guide report §3.6",
    ),
    proven(
      "National War Museum, Umuahia, and the Ojukwu Bunker",
      "The National War Museum at Ebite Amafor, Isingwu, Umuahia, was commissioned in 1985: three galleries — traditional warfare, the armed forces, and the Civil War — plus open-air hardware, artillery, armoured vehicles, aircraft, the Ogbunigwe launcher, and a naval vessel, holding a major collection of Civil War (1967–70) weapons and memorabilia from both sides. The Ojukwu Bunker, a separate annex about 4 km away, was the former Biafra State House: the “Subterranean Office of the Government of Biafra”, built in 90 days, April to June 1968, 26.9 feet deep, with parlour, secretary's room, kitchen, bathroom, and store; the main museum's own bunker housed the Voice of Biafra short-wave transmitter. A tunnel once linked the sites and is no longer accessible. Visitor accounts note no signpost, a quiet compound, a small entry fee, and an extra charge to run the generator — the 2022 figures (₦300 / ₦1,000) are historical only. Expect a guided tour; the content includes photographs of war victims — a memorial atmosphere, not entertainment.",
      "National War Museum excursion study (2024); BusinessDay — field guide report §3.7",
    ),
    proven(
      "Mbari Houses — What a Visitor Cannot See",
      "Among the Owerri Igbo, an Mbari was a sacred, open-sided house built as an offering to placate Ala (or Amadioha), filled with life-sized painted clay figures of deities, people, and animals, built communally over about a year behind a fence and unveiled at the start of the dry season — then deliberately left to decay and return to Ala. G.I. Jones photographed them in the 1930s, their heyday. The proven negative stands plainly: Mbari houses have not been built since the 1960s, and there is little trace of them today. Do not promise an Mbari visit. The way to see Mbari is Jones's photographs, held by the Cambridge Museum of Archaeology and Anthropology, and museum collections.",
      "G.I. Jones photographic record; Cambridge Museum of Archaeology and Anthropology — field guide report §3.8",
    ),
    theory(
      "A Modern Mbari Cultural Centre — Promotion Only",
      "A modern “Mbari Cultural Centre” in Owerri appears in tourism promotion, but no authoritative source in the report's search establishes what stands there for a visitor — THEORY — NOT PROVEN.",
      "Field guide report §3.8 (flagged THEORY / NOT PROVEN there)",
    ),
    proven(
      "Awka — The Smiths' Town",
      "Awka's itinerant blacksmiths were famous pre-colonially across the Niger regions, the Delta, Calabar, and westward, and Awka remains an important metal-working centre: smiths' and welders' workshops stand around Awka central market and its commercial environs, with further workshops among family compounds in residential quarters, making farm tools, knives, traps, and, in modern practice, food-processing machines — some smiths still working with traditional hammer, tongs, anvil, and bellows. There is no formal craft-quarter museum in the record: the visit is to working workshops and market stalls. Ask permission before entering a workshop or photographing; greet the smith — Daalụ is literally the right word — and buy something if you watch at length. The scholarly caution stands beside it: claims that Awka smiths originated Igbo ironworking or made the Igbo-Ukwu bronzes are questioned — THEORY — NOT PROVEN.",
      "Webb (1987), The Nigerian Field, University of Ibadan; Njoku's caution via secondary summary — field guide report §3.9",
    ),
    theory(
      "Lejja Iron-Smelting as a Visit — A Lead Only",
      "Lejja, near Nsukka, is noted for ancient iron smelting — its dating contest stands in the Deep Origins subjects. As a place to see, no visitor-state source was retrieved in the report's search: it stands as a lead to verify locally, NOT PROVEN as a visitable site here.",
      "Field guide report §3.10 (flagged as a lead only there)",
    ),
  ],
};
