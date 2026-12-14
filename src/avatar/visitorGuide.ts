/**
 * SAY THIS, NOT THAT — THE SOUTHEAST VISITOR GUIDE
 * (owner order 2026-12-14 13:03 CST: "set it up in my
 * construct, make everything there").
 *
 * This subject carries the completed research report at
 * ~/workspace/research_notes/southeast-visitor-
 * sensitivities-20261214-1900/report.md into the Study
 * Area on the area's existing data pattern, with the
 * report's own label system carried exactly: PROVEN
 * (named source) / REPORTED (press or advisory reporting,
 * not adjudicated) / NOT SETTLED (the record found does
 * not decide it).
 *
 * The checkpoint and Biafra-symbol material is safety
 * matter. It stands here in the report's own wording,
 * not softened and not summarized away — the quoted
 * passages below are the report's quotes, carried whole.
 *
 * THE UPDATER PATH: to correct or refresh this material,
 * edit the entry data in THIS file — heading, body,
 * standing, source. The window, the counts, and the
 * subject rail read from this data alone. Advisory
 * positions and sit-at-home status are dated records
 * (researched 2026-12-14) and are the first entries to
 * refresh when newer ground truth arrives.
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

function reported(heading: string, body: string, source: string): StudyEntry {
  return { heading, body, standing: "reported", source };
}

function notSettled(
  heading: string,
  body: string,
  source: string,
): StudyEntry {
  return { heading, body, standing: "not-settled", source };
}

export const VISITOR_GUIDE: StudySubject = {
  id: "say-this-not-that",
  title: "Say This, Not That — Southeast Visitor Guide",
  ground:
    "Visitor-sensitivities report: “Social and political sensitivities for a " +
    "visitor in southeast Nigeria” (~/workspace/research_notes/southeast-" +
    "visitor-sensitivities-20261214-1900/report.md), researched 2026-12-14",
  intro:
    "For a first trip home: how returnees are received, what gives offense " +
    "or draws trouble, and how to move safely — stated exactly as the " +
    "sources put it, in both directions, without exaggeration either way. " +
    "The welcome and the risk are both real, and they are different " +
    "things. PROVEN names a source; REPORTED is reporting, not " +
    "adjudication; NOT SETTLED means the record does not decide it.",
  entries: [
    reported(
      "IJGB — “I Just Got Back”",
      "Returnees are nicknamed IJGB — “I Just Got Back” — Nigerians abroad returning, typically from the UK, US, and Canada, recognised by Western accents dipping in and out of Pidgin and wallets “boosted by the exchange rate”. Professor Martins Ifeanacho, sociologist at the University of Port Harcourt, told the BBC that people who leave dream of returning as heroes, and described the welcome: “The type of welcome they receive, the children running towards them — it's something they cherish.” He also noted the pressure: returnees, including working-class returnees, feel they have something to prove, and pressure to succeed and to maintain appearances. IJGB is documented slang, sometimes pejorative, sometimes playful and self-deprecating; being called IJGB is not, on this record, by itself an insult to retaliate to. What the original stereotype mocked is the behaviour: complaining constantly “back home we do it like…”",
      "BBC reporting, via Africa Briefing's summary; Wikipedia, “I.J.G.B.”; Guardian's Chibundu Onuzo (2013), cited via YNaija — visitor-sensitivities report §1",
    ),
    reported(
      "The Homecoming — Christmas and Easter",
      "“Christianity is the predominant faith in the southeast… Usually, the Igbos in all parts of the country return home during the holidays, like Christmas and Easter, to reunite with their families and also attend church.” The same reporting says the practice is changing because insecurity has created fear, and some in Imo (Orsu/Orlu) no longer attend Sunday services.",
      "Religion Unplugged, on insecurity and religious activities in Nigeria — visitor-sensitivities report §1",
    ),
    proven(
      "When Homecoming Itself Is Feared",
      "The flip side of homecoming, from Amnesty International: “Many people have not travelled to their hometowns for several years for fear of attack or abduction. Traditional marriage and burial ceremonies that were normally conducted in people's ancestral homes now mostly take place in other communities outside the South-East due to fear of attack by the gunmen.” That is about residents and diaspora generally — not a claim that visitors are unwelcome by families.",
      "Amnesty International, A Decade of Impunity (August 2025) — visitor-sensitivities report §1",
    ),
    reported(
      "Perceived Wealth — Prices, Pressure, and the December Effect",
      "During Detty December — Christmas and New Year — the returnee influx drives up prices in restaurants, hotels, and venues in Lagos and Abuja, leaving naira-earning locals feeling shut out of their own cities; a Lagos radio presenter, anonymised, called the city “almost unliveable” for locals then, and said: “Nigeria is very classist… The wealth gap is massive. It's almost like we're worlds apart.” Perception matters: arriving in a Range Rover gets immediate restaurant service; in a Kia you may wait. A single-outlet anecdote from Lagos, December 2025, reports a Victoria Island shortlet quoted ₦130,000 a night in October, then ₦250,000 as December neared, settling at ₦220,000 — an anecdote, not a price survey, and Lagos evidence, not southeast measurement.",
      "BBC reporting via Africa Briefing; Ladipo Titiloye, Substack (December 2025, single-outlet anecdote) — visitor-sensitivities report §1",
    ),
    proven(
      "Perceived Wealth — The FCDO Warning",
      "The UK Foreign Office states it plainly: “Criminals may target foreign nationals, including British nationals, due to their perceived wealth” — with the advice to avoid displaying watches, phones, jewellery, and large sums. The FCDO frames this as a Nigeria-wide crime risk, not Igbo-on-returnee hostility.",
      "FCDO, Safety and Security — Nigeria (verified 2026-12-14) — visitor-sensitivities report §1",
    ),
    notSettled(
      "Overcharging in the Southeast Itself — Not Settled",
      "No systematic study was found that measures overcharging of returnees in Anambra, Imo, Enugu, Ebonyi, or Abia specifically, as distinct from Lagos Detty December reporting and general IJGB stereotype pieces. Lagos December pricing must not be presented as proven southeast village pricing. What the sources do support: a foreign accent is widely read as a wealth signal, so agreeing prices in advance, through a local host or relative, and not flashing cash are prudent — advice built on the REPORTED perception, not a proven southeast tariff.",
      "Visitor-sensitivities report §1 (southeast-specific overcharging labeled NOT SETTLED there)",
    ),
    proven(
      "The War — Dates, and a Toll No One Settled",
      "The Republic of Biafra was declared on 30 May 1967 by Lt-Col Ojukwu; the war ran 6 July 1967 to 15 January 1970. Death estimates in the sources found range widely — 500,000 to 2–3 million, mostly civilian and famine deaths — and the sources themselves stress that no count was made and the figures are contested. Do not quote a single death toll as settled, and do not debate the toll with bereaved families.",
      "Reference summaries of the war's dates and estimates, the estimates explicitly flagged disputed — visitor-sensitivities report §2",
    ),
    proven(
      "“No Victor, No Vanquished” and the 3Rs",
      "On 15 January 1970 General Yakubu Gowon pronounced “no victor, no vanquished”; federal policy followed as reconciliation, rehabilitation, and reconstruction — the 3Rs. A peer-reviewed assessment argues, 53 years on, that the southeast “is still struggling for political inclusion, social equity, and economic emancipation” and links that grievance to renewed Biafra agitation. That assessment is the authors' argument, not a consensus finding.",
      "Gowon's 1970 pronouncement and the 3Rs, as recorded in reference works; peer-reviewed assessment, University of Johannesburg journal — visitor-sensitivities report §2",
    ),
    reported(
      "Memory Lives Privately — What Not to Do",
      "Official peacebuilding was framed around the 3Rs, but memories of “hurt”, “injustice”, and “marginalisation” flourished in the private realm — kinship networks, town unions, family. Many older people lived the war or lost people; it is family grief before it is a debating topic. On this record: do not joke about starvation or kwashiorkor imagery, the blockade, or “Biafra” as a punchline; do not pronounce on who was right, on Ojukwu, Gowon, or the 1966 coups — “Igbo coup” is itself a contested label; do not tell hosts whether Biafra should or should not exist. None of the sources found gives a visitor a safe script for taking a side — silence and listening are the only conduct consistent with all of them. That last sentence is the report's synthesis, labelled as such there.",
      "Godwin Onuoha, SSRC working paper (Princeton, 2018), on memory and peacebuilding — visitor-sensitivities report §2",
    ),
    proven(
      "IPOB Is Proscribed — A Legal Fact, Not an Opinion",
      "“In 2017, the Nigerian Federal Government and South-East Governors proscribed IPOB as a terrorist organisation.” The Nigeria Sanctions Committee listing repeats: “The Nigerian Government on 20th September 2017 proscribed the Group called Indigenous People of Biafra (IPOB) as a terrorist group.” An Enugu High Court ruling in October 2023 that the designation was unconstitutional was overturned by the Supreme Court the same year; in January 2025 the Court of Appeal upheld the proscription; IPOB appealed to the Supreme Court in February 2025. The FCDO adds: “Violence linked to separatist activity and clashes with security forces remain risks in the south-east. Foreign nationals are not normally the intended targets of these clashes but could be caught in an attack… Protests and attempts to enforce 'sit-at-home' restrictions can lead to violence.”",
      "EUAA, Nigeria Country Focus §2.9.1 (November 2025); Nigeria Sanctions Committee, IPOB listing; FCDO, Regional Risks — Nigeria — visitor-sensitivities report §2",
    ),
    proven(
      "Biafra Symbols and Your Phone at a Checkpoint — The Report's Own Wording",
      "A Nigerian senior security advisor told the EUAA that security forces are “'negatively disposed' to any expression of support, endorsement, or sympathy with the Biafran cause — and not just against the armed groups”, and: “Hundreds — if not thousands — of young people are frequently stopped at the numerous checkpoints across the South-East, and if anything linked to Biafra is found, such as content on their phones, it is treated as an offense, and they are arrested, detained or otherwise asked to bail themselves — another word for extortion.” The EUAA also summarises reporting of “harassment and extortion of Igbos at checkpoints in the South-East” and frequent and excessive state repression against perceived sympathisers, with mass indiscriminate arrests reported. This is a legal and security risk, not only offence — and it is carried here in the report's own wording because it is safety matter.",
      "EUAA, Nigeria Country Focus §2.9.1 (November 2025), quoting a Nigerian senior security advisor (verified 2026-12-14) — visitor-sensitivities report §2",
    ),
    reported(
      "Flags as a Trigger with Authorities",
      "In Rivers State — neighbouring South-South — Governor Wike in 2020 charged officials to fish out IPOB members and warned chairmen who allowed IPOB to “hold processions and hoist its flag” risked sack, calling flag-hoisting in Oyigbo a “treasonous act”. This proves official rhetoric treated flag display as an offence to act on, in that state at that time; it is not a southeast statute text.",
      "GFH News, reporting a Rivers State government statement (2020) — visitor-sensitivities report §2",
    ),
    notSettled(
      "A Law Banning the Flag by Name — Not Settled; the Conduct That Follows from What Is Proven",
      "No statute text was found that bans the Biafran flag by name. What is proven is the IPOB proscription and the checkpoint practice in the entries above. The advice that follows from proven material alone: do not display, wear, carry, photograph yourself with, or keep saved or shared Biafra/IPOB imagery on a phone you will hand over or have searched at a checkpoint; do not photograph other people displaying it. Do not assume a souvenir flag is harmless.",
      "Visitor-sensitivities report §2 (a flag-specific law labeled NOT SETTLED there)",
    ),
    proven(
      "Sit-at-Home — What It Is",
      "Amnesty International: “The enforcement of a sit-at-home order by IPOB/ESN, across the South-East region, issued on 9 August 2021, has led to human rights violations with people beaten or even killed for defying the order. Schools have been shut, exams disrupted… Markets have been closed with harsh economic consequences for communities across Abia, Anambra, Ebonyi, Enugu and Imo states.” Amnesty notes that authorities blame IPOB/ESN for most deadly attacks, and that IPOB/ESN deny involvement in “unknown gunmen” activities.",
      "Amnesty International, A Decade of Impunity (August 2025) — visitor-sensitivities report §3",
    ),
    reported(
      "The Monday Order — Cancelled on Kanu's Order, and Why It Still Bites",
      "IPOB said the Monday sit-at-home — begun in 2021 to protest Kanu's arrest and extradition from Kenya — was “officially and permanently cancelled with effect from Monday, February 9, 2026” on Kanu's directive, via spokesman Emma Powerful. BusinessDay also records why it persisted: “compliance persisted in many parts of the south-east, often driven by fear, threats and violent enforcement by armed groups, even after IPOB publicly announced its suspension.” Anambra's Governor Soludo had ordered markets and schools to reopen Mondays and threatened sanctions for non-attendance. Follow-up reporting in March 2026 found activities gradually returning on Mondays — substantial turnout in Anambra; Imo phasing out; observance continuing in some parts of Enugu outside the capital, residents still afraid despite government assurances; Ebonyi moving freely every Monday, markets and schools open. SBM Intelligence put the losses from 2021 to early 2025 above ₦7.6 trillion. Attacks and killings linked to IPOB and other pro-Biafra groups declined significantly in 2025 after Simon Ekpa — the Finland-based faction leader who had continued enforcing sit-at-home after Kanu's side suspended it — was arrested in Finland and sentenced there in September 2025 to six years for terrorism-related charges; attribution of attacks remains disputed, IPOB repeatedly saying enforcers were criminals exploiting its name.",
      "BusinessDay, 8 February 2026 and March 2026 follow-up; Premium Times analysis via DailyAdvent — visitor-sensitivities report §3",
    ),
    reported(
      "30 May — Biafra Heroes Remembrance Day Still Bites",
      "Separate from the Monday order: IPOB declared a sit-at-home for 30 May 2026, Biafra Heroes Remembrance Day, described in its statement as a solemn yearly memorial — “not for politics, commerce, entertainment, weddings, burials, meetings, market activities” — and explicitly not the cancelled Monday order. MASSOB separately declared a 30 May 2026 shutdown from 6am to 4pm, markets, schools, banks, and motor parks closed, and cautioned against street processions and marches, expecting heavy Army, Police, and DSS deployment. Sit-at-home calls have also been tied in the past to Kanu court dates and to anniversaries; factions can announce new ones.",
      "JustNews, IPOB May 30 declaration; NewsCentral, MASSOB declaration — visitor-sensitivities report §3",
    ),
    proven(
      "Moving on Such a Day — Check Locally, That Morning",
      "The FCDO, current to 10 December 2026, warns: “Do not assume that reports of a new restriction or its cancellation are reliable. Check current local security information before travelling, avoid demonstrations and gatherings, and monitor official announcements and local reporting.” And: “Curfews and other movement restrictions may be introduced at short notice… avoid road journeys after dark.” The report's synthesis of its sources: on such a day, stay where you are staying; do not make intercity road journeys, market trips, or sightseeing; do not test whether shops “really” close; do not photograph closed markets, enforcers, or security deployments; ask hosts the night before and that morning — local, same-town information outranks national news and outranks this record. If hosts say a Monday is normal in their town, follow hosts, not a blanket rule.",
      "FCDO, Regional Risks — Nigeria (updated 10 December 2026) — visitor-sensitivities report §3",
    ),
    proven(
      "Religion — A Christian Majority, and What Is Respected",
      "The US State Department's International Religious Freedom Report records: “In the southeastern states, where the Igbo ethnic group is dominant, Christian groups, including Catholics, Anglicans, and Methodists, constitute the majority.” A Nnewi city portal puts that city at 96% Christian — a single-city figure, not a census for the whole southeast; Nigeria's government does not track religion in census data. Sunday church, funerals and burials, and priests and pastors are central institutions; Canada's travel advice, updated 8 December 2026, counsels visitors “dress conservatively, behave discreetly, respect religious and social traditions”. Dismissive remarks about Catholicism, Anglicanism, Pentecostal pastors, tithing, or prayer — even as jokes about “brainwashing” or money — are remarks about your hosts' families, schools, and hospitals. No source found quantifies offence; this conduct reading is the report's synthesis, labelled as such there.",
      "US State Department, International Religious Freedom Report (2016); Nnewi city portal; Canada travel advice (updated 8 December 2026) — visitor-sensitivities report §4",
    ),
    notSettled(
      "Proselytising — No Southeast-Specific Rule Found",
      "No source found documents a southeast-specific incident or rule about a visitor proselytising — a Christian of another denomination preaching at hosts, or disparaging traditional religion: Odinani, ancestors, kola-nut prayer, masquerades. Traditional religion survives alongside Christianity in the sources. The prudent conduct consistent with them: accept kola-nut hospitality and a prayer you are offered without correcting anyone's theology; do not call traditional practice “idolatry” or “devilish” to its practitioners; do not preach uninvited in a home, church, or village meeting. This is synthesis, not a proven local prohibition. And a boundary the report states: the southeast is heavily Christian, but Hausa and Fulani Muslim residents and traders live there — do not import anti-Muslim or anti-northern generalisations into southeast conversation.",
      "Visitor-sensitivities report §4 (proselytising labeled NOT SETTLED there)",
    ),
    proven(
      "Party Politics — Rallies, Protests, and Live Fire",
      "The FCDO: “Political rallies, protests and violent demonstrations can take place with little notice… If you see a threatening or intimidating situation, do not try to make your way through it. Turn around and move to safety.” Past protests have seen tear gas, rubber bullets, and live fire; take particular care during election periods. Nigeria's next general elections are scheduled in early 2027 — the period after this record's date is an election season, which raises the temperature of everything in this subject.",
      "FCDO, Safety and Security — Nigeria (verified 2026-12-14) — visitor-sensitivities report §5",
    ),
    reported(
      "Ethnic Hate Speech Online — Already Deployed Ahead of 2027",
      "Dubawa, the fact-checking organisation, analyses that ahead of the 2027 elections online ethnic hate speech is already being deployed, with actors who “portray the Igbos, Yorubas, and, at times, the Hausa-Fulanis as inherently violent, criminal, or unfit for political leadership.” The 2023 cycle is the template: Peter Obi — Labour, Igbo, from Anambra — winning Lagos in February 2023 triggered a surge of anti-Igbo hate online. The practical reading, the report's synthesis: party labels in the southeast are ethnicised quickly by interlocutors even when you meant policy. A visitor pronouncing on Tinubu, Obi, Soludo, or “who rigged what” in a bar, motor park, or family meeting is volunteering for a tribal argument he cannot win and may not be able to leave. Ask questions; do not declare verdicts; never repeat a slur “ironically”; get out of election-period crowds.",
      "Dubawa, analysis of ethnic hate speech ahead of Nigeria's 2027 elections — visitor-sensitivities report §5",
    ),
    reported(
      "Slurs Exist in Both Directions — and the Specific List Is Not Documented",
      "A peer-reviewed study of IPOB discourse analyses Kanu's broadcasts as hate speech: “insults, threats, verbal abuse and hateful comments laden with ethnic prejudice”, specifically negative construction of the Yoruba as out-group, and comments about the government and other ethnic groups “capable of inciting mass violence”. That is a study of a separatist leader's rhetoric — evidence that such rhetoric exists and is studied as hate speech, not evidence about ordinary Igbo opinion. Dubawa documents reciprocal online abuse; a Hausa-language post summarised in the record notes Peter Obi is dismissed by some critics only with “Inyamiri” — a derogatory northern slur for Igbo people. Do not use that word, or any equivalent: anti-Yoruba or anti-Hausa/Fulani epithets, “Fulani herdsmen” as a synonym for all Fulani, Hausa, Muslims, or northerners, jokes about Yoruba “betrayal” in 1966–70 or in 2023, or claims that any group is inherently greedy, cowardly, dirty, or unfit to rule. Sources do not provide a tidy dictionary of Igbo-side slurs for Yoruba and Hausa-Fulani, and inventing one would be fabrication — that specific list is NOT SETTLED, not documented in the sources found. What is documented is the category: ethnic generalisations are heard as hate speech and, in election periods, as incitement.",
      "International Journal of Media & Cultural Politics (2020), study of IPOB discourse; Dubawa — visitor-sensitivities report §6",
    ),
    proven(
      "Farmer–Herder Talk — Handle with Particular Care",
      "IPOB says its ESN was founded in 2020 “in response to rising security threats, particularly those posed by Fulani herdsmen” and claims it reduced farm invasions. Farmer-herder violence is a real, documented security issue in Nigeria — and simultaneously “Fulani” is an ethnic label for millions of non-combatants. A visitor who says “the Fulani are…” has, on this record, moved from a security topic to an ethnic generalisation in one sentence. Talk about a specific incident, in a specific place, if you must talk about it at all; let hosts raise it.",
      "EUAA, Nigeria Country Focus §2.9.1 (November 2025) — visitor-sensitivities report §6",
    ),
    proven(
      "Photography — What the Advisories Prohibit",
      "The FCDO, under “Using cameras in secure areas”: “Photography of government, military buildings and airports may lead to arrest.” Australia's Smartraveller: “Avoid taking photographs of military or police locations or personnel, or in airports.” US State Department country information, via secondary summaries, carries the same line for government, military, or police personnel, installations, and airports. Smartraveller also warns of fake checkpoints set up by gangs, bandits, and terrorists, and of authorised and unauthorised police and military roadblocks as a normal delay. And from the checkpoint entry above: do not film a checkpoint, a soldier, a police station, a government building, an attack aftermath, or a sit-at-home enforcement scene. Put the phone away before a checkpoint, not at it.",
      "FCDO, Safety and Security — Nigeria (verified); Smartraveller — Nigeria — visitor-sensitivities report §7",
    ),
    reported(
      "Photographing People — Ask First, Accept No",
      "Etiquette guidance, consistent across multiple guides: ask first, accept “no”, get a parent's permission for children, ask a host before photographing homes, ceremonies, religious spaces, and market traders; some traders and performers expect payment — agree before, not after. These are etiquette guides, not law — but a refusal ignored is the documented route to anger and confrontation in those guides.",
      "Nigerian culture and etiquette guides (Dwelns; TravelWithHello) — visitor-sensitivities report §7 (labeled REPORTED etiquette there)",
    ),
    proven(
      "At a Checkpoint — The Police Force's Own Tips, in the Report's Own Wording",
      "The Nigeria Police Force's tips, issued via @PoliceNG in May 2019, carried in the report as a numbered list and carried here the same way, because this is safety matter: (1) Slow down — it “douses suspicion that you are a criminal and may want to speed off.” (2) Turn down the car stereo. (3) Keep hands visible. (4) At night, turn on the vehicle's inner light — “it readily sends an unspoken message that you have nothing to hide.” (5) Be friendly and cheerful, commend officers working in bad weather; be polite even when answering questions. (6) “Don't dare or challenge an armed security man to a duel”; don't fight an armed officer; avoid unnecessary argument with armed personnel; never touch an officer in an unfriendly manner; don't speed off while being checked. (7) Note name tags, force numbers, and vehicle if conduct is unprofessional; seek the most senior officer at the checkpoint if things are not going smoothly.",
      "Nigeria Police Force tips, issued via @PoliceNG (May 2019), reproduced in Chronicle, Tekedia, and ThreadReader — visitor-sensitivities report §7",
    ),
    proven(
      "At a Checkpoint — OSAC, and What to Say",
      "The US OSAC Nigeria Crime & Safety Report: “Always slow down and follow directions of police/military at checkpoints. Police and military elements operating checkpoints may shoot at vehicles that appear to be a threat. At night… turn on the interior dome light so officers/soldiers can see how many people are in the vehicle, and remain stationary with your hands in plain sight.” OSAC's 2020 detail is dated and yields to what officers on the spot instruct — follow instructions given at that checkpoint over any written guide, including this one. What to say, the report's synthesis from the Police tips and the greeting sources: “Good afternoon, officer / Good evening, sir” first, before any explanation; state where you are coming from and going to, simply; produce ID and licence when asked; let a local driver or host do most of the talking if you have one. Do not say “Do you know who I am?”, “I am an American/British citizen, you can't…”, anything about Biafra, politics, or your opinion of the police; do not reach for a glovebox or pocket without saying what you are reaching for. Do not offer money — Smartraveller notes police may ask for a bribe if papers are not producible and that paying bribes to foreign officials is illegal for Australians; other nationalities have equivalent laws. Keeping passport, visa, licence, and vehicle papers complete and reachable is the proven mitigation in that advisory.",
      "US OSAC, Nigeria Crime & Safety Report: Abuja (2020); Smartraveller — Nigeria — visitor-sensitivities report §7",
    ),
    notSettled(
      "Fake Checkpoints — No Safe Refusal Procedure Stands in the Record",
      "Smartraveller and the FCDO both warn that criminals and terrorists set up unauthorised, fake checkpoints. There is no visitor-level test in the sources that reliably distinguishes a fake from a real one at night on an intercity road — which is why the advisories converge on: do not travel intercity by road after dark, use trusted transport, and check the whole route in advance. Any safe procedure for refusing to stop is NOT SETTLED. Do not invent one. The FCDO adds the surrounding risk plainly: avoid demonstrations and large gatherings; follow local police and security instructions; curfews come at short notice and failing to observe them risks arrest and detention; avoid road journeys after dark in the southeast; police stations, checkpoints, and patrols have themselves been attacked — at Aba, Abia, on 17 October 2026, two officers were killed by explosives — and the advice is to “avoid the area of an attack”. Being near a checkpoint is itself a risk factor in that advisory, separate from how you behave at it.",
      "Smartraveller — Nigeria; FCDO, Safety and Security and Regional Risks (verified 2026-12-14) — visitor-sensitivities report §7 (refusal procedure labeled NOT SETTLED there)",
    ),
    reported(
      "Greetings That Open Doors",
      "Etiquette in the Igbo-language and culture guides, mutually consistent: the younger greets first — “It is the absolute responsibility of the younger person to initiate the greeting. To wait for an elder to greet first is a grave sign of disrespect”, and to pass an elder without greeting is “a serious failure of upbringing.” Do not initiate a handshake with an elder — wait for the elder to extend a hand; if offered, clasp with both hands. Titled people are greeted by title, not bare name: Ozo, Nze, Ichie; the prefix Ogbuefi; a king as Eze or Igwe — “Igwe!” repeated, bow low; a titled woman as Lolo. Repeating a title — “Nze, Nze, Nze!” — shows reverent enthusiasm. For an older man without a known title, Maazị plus name — “Ndewo, Maazị Obi” — not the bare first name; a bare first name for an elder is the documented error. The words that work, with the guides' meanings: Ndewo / Ndeewo, hello — respectful, any time, especially with someone older. Kedu? / Kedu ka ị mere? — how are you? — ask after family and health before business. Ụtụtụ ọma, good morning; Ehihie ọma, good afternoon; Mgbede ọma, good evening. Nnọọ, welcome. Daalụ / Ị meela, thank you. Biko, please; Ndo, sorry, sorry for your trouble. Chukwu gọzie gị — God bless you: a warm close, especially to an elder or someone generous with time. Nwanne m — my brother, my sister: friendly, for peers and kin once warmed up, not a first word to an elder.",
      "Igbo greeting-etiquette guides (Ozikoro; Bubblegum; Beatlingo; IgboChat) — visitor-sensitivities report §8 (labeled REPORTED etiquette there)",
    ),
    reported(
      "Kola Nut Conduct",
      "Formal greeting in a home or meeting is often completed by the presentation and breaking of kola nut — Iwa Oji — with prayer by the host or lineage head. The visitor's conduct, the report's synthesis: receive what you are offered with the right hand or both hands; wait for the host to pray and break it; do not refuse contemptuously, and do not photograph the prayer uninvited. If you cannot eat it for health reasons, say so apologetically — “Ndo, biko” — rather than pushing it away. Dress and conduct in religious and traditional settings follow the same guides: give and receive with the right hand or both hands, greet before asking anything, dress modestly at churches, mosques, and shrines — etiquette, not law.",
      "Ozikoro; African Knowledge Atlas, Igbo greetings and kola etiquette — visitor-sensitivities report §8",
    ),
    proven(
      "Lagos in Transit — The Documented Suppression, Stated as the Sources Put It",
      "The US State Department's 2023 Country Reports on Human Rights Practices: Nigeria, as quoted by BusinessDay: “During the March 18 state election in Lagos, All Progressives Congress (APC) supporters reportedly intimidated and suppressed voters in Igbo-dominated areas, which Labour Party presidential candidate and ethnically Igbo Peter Obi won in the February 25 national election. Viral videos on social media showed APC supporters in Ojo threatening to attack ethnic Igbo voters presumed to be pro-Obi. In Eti-Osa, APC supporters also attacked journalists and, in some cases, shut down voting and prevented non-Yoruba voters from accessing polls. They similarly destroyed property and physically blocked voters in Amuwo-Odofin.” Note the State Department's own word: reportedly. The NDI/IRI International Election Observation Mission's Final Report 2023 records: “Lagos experienced more than a dozen incidents of violent voter suppression, most targeted at Igbo neighborhoods.” The EU Election Observation Mission 2023, as summarised in BusinessDay and Dubawa, records Lagos among the worst-affected states for thuggery and intimidation, with “state-affiliated violent groups attacked voters of Igbo origin and those who looked like Igbos”, and at least 74 fatalities in 101 violent incidents in the campaign nationally. Two named utterances stand widely reported in those summaries: MC Oluomo, Lagos parks chairman and APC ally, on video telling Igbo voters to vote APC or stay home before 18 March 2023 — he later said he was joking with a neighbour, and a police spokesman publicly advised taking it as a joke; and Bayo Onanuga, Tinubu spokesman and later presidential adviser, posting after the presidential vote: “Let 2023 be the last time of Igbo interference in Lagos politics… It is Yoruba land. Mind your business.” Ohanaeze Ndigbo Worldwide's own statement — allegations, presented as allegations — said it observed “orchestrated ethnic profiling, hate speech… and outright demolition of Igbo properties and liquidation of their sources of income in Lagos State since a few years now”, citing the Akere spare-parts market fire of 8 March 2023 and the June 2023 Alaba demolitions.",
      "US State Department, 2023 Country Reports on Human Rights Practices: Nigeria, via BusinessDay; NDI/IRI Final Report 2023 Nigeria IEOM; EU EOM 2023 via BusinessDay and Dubawa; Ohanaeze Ndigbo Worldwide statement via Free Library — visitor-sensitivities report §9",
    ),
    reported(
      "#IgboMustGo — The 2024 Online Call",
      "In July–August 2024 an anonymous X handle, @Lagospedia, called for Igbo to vacate Lagos and the Southwest and for a #IgboMustGo protest on 20–30 August 2024. No source found records such a protest actually expelling anyone; the account was suspended.",
      "ThisIsLagos, on the #IgboMustGo call and the account's suspension — visitor-sensitivities report §9",
    ),
    proven(
      "Lagos — The Counter-Record, in the Same Sources",
      "The Lagos State Government, August 2024: Governor Sanwo-Olu “wish[es] to distance themselves from the reckless, divisive and dangerous rhetoric, saying Lagos remains home to every Nigerian citizen regardless of their ethnic nationality”, called the post an attempt to sow discord between Yoruba and others who made Lagos home, and asked security agencies to investigate those behind the handle. Africa Check, on Alaba: the June 2023 action demolished 17 distressed buildings marked since 2016, 2020, and 2022 notices — not the entire Alaba International Market; claims that the government planned to demolish the whole market and expel Ndigbo were false and “could stoke tensions”; Sanwo-Olu met affected traders including Igbo leaders and set up a joint working committee. And the context that cuts against a blanket-hostility reading: Lagos voters gave Peter Obi 582,454 votes against Tinubu's 572,606 in Lagos in February 2023 — the suppression documented above followed an Igbo candidate winning Lagos, with many Yoruba voters among his voters. The EUAA frames election-period Igbo suppression as a period phenomenon: “During election periods, there have been reports of instances of voter suppression and intimidation targeting Igbo communities, including violence against Igbo voters, online and public hate speech, destruction of Igbo-owned businesses.”",
      "Lagos State Government (August 2024), via BusinessDay; Africa Check, Alaba demolition fact-check; INEC results via The III Avenue analysis; EUAA §2.9.1 — visitor-sensitivities report §9",
    ),
    notSettled(
      "Lagos — The Stronger Claims in Both Directions Are Not Settled",
      "The report's practical takeaway for a transit passenger, as synthesis: the documented risk in Lagos is concentrated in election periods, political argument, and online-fuelled flare-ups, plus ordinary big-city street crime — the FCDO names the Lagos mainland, crowded areas, and the night. No source found documents routine, everyday attacks on Igbo visitors simply passing through Lagos outside those contexts, and no source found documents the reverse claim that there is no problem. Both stronger claims are NOT SETTLED on this record. Do not debate Lagos politics and indigeneity in transit spaces — “no man's land” against “Yoruba land” is the exact flashpoint phrase in the Onanuga post.",
      "Visitor-sensitivities report §9 (both stronger claims labeled NOT SETTLED there)",
    ),
    reported(
      "Say This — The Report's Plain List",
      "“Ndewo, Maazị / Ndewo, sir / Good afternoon, ma” — greet first, elders first, before any request; add “Kedu ka ị mere? How is family?” — “Daalụ. Chukwu gọzie gị.” — thank you; God bless you, on leaving a home. — “Biko, ndo.” — please; sorry — early and often. — At a checkpoint: “Good evening, officer.” Then short, true answers; let your driver or host speak. — About the war, if an elder raises it: “Ndo. I'm sorry for what your family went through. I came to learn — please tell me.” Then listen. — About anything political you are pressed on: “I'm just home for the first time, I'm here to listen and learn, not to talk politics.” — “My hosts said…” — defer visibly to hosts and elders on plans, routes, and whether a day is a sit-at-home day.",
      "Visitor-sensitivities report §10 — the report's own plain list, drawn from the sources in the entries above",
    ),
    reported(
      "Avoid This — The Report's Plain List",
      "Don't say: anything joking about Biafra, starvation, the war dead, Ojukwu or Gowon verdicts, “Igbo coup”, or whether Biafra should exist. — Don't display, wear, carry, save on your phone, or photograph: Biafra/IPOB flags, colours-as-a-statement, maps, songs, or other people's displays. — Don't photograph: soldiers, police, checkpoints, police stations, government buildings, airports, bridges or oil infrastructure, an attack scene — or people, children, ceremonies, traders, without asking first and accepting no. — Don't say ethnic generalisations: “the Yoruba are…”, “the Fulani/Hausa are…”, “northerners are…”, any slur in any direction, even quoted or joking — especially in election season (now, ahead of 2027). — Don't pronounce on Tinubu, Obi, APC, Labour, APGA, rigging, or “who owns Lagos” — in the southeast or in Lagos. — Don't mock or correct: Catholic, Anglican, or Pentecostal practice, tithing, prayer, kola-nut prayer, ancestors, masquerades, traditional religion. — Don't do the IJGB performance the stereotype mocks: constant comparisons to abroad, complaining about power, traffic, or food to hosts, flashing dollars, phones, or jewellery, announcing what things cost “back home”. — Don't argue, dare, or reach suddenly at a checkpoint; don't speed off; don't offer money. — Don't plan road movement on a Monday or on 30 May — or any announced sit-at-home or curfew day — without same-day confirmation from hosts in that town; don't travel intercity after dark.",
      "Visitor-sensitivities report §10 — the report's own plain list, drawn from the sources in the entries above",
    ),
    notSettled(
      "What the Record Does Not Settle — The Visitor List in Whole",
      "The report closes with what it could not settle, carried here in whole. Whether returnees are systematically overcharged in the southeast specifically, and by how much — the evidence found is Lagos and Detty December and general IJGB perception, not southeast measurement. A statute banning the Biafran flag by name — the proscription of IPOB and checkpoint practice are proven; a flag-specific law text was not found. A documented dictionary or list of Igbo-side slurs for Yoruba and Hausa-Fulani, and any southeast-specific proselytising prohibition or incident — category-level hate-speech evidence exists; those specifics were not documented in sources found. The exact civil-war death toll — sources range from about 500,000 to 3 million and flag the figures as contested. Which government's travel level for the southeast is “right” — the UK (all but essential travel: Abia, Anambra, Imo), the US (Do Not Travel: Abia, Anambra, Enugu, Imo), Australia (Do Not Travel: the southeast states including Enugu and Ebonyi, per summaries), and Canada (Avoid All Travel to Abia, Anambra, Enugu, Imo and others, high caution for Lagos city) diverge; all are accurately reported in this subject as those governments' positions. Whether Monday sit-at-home observance has ended in any given town on any given future Monday — March 2026 reporting was gradual and uneven, Ebonyi free and parts of Enugu still fearful, and the FCDO warns not to assume cancellation reports are reliable; only same-day local confirmation settles it. And whether #IgboMustGo (2024) represented any organised offline movement — the sources record the online call, its condemnation by Lagos State, and the account's suspension, and no expulsion protest.",
      "Visitor-sensitivities report, “Could not verify / NOT SETTLED”, carried in whole",
    ),
  ],
};
