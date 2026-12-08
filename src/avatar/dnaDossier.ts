/**
 * THE DNA DOSSIER (owner order 2026-12-08, live voice call).
 *
 * Domenick's private office study of his own blood: for every
 * component of his DNA result — where the place is, exactly; what
 * predominates there (peoples, kingdoms, language, food, craft);
 * and what the people held sacred (their own faiths and ritual
 * practice, magic where the record holds it, Islam, Christianity,
 * and when each arrived). "I want to know all of it."
 *
 * OWNER ADDITION (same call): each component also carries its
 * relation to Egypt — stated where the record holds one, and
 * stated plainly as none where it holds none — and its journey:
 * why people left or were taken, the routes they traveled, and
 * how the line reached Louisiana and Alabama. No invented
 * lineage: where a road cannot be traced, the page says so.
 *
 * THE RECORD: MyHeritage, kit MH-3266Y6, verified from his own
 * screenshots 2026-11-18 and carried in his standing record:
 * Nigerian 81.5% (sub-groups: Louisiana and Southeastern Texas;
 * Southern and Northeastern USA), West African 6.5%, Central
 * African 5.8%, Portuguese 3.6%, Egyptian 1.4%, Spanish / Catalan /
 * Basque 1.2%. Total 100%. The same six, in the same order and
 * with the same figures, anchor the library shelves
 * (libraryShelves.ts) — the two agree; nothing here invents a
 * percentage or a component.
 *
 * GRADING, on the face of every block:
 *   documented — in the primary record: texts, inscriptions,
 *     dated events, named holders and museums.
 *   consensus  — independent scholars agree on the reading.
 *   broad      — true in outline, stated in broad strokes; the
 *     fine detail varies by people, town and century.
 *
 * Pure data — unit-testable, no DOM. The Egyptian seat at the end
 * carries the substance of his Egyptian Studies Library (the
 * history and the source shelf) into the same office.
 */

export type DossierGrade = "documented" | "consensus" | "broad";

export type DossierBlock = {
  heading: string;
  grade: DossierGrade;
  body: readonly string[];
};

export type DossierPart = {
  heading: string;
  blocks: readonly DossierBlock[];
};

export type DnaComponent = {
  id: string;
  title: string;
  /** His figure from the record, percent. */
  share: number;
  /** One line: what this thread is. */
  line: string;
  parts: readonly DossierPart[];
  /** Sub-groups named inside the component on his result. */
  subgroups?: readonly DossierPart[];
};

export const DNA_RECORD_SOURCE =
  "MyHeritage — kit MH-3266Y6, verified from Domenick's own screenshots, 2026-11-18. " +
  "The six components below are the whole result; they sum to 100%.";

export const GRADE_LABEL: Record<DossierGrade, string> = {
  documented: "Documented fact",
  consensus: "Scholar consensus",
  broad: "Broad strokes",
};

export const DNA_COMPONENTS: readonly DnaComponent[] = [
  {
    id: "nigeria",
    title: "Nigeria",
    share: 81.5,
    line: "The largest root — four fifths of the whole result, and the lines that carried it to Louisiana and Texas.",
    parts: [
      {
        heading: "The place, exactly",
        blocks: [
          {
            heading: "Where it is",
            grade: "documented",
            body: [
              "Nigeria sits on the Atlantic coast of West Africa, between Benin to the west and Cameroon to the east, with Niger and Chad to the north. It is Africa's most populous country — over 220 million people — and the continent's largest economy.",
              "Two great rivers define it: the Niger, entering from the northwest, and the Benue, entering from the east. They join at Lokoja and flow south together through the Niger Delta to the sea. The south is rainforest and mangrove delta; the middle belt is woodland and farmland; the north rises into savanna and, at its edge, the Sahel. Lagos, on the coast, is one of the largest cities in Africa; Abuja, in the center, is the capital.",
            ],
          },
        ],
      },
      {
        heading: "What predominates there",
        blocks: [
          {
            heading: "The peoples",
            grade: "documented",
            body: [
              "More than 250 peoples live inside Nigeria's borders. The three largest: the Hausa of the north, the Yoruba of the southwest, and the Igbo of the southeast. The Edo of Benin City, the Nupe and Tiv of the middle belt, the Kanuri of the northeast, the Ijaw of the Delta, and the Fulani — cattle people spread across the north — stand close behind.",
              "The working languages match the map: Hausa in the north, Yoruba in the southwest, Igbo in the southeast, with English as the official language of the state and Nigerian Pidgin as the street language that crosses every line.",
            ],
          },
          {
            heading: "Kingdoms and states",
            grade: "documented",
            body: [
              "The Nok culture (roughly 900 BC – AD 200) left naturalistic terracotta heads across the central plateau and some of the earliest ironworking in sub-Saharan Africa. In the southwest, Ile-Ife rose as the Yoruba holy city — its bronze and terracotta heads are among the most naturalistic sculptures of the ancient world — and the Oyo Empire later ruled a cavalry state reaching toward the coast.",
              "The Benin Empire of the Edo people (from about the 1200s to 1897) built Benin City behind enormous earthwork walls and cast the famous Benin Bronzes — brass plaques and heads of a technical level Europe recorded with astonishment. The Igbo east ran largely without kings: village democracies, age grades, and the ritual authority of Nri. In the north, the Hausa city-states (Kano, Katsina, Zazzau and others) grew rich on trans-Saharan trade, east of them stood Kanem-Bornu — one of the longest-lived states in African history — and in 1804 the Fulani reformer Usman dan Fodio's jihad raised the Sokoto Caliphate over the north.",
            ],
          },
          {
            heading: "Food and craft",
            grade: "broad",
            body: [
              "The table: jollof rice — the West African dish argued over at every border — egusi soup thickened with melon seed, pounded yam and fufu with drawn soups, suya (spiced grilled meat) in the north, pepper soup, moi-moi and akara from beans, and palm oil and yam under almost everything in the south.",
              "The crafts: Benin brass casting by lost wax, Ife's heads, Yoruba indigo dyeing and aso-oke weaving, Igbo akwete cloth, Hausa leather work and the great indigo dye pits of Kano, some in use for five centuries.",
            ],
          },
        ],
      },
      {
        heading: "What they held sacred",
        blocks: [
          {
            heading: "The old faiths — and yes, ritual practice",
            grade: "documented",
            body: [
              "The Yoruba held one of the most complete religious systems in Africa: one high God, Olodumare, and beneath him the orishas — Shango of thunder, Ogun of iron and the road, Osun of the river, Eshu the messenger who carries every prayer to its address. Ifá divination, worked by babalawo priests through palm nuts and a vast memorized corpus of verses, is inscribed by UNESCO as a heritage of humanity. Kingship itself was sacred: the Oba of Benin and the Ooni of Ife ruled as ritual figures, not only political ones.",
              "The Igbo worshipped Chukwu, the high God, and Ala, the earth goddess who holds morality and the ancestors; dibia — diviners and healers — read the spiritual world and treated the sick. Among the Hausa, the Bori possession practice honored the iskoki, spirits, and survives inside a now-Muslim north.",
              "Ritual power was not fringe in any of these systems — it was the working machinery: divination before decisions, sacrifice, charms and medicines prepared by specialists, festivals that reset the town's standing with the unseen. That is the documented shape of it: magic, in the old sense of spoken and ritual power, sat at the center of public life.",
            ],
          },
          {
            heading: "Islam and Christianity — when each arrived",
            grade: "documented",
            body: [
              "Islam came over the Sahara with the trade caravans — present in Kanem by about the 11th century, in the Hausa cities by the 14th and 15th, and made state-deep in the north by the Sokoto jihad of 1804. The north is predominantly Muslim to this day, with Sufi orders strong inside it.",
              "Christianity touched the coast with the Portuguese in the 1400s and made little ground; its real growth came with 19th-century missions — Anglican, Methodist, Baptist and Catholic — across the south, alongside freed-slave returnees from Sierra Leone and Brazil who carried it themselves. The south today is predominantly Christian, in historic churches and in the great Pentecostal movement Nigeria now exports to the world.",
              "The old practice never fully left either frame: traditional festivals, divination and ancestor honor persist, sometimes openly, sometimes folded inside the newer faiths.",
            ],
          },
          {
            heading: "What crossed the ocean",
            grade: "consensus",
            body: [
              "Yoruba religion crossed the Atlantic in the holds of slave ships and survived: as Lukumi (Santería) in Cuba, Candomblé in Brazil, Orisha practice in Trinidad — Shango, Ogun and Osun still called by name. It is one of the clearest lines in this whole dossier: a faith that was carried, hidden, and kept.",
            ],
          },
        ],
      },
      {
        heading: "The relation to Egypt",
        blocks: [
          {
            heading: "What the record holds — and what it does not",
            grade: "broad",
            body: [
              "Stated plainly first: no document ties the kingdoms of Nigeria — Ife, Benin, Oyo, the Hausa cities — to pharaonic Egypt. They rose two thousand years and more after the pyramids, a continent's width away, and no inscription, king-list or trade ledger joins them. Any claim of a direct line would be invention, and this dossier does not make it.",
              "What the record does hold is the web that later bound West Africa to the Nile. The Hausa cities and Kanem-Bornu traded north across the Sahara into North Africa for centuries. The pilgrimage road from Kano ran east through Bornu and the Sudan toward the Red Sea, and Cairo stood on the wider road of learning: West African scholars studied at al-Azhar, and pilgrims passed through Egypt on the way to Mecca for century after century. The connection is real, but it is medieval and Islamic — a road of caravans and books, not of pharaohs.",
            ],
          },
        ],
      },
      {
        heading: "The journey",
        blocks: [
          {
            heading: "The crossing — it was not a choice",
            grade: "documented",
            body: [
              "For the African pieces of this record, the journey was not migration. It was capture and sale: wars between states, kidnapping, and judicial enslavement fed captives to the coast, where European ships waited. The Bight of Benin and the Bight of Biafra — Nigeria's own coasts — were two of the great embarkation shores of the whole trade; millions passed through them across three and a half centuries.",
              "Louisiana's French-period ships drew heavily on Senegambia and the Bight of Benin, and Louisiana's records name Yoruba, Igbo (written 'Ebo'), Fon and Hausa people among the enslaved — nations, not cargo, in the paperwork of the time. After the United States banned the import trade in 1808, the road turned inward: the domestic slave trade marched and shipped people from the older South to New Orleans, one of the largest slave markets in North America, and up the river to the sugar and cotton parishes.",
            ],
          },
          {
            heading: "The last ship — his own ground",
            grade: "documented",
            body: [
              "The final documented chapter stands in Alabama. In 1860 the schooner Clotilda — the last known slave ship to reach the United States — smuggled about 110 captives from Ouidah, on the Bight of Benin, into Mobile Bay, fifty-two years after the trade was banned. The survivors, freed in 1865, built Africatown outside Mobile — a self-governing African town on Alabama soil, whose descendants and church stand there still. The road from the Nigerian coast to his own ground is not a metaphor in the record; it has a ship's name and a town's name. The American half of the road — Louisiana and southeastern Texas, the South and the Northeast — is carried in the two sub-groups below.",
            ],
          },
        ],
      },
    ],
    subgroups: [
      {
        heading: "Sub-group — Louisiana & Southeastern Texas",
        blocks: [
          {
            heading: "The place",
            grade: "documented",
            body: [
              "His result names the African-American communities of Louisiana and southeastern Texas inside the Nigerian share. Louisiana: New Orleans and the river parishes, then west into the prairie parishes — Lafayette, Opelousas, Lake Charles — and across the Sabine into Texas: Beaumont, Port Arthur, Houston. French Louisiana, then Spanish Louisiana (1763–1800), then American — each left law, names and blood in the Creole population.",
            ],
          },
          {
            heading: "What predominates there",
            grade: "broad",
            body: [
              "Creole culture: French and Spanish colonial lines woven with African and Native ones. Congo Square in New Orleans — where the enslaved were permitted to gather, drum and dance on Sundays — is a documented seedbed of American music: the line runs from there through jazz, and west through zydeco, the accordion music of Black Creoles in the prairie parishes and east Texas. The food is its own canon: gumbo (its name from a West African word for okra), jambalaya, étouffée, boudin.",
            ],
          },
          {
            heading: "What they held sacred",
            grade: "documented",
            body: [
              "Louisiana Voodoo grew here — a real religion built in the city and the parishes from West and Central African practice (Fon, Yoruba and Kongo strands), Catholic saints and sacramentals, and Native knowledge of the land. Marie Laveau of New Orleans is its most famous priestess, a historical person, not a legend. Alongside it: the Black Catholic parishes, the Baptist churches, and hoodoo — the practical ritual work of roots, candles and prayer that runs beside the churches rather than against them.",
            ],
          },
        ],
      },
      {
        heading: "Sub-group — Southern & Northeastern USA",
        blocks: [
          {
            heading: "The place and the line",
            grade: "documented",
            body: [
              "The second named sub-group is the wider African-American line: the South first — the plantation belt from Virginia and the Carolinas through Georgia, Alabama, Mississippi to Louisiana — and then the Northeast, reached by the Great Migration (roughly 1916–1970), when millions of Black Southerners moved to New York, Philadelphia, Boston, Pittsburgh and the industrial cities. Harlem and Bedford-Stuyvesant, North Philadelphia, Roxbury: Southern roots in Northern streets.",
            ],
          },
          {
            heading: "What they held sacred",
            grade: "broad",
            body: [
              "The Black church stands at the center — Baptist and Methodist first, then the Pentecostal and Holiness churches — carrying worship, politics, schooling and mutual aid in one institution. Around it, older African shapes survived in American dress: the ring shout of the Georgia and Carolina coast (the Gullah-Geechee people of the Sea Islands kept the most African language and practice on the mainland), call-and-response, and the rootwork traditions of the rural South. On the coast, Gullah-Geechee sweetgrass basketry and language are documented survivals, not reconstructions.",
            ],
          },
        ],
      },
    ],
  },
  {
    id: "west-africa",
    title: "West Africa",
    share: 6.5,
    line: "The wider West African world beyond Nigeria's borders — Ghana, Mali, Senegal: the gold empires and Vodun's homeland.",
    parts: [
      {
        heading: "The place, exactly",
        blocks: [
          {
            heading: "Where it is",
            grade: "documented",
            body: [
              "Everything west of Nigeria to the Atlantic, and north into the desert's edge: Ghana, Mali, Senegal, Guinea, Ivory Coast, Burkina Faso, Benin, Togo, Sierra Leone, Liberia, the Gambia, Guinea-Bissau, Niger and Mauritania. The Senegal and upper Niger rivers cross it; the Sahel — the grassland shore of the Sahara — bands the north, and the forest meets the sea in the south.",
              "This is the region his test separates from Nigeria proper: the same broad world, different peoples and older empires.",
            ],
          },
        ],
      },
      {
        heading: "What predominates there",
        blocks: [
          {
            heading: "The empires of the Sudan",
            grade: "documented",
            body: [
              "The Ghana Empire (Wagadu, roughly AD 300–1100) taxed the gold-and-salt trade where desert met savanna. The Mali Empire (1235–1670) succeeded it: Sundiata founded it, and Mansa Musa's pilgrimage of 1324 — his caravan's gold spending in Cairo moved the price of gold for years — announced it to the world. Timbuktu and the Sankore madrasa made Mali a byword for scholarship, with libraries of hundreds of thousands of manuscripts. Songhai (1464–1591) grew larger still before Moroccan guns ended it.",
              "On the forest edge, the Akan raised the Ashanti Empire (1701–1901), held together by the Golden Stool — the nation's soul in physical form — and by gold so plentiful the coast took its name: the Gold Coast. West along the Bight of Benin stood Dahomey, the Fon kingdom of Abomey, famous for its palace reliefs and its women soldiers.",
            ],
          },
          {
            heading: "Peoples, food and craft",
            grade: "broad",
            body: [
              "Akan (Twi-speaking) in Ghana, Wolof and Serer in Senegal, Bambara and Dogon in Mali, Fon in Benin, Fulani herders across the whole Sahel. The food: groundnut stew (maafe), Senegal's thieboudienne — fish, rice and vegetables, the ancestor of jollof — fufu with light soup in Ghana, attiéké in Ivory Coast. The crafts: Ashanti kente cloth and goldweights, Bogolan mud cloth in Mali, bronze and terracotta down the coast.",
            ],
          },
        ],
      },
      {
        heading: "What they held sacred",
        blocks: [
          {
            heading: "Vodun — this is its homeland",
            grade: "documented",
            body: [
              "Benin is the homeland of Vodun — the word itself is Fon for spirit. A complete system: Mawu-Lisa the creator pair, and the vodun — spirits of earth, sky, iron, water and the ancestors — served by priests, shrines, divination (Fa, the Fon form of Ifá) and ceremony. It is an officially recognized religion in Benin today, with a national Vodun Day on January 10. From here and from Kongo it crossed to Haiti as Vodou and to Louisiana — one root of the practice named in his Louisiana sub-group.",
              "The Akan held Nyame, the sky God, and the abosom, spirits of rivers and groves; the Serer of Senegal kept the Roog creator faith; the Dogon of Mali preserved a cosmology scholars have studied for a century. Sacred kingship, ancestor shrines and divination run through all of it.",
            ],
          },
          {
            heading: "Islam and Christianity — when each arrived",
            grade: "documented",
            body: [
              "Islam arrived early here — with the desert trade by the 8th–11th centuries, royal at Mali's court, scholarly at Timbuktu, and carried in later centuries by Sufi orders: the Tijaniyya across the region and Senegal's Mourides, whose holy city is Touba. Senegal, Mali and Guinea are Muslim-majority today.",
              "Christianity came by sea: Portuguese chapels on the Ghana coast from the 1480s (Elmina Castle, 1482, held one), then sustained missions in the 19th century. It predominates now in Ghana's south and along the coasts. Gorée Island off Dakar and Elmina stand as the documented doors of the slave trade — the points where this region's people, and its faiths, were forced into the Atlantic world.",
            ],
          },
        ],
      },
      {
        heading: "The relation to Egypt",
        blocks: [
          {
            heading: "Mansa Musa in Cairo, 1324",
            grade: "documented",
            body: [
              "This is the strongest documented meeting between any of his African homelands and Egypt. In 1324 Mansa Musa, emperor of Mali, made the pilgrimage to Mecca with a caravan the sources number in the tens of thousands, carrying gold on a scale that announced an empire. He passed through Cairo and spent and gave so freely that the price of gold in the city stayed depressed for years afterward — recorded by the Egyptian historian al-Umari, who took the account from men who had seen it.",
              "Behind the spectacle stood a working system: for centuries West African gold crossed the Sahara to North Africa and the Mediterranean, and salt, cloth, brass and books came back. Timbuktu's scholars wrote and corresponded inside the same Islamic world of learning whose eastern seats included Cairo and al-Azhar, and West African pilgrims and students traveled that road for generations. Gold and learning — those are the two documented threads between this piece of his blood and Egypt.",
            ],
          },
        ],
      },
      {
        heading: "The journey",
        blocks: [
          {
            heading: "Senegambia to Louisiana",
            grade: "documented",
            body: [
              "The enslaved of this region were taken the same way as Nigeria's — war, capture, sale — and shipped from the Senegal and Gambia rivers, the Guinea coast, and the Gold and Slave coasts. For Louisiana specifically the record is unusually precise: the historian Gwendolyn Midlo Hall's research on the French period showed Senegambia as the predominant African source of early Louisiana, with the Bambara of the upper Niger named again and again in its records. The first French ships of 1719 were sent for Senegambians deliberately — people who knew rice, to teach a colony that did not.",
              "Rice knowledge, indigo work, cattle craft: this region's people carried skills Louisiana was built on, and their names survive in its records — Wolof, Bambara, Fulani, Mandinka. From Louisiana the domestic trade carried their descendants across the South, and the Gulf's other door received them too: Mobile's last chapter of the crossing, the Clotilda of 1860, is told in full under Nigeria.",
            ],
          },
        ],
      },
    ],
  },
  {
    id: "central-africa",
    title: "Central Africa",
    share: 5.8,
    line: "The Congo Basin and the Bantu world — Kongo, the river, and one of the oldest Christian kingdoms in Africa.",
    parts: [
      {
        heading: "The place, exactly",
        blocks: [
          {
            heading: "Where it is",
            grade: "documented",
            body: [
              "The basin of the Congo River — the second-largest rainforest on Earth — across today's DR Congo, Republic of Congo, northern Angola, Cameroon, Gabon, the Central African Republic and Equatorial Guinea. The river system is the road network: thousands of miles of navigable water through forest, opening to the Atlantic at the Congo mouth.",
            ],
          },
        ],
      },
      {
        heading: "What predominates there",
        blocks: [
          {
            heading: "Kingdoms of the forest and savanna",
            grade: "documented",
            body: [
              "The Kingdom of Kongo (about 1390–1914) ruled from Mbanza Kongo over the lower river and the Angola coast — a centralized state with provinces, a capital city, and diplomacy conducted as an equal with Portugal and the Vatican. South of the forest, the Luba Empire built a sacred kingship whose regalia and memory devices (lukasa boards) are studied worldwide; the Lunda spread its political system across the savanna; the Kuba kingdom produced some of Africa's most refined art, including its patterned raffia cloth.",
              "In Angola, the Ndongo kingdom gave the Atlantic world Queen Nzinga (Njinga Mbande), who fought and negotiated with the Portuguese for decades in the 1600s and remains a national hero. The languages are Bantu: Kikongo, Lingala, Tshiluba, Kimbundu, and Swahili in the east. The food: cassava in every form — fufu, saka-saka (pounded leaves), pondu — with palm oil, river fish and beans.",
            ],
          },
          {
            heading: "The craft of power",
            grade: "documented",
            body: [
              "Kongo blacksmiths and carvers made the minkisi (singular nkisi) — figures and bundles built to hold spiritual force: the famous nkisi nkondi, the nail-studded power figures, were activated by oath, medicine (bilongo) and the specialist who made them. They were legal instruments as much as sacred ones — oaths were sworn on them, disputes settled by them. Kuba raffia weaving, Luba carving and Kongo ivory work stand in museums worldwide.",
            ],
          },
        ],
      },
      {
        heading: "What they held sacred",
        blocks: [
          {
            heading: "The Kongo world of spirits",
            grade: "documented",
            body: [
              "Kongo religion held Nzambi a Mpungu, the creator, above a populated unseen world: the simbi, spirits of water, forest and place, and the ancestors, who remained active members of the family. The nganga — priest, healer and diviner in one — diagnosed misfortune, compounded medicines and empowered the minkisi. The dead crossed the water-line (kalunga) to the world of the ancestors; the Kongo cosmogram — a cross in a circle marking the four moments of the sun — diagrams the whole system, and that same cross-sign has been identified by scholars in the African-American Americas, in Cuba, Brazil and the United States South.",
            ],
          },
          {
            heading: "Christianity — early, and chosen",
            grade: "documented",
            body: [
              "Kongo is the great exception to the usual story: in 1491 its king, Nzinga a Nkuwu, accepted baptism, and his son Afonso I (reigned 1509–1543) built Kongo into a self-consciously Christian kingdom — churches, schools, Kongo priests and ambassadors to Rome — generations before European missions existed elsewhere in Africa. It blended with the older practice: Kongo Catholic crucifixes were cast in local style, and in 1704 the prophet Dona Beatriz (Kimpa Vita) led the Antonian movement, teaching that Jesus and Mary were of Kongo — she was burned for it in 1706 and is remembered as a national figure.",
              "In the colonial centuries missions deepened the map; in 1921 Simon Kimbangu's ministry raised one of Africa's largest independent churches. Islam stayed marginal here except in the east. Central Africans were taken in very large numbers into the Atlantic trade — to Brazil, the Caribbean and Louisiana — and Kongo practice is one of the documented roots under Congo Square and Louisiana's ritual world.",
            ],
          },
        ],
      },
      {
        heading: "The relation to Egypt",
        blocks: [
          {
            heading: "The honest answer",
            grade: "broad",
            body: [
              "The record holds none, and this page says so plainly. No trade route, embassy, text or artifact joins the Kingdom of Kongo or Angola to Egypt — pharaonic, Christian or Islamic. Kongo's documented outside ties ran west to Portugal and Rome and inside Africa; Egypt's ran to the Mediterranean, the Red Sea and the Nile. The two worlds did not, on any evidence that survives, meet.",
              "Geography offers only a footnote: the Nile's remotest sources rise in the Great Lakes country east of the Congo Basin, so the water of Egypt's river begins not far — in continental terms — from this piece's eastern edge. That is a fact about rivers, not about peoples, and it is the whole of the connection the record allows.",
            ],
          },
        ],
      },
      {
        heading: "The journey",
        blocks: [
          {
            heading: "The largest shore of the crossing",
            grade: "documented",
            body: [
              "West-Central Africa — Kongo and Angola — was the single largest embarkation region of the entire Atlantic trade: roughly two of every five Africans forced across the ocean embarked here, most through Luanda (founded by the Portuguese in 1576) and Benguela. The causes stand in Kongo's own record: a kingdom drawn deep into Atlantic commerce, wars with its neighbors and civil wars after 1665, and a Portuguese colony in Angola that raided and bought inland for three centuries.",
              "The greatest number went to Brazil; great numbers also reached the Caribbean and North America. Louisiana's records name 'Congo' among its African nations from the French period on — Kongo people were among the colony's documented arrivals, some on ships direct from Angola in the 1720s and 1730s — and the name survives in the city's sacred geography: Congo Square. In Louisiana their Catholic layer, carried from Kongo itself, met the French and Spanish church, and Kongo signs — the cosmogram among them — entered the ritual ground of the Gulf South.",
            ],
          },
        ],
      },
    ],
  },
  {
    id: "portugal",
    title: "Portugal",
    share: 3.6,
    line: "The seafaring thread — the small country whose ships touched every other coast in this dossier.",
    parts: [
      {
        heading: "The place, exactly",
        blocks: [
          {
            heading: "Where it is",
            grade: "documented",
            body: [
              "The Atlantic edge of the Iberian Peninsula in western Europe: a long, narrow country between Spain and the ocean, with Lisbon on the Tagus river near its mouth, plus the Madeira and Azores islands out in the Atlantic. One of Europe's oldest states — a county from 868, a recognized kingdom by 1179.",
            ],
          },
        ],
      },
      {
        heading: "What predominates there",
        blocks: [
          {
            heading: "The age of the ships",
            grade: "documented",
            body: [
              "Portugal built the first global maritime empire. Under the sponsorship associated with Henry the Navigator, its sailors worked down the African coast; Bartolomeu Dias rounded the Cape of Good Hope in 1488; Vasco da Gama reached India in 1498; Cabral reached Brazil in 1500. For a century the Portuguese were the Europeans present at Benin, at Kongo, at Elmina — the ports named in the other sections of this dossier. The Portuguese language went with the ships: it is official today in Brazil, Angola, Mozambique and more — one of the world's most spoken languages from one of its smaller countries.",
              "The culture on the ground: bacalhau (salt cod, cooked a hundred ways), grilled sardines, pastel de nata; azulejos — the painted tiles that face its buildings; fado, the sung poetry of fate, inscribed by UNESCO; and cork — Portugal produces about half the world's supply.",
            ],
          },
        ],
      },
      {
        heading: "What they held sacred",
        blocks: [
          {
            heading: "Catholic Portugal, and the layers under it",
            grade: "documented",
            body: [
              "Portugal is historically and culturally Roman Catholic. The land was Christian under the late Romans and the Visigoths; its south (the Gharb al-Andalus) lived under Muslim rule from 711 until the Christian reconquest completed in 1249; the kingdom that emerged defined itself by the faith — its kings styled themselves by God's grace, its orders of knights (the Order of Christ, heir of the Templars) funded the voyages, and a cross stood on the sails. In 1917 the apparitions at Fátima made a small Portuguese town one of the great pilgrimage sites of the Catholic world; it remains so.",
              "Under the Catholic surface lie the older strata every European country carries: Celtic and Roman gods before the Church, and a living folk practice — village festas for patron saints, vows and processions, and benzeduras, traditional prayers of healing and protection passed hand to hand. Portugal is also, for this dossier, the carrier: its ships brought Catholicism to Kongo and Benin in the 1400s — and opened the Atlantic slave trade that scattered the other peoples named here. Both facts stand in the same record.",
            ],
          },
        ],
      },
      {
        heading: "The relation to Egypt",
        blocks: [
          {
            heading: "The spice road and the Red Sea war",
            grade: "documented",
            body: [
              "Portugal's documented meeting with Egypt was a contest. For centuries Europe's spices came through Egypt — Alexandria and Cairo were the western end of the Indian Ocean trade, and the Mamluk sultans taxed every bale. When Vasco da Gama reached India in 1498, Portugal set out to break that road by sea. Within a decade Portuguese fleets were fighting Egypt's: at Chaul in 1508 and Diu in 1509 they met and defeated the Mamluk fleet and its allies, and Portuguese squadrons pushed into the Red Sea itself, seeking Ethiopia — the Christian kingdom beyond Egypt — as an ally. An embassy reached Ethiopia by that road in the 1520s.",
              "Underneath the contest lies the older layer: Portugal itself was born fighting the Islamic world in Iberia, and Iberia's people carry — in small, real measure — the North African centuries in their blood. The Mediterranean had been one sea of trade since the Phoenicians; Egypt and Iberia stood on its two shores the whole time. Contact is documented; a family line is not claimed.",
            ],
          },
        ],
      },
      {
        heading: "The journey",
        blocks: [
          {
            heading: "Why the Portuguese went to sea",
            grade: "documented",
            body: [
              "A small kingdom on Europe's western edge, poor in land: younger sons inherited little, the crown offered service, and the sea offered everything else. From the 1400s the Portuguese settled Madeira and the Azores, then built Brazil — the great destination — and strung trading posts down Africa and across to India. Emigration never really stopped; the Portuguese became one of the Atlantic's traveling peoples — sailors, soldiers, merchants, priests and settlers.",
            ],
          },
          {
            heading: "The road to Louisiana — stated honestly",
            grade: "broad",
            body: [
              "Portuguese names appear in the records of the colonial Gulf and Caribbean ports — New Orleans among them — as merchants, seamen and craftsmen inside the Spanish and French worlds. But the record for a Portuguese road into Louisiana is thin beside the Spanish one told under Spain: no recruited Portuguese settlement, no named colony. The likeliest road, in broad strokes, is the ordinary one of the Atlantic world — Iberian men moving through its ports and armies, mixing in the Caribbean, Louisiana and the Gulf towns across the Spanish and French centuries, until the thread enters a family the way most threads did: one marriage at a time, its paperwork lost. What is documented is the system; the specific crossing of this 3.6% is not, and this page does not invent it.",
            ],
          },
        ],
      },
    ],
  },
  {
    id: "egypt",
    title: "Egypt",
    share: 1.4,
    line: "The thread he believed in before the DNA ever said it — the Nile, the oldest medicine on record, and Heka himself.",
    parts: [
      {
        heading: "The place, exactly",
        blocks: [
          {
            heading: "Where it is",
            grade: "documented",
            body: [
              "Northeast Africa: a desert country made by one river. The Nile runs north through it for a thousand miles — the narrow green valley of Upper Egypt, then the fan of the Delta — to the Mediterranean at Alexandria and Rosetta. Sinai, across the Suez, ties it to Asia; the Eastern Desert runs to the Red Sea, the Western Desert into the Sahara. Cairo, founded in AD 969, is the Arab world's largest historic city; the country around it is among the oldest continuously farmed land on Earth.",
            ],
          },
        ],
      },
      {
        heading: "What predominates there",
        blocks: [
          {
            heading: "Three thousand years of one civilization",
            grade: "documented",
            body: [
              "Unified about 3100 BC, pharaonic Egypt ran through the Old, Middle and New Kingdoms — pyramid age, literature age, empire age — then Persian, Greek (Ptolemaic) and Roman rule, then Christian Egypt, then Islamic Egypt from AD 641. The language walked the same road: ancient Egyptian, written in hieroglyphs, hieratic and demotic; then Coptic, its last form, which survives today in the liturgy of the Coptic Church; then Arabic, the language of Egypt now.",
              "The 25th Dynasty deserves its line in this dossier: from about 744 to 656 BC Egypt was ruled by kings from Kush — Nubia, today's Sudan — Black pharaohs (Piye, Shabaqo, Taharqa) who presented themselves as restorers of Egypt's oldest traditions and built pyramids in both lands. Egypt's story was never sealed off from Africa; at its height of piety it was ruled from the south.",
              "The crafts and sciences are carried in full in the Egyptian seat of this office, below: the calendar and the 24-hour day the world still uses, the oldest surgical and medical texts on paper, geometry born from re-measuring the flooded fields.",
            ],
          },
        ],
      },
      {
        heading: "What they held sacred",
        blocks: [
          {
            heading: "Ma'at, the gods — and Heka, magic as a god",
            grade: "documented",
            body: [
              "At the top stood Ma'at: truth, balance, order, justice — a concept and a goddess, the feather against which every heart was weighed after death, and the standard the king himself was judged by. Around her, the great company: Ra the sun, Osiris of the dead and rebirth, Isis, Horus the king's own form, Anubis of the necropolis, Thoth of writing and reckoning, Ptah of the craftsmen.",
              "And Heka: magic itself, personified as a god — in the Coffin Texts (Spell 261) Heka speaks in the first person as a power older than duality, made before the world was divided. This is the direct answer to the question asked for this dossier: yes — Egypt studied magic as a formal, temple-sanctioned discipline. Priests and physicians used heka in medicine (the Ebers Papyrus mixes prescriptions and spells without embarrassment), in protection (amulets, spoken formulas), and in state ritual. The House of Life — the temple scriptorium — was where the texts were kept, copied and taught. The full record stands in the Egyptian seat below.",
            ],
          },
          {
            heading: "Christianity and Islam — when each arrived",
            grade: "documented",
            body: [
              "Christianity reached Egypt in the first century — tradition gives the evangelist Mark to Alexandria — and Egypt gave the Church some of its foundations: the Coptic Church, the first Christian universities of catechesis at Alexandria, and monasticism itself, born in the Egyptian desert with Anthony and Pachomius in the 3rd and 4th centuries. Copts remain a substantial minority of Egyptians today — estimates vary, roughly one in ten.",
              "Islam arrived with the Arab conquest of AD 639–641. Over the following centuries Egypt became majority Muslim; Cairo rose as a capital of the Islamic world and al-Azhar (founded 970) became one of Sunni Islam's great seats of learning. Across all three Egypts — pharaonic, Christian, Muslim — folk practice kept its continuities: amulets against the evil eye, vows at shrines and saints' tombs, healing words spoken over the sick.",
            ],
          },
        ],
      },
      {
        heading: "The relation to Egypt",
        blocks: [
          {
            heading: "This piece is the source — and its honest weight",
            grade: "broad",
            body: [
              "This component needs no bridge built to Egypt: it is Egypt. What honesty requires here is its weight. A result of 1.4% means that, at the resolution of the test, a small share of his ancestry matches the modern Egyptian reference population. It does not name an ancestor, a village, or a dynasty; it cannot say whether the thread is three centuries old or thirty, and any claim of a proven pharaonic line would be invention. This page makes no such claim.",
              "What can be said: Egypt's own population is itself a crossroads — Nile valley farmers, Mediterranean peoples, sub-Saharan Africans, Arabs, Greeks, Turks and others layered over five thousand years — so 'Egyptian' in a DNA result already names a meeting place, not a single pure line. And the roads out of Egypt are documented in the other sections of this dossier: west across the Sahara with gold and pilgrimage, north around the Mediterranean into Iberia in the Islamic centuries, south up the Nile. This small piece most likely entered the wider family story along one of those old roads, long before Louisiana — broad strokes, labeled as such.",
            ],
          },
        ],
      },
      {
        heading: "The journey",
        blocks: [
          {
            heading: "No ship, no manifest — the old roads only",
            grade: "broad",
            body: [
              "There is no documented Egypt-to-Louisiana migration in the centuries that built his family — no ship, no settler list, no named Egyptian ancestor in the Gulf record. The journey of this thread, so far as the record can show it, ran in the older world: out of Egypt along the caravan and pilgrimage roads into West Africa, or around the Mediterranean into Iberia under Islam, and only then — inside other peoples' crossings — across the Atlantic. It is the one component whose road cannot be traced step by step, and the dossier leaves it there rather than draw a line the evidence does not hold.",
            ],
          },
        ],
      },
    ],
  },
  {
    id: "iberia",
    title: "Spain · Catalonia · Basque",
    share: 1.2,
    line: "Three peoples in one small share — Castilian Spain, Catalonia, and the Basque country with its ancient language.",
    parts: [
      {
        heading: "The place, exactly",
        blocks: [
          {
            heading: "Where it is",
            grade: "documented",
            body: [
              "The rest of the Iberian Peninsula. Castilian Spain holds the high central plateau — the Meseta — with Madrid at its center. Catalonia takes the northeast coast, Barcelona its capital, reaching into the eastern Pyrenees. The Basque Country straddles the western Pyrenees where they meet the Bay of Biscay — Bilbao and San Sebastián (Donostia) its cities, with Navarre and a French Basque corner beside it.",
            ],
          },
        ],
      },
      {
        heading: "What predominates there",
        blocks: [
          {
            heading: "Three peoples, three tongues",
            grade: "documented",
            body: [
              "Castile gave Spain its language and its empire: the kingdoms of Castile and Aragon united in the 1400s, Granada — the last Muslim state in Iberia — fell in 1492, and the Spanish empire then ruled an American world. That empire matters to this dossier directly: Spain governed Louisiana from 1763 to 1800, leaving Spanish law, Spanish names and Spanish blood inside the Creole population named in his Louisiana sub-group.",
              "Catalonia kept its own language (Catalan), its own law and its own memory of Mediterranean power under the Crown of Aragon; its signatures are the castells — human towers — and the feast of Sant Jordi. The Basques speak Euskara, a language isolate: related to no other living language, and widely described as the oldest living language in Europe, older there than the Indo-European tongues that surround it. Basque sailors were among the Atlantic's first whalers and cod fishermen; Basque iron and shipbuilding were famous for centuries.",
              "The food: paella from Valencia, jamón and olive oil across Spain, Catalan pa amb tomàquet, and in the Basque country the pintxos and the cider houses — a cuisine now rated among the world's finest.",
            ],
          },
        ],
      },
      {
        heading: "What they held sacred",
        blocks: [
          {
            heading: "Al-Andalus, the Church, and the old Basque gods",
            grade: "documented",
            body: [
              "Spain's religious history is layered deep. From 711 to 1492 much of Iberia was al-Andalus — Muslim Spain — whose Córdoba was one of the largest and most learned cities in the world, with Christians and Jews living under Muslim rule; the Christian reconquest ended it in 1492, the year of the expulsion of Spain's Jews, and the Inquisition (from 1478) policed the Catholic state that followed. Catholicism in Spain was not decoration: it was law, identity and empire, and its folk forms — Semana Santa processions, village patronal feasts — remain powerful.",
              "Catalonia shares that Catholic ground, with its own center at Montserrat, the mountain monastery of the Black Madonna, La Moreneta. Ignatius of Loyola, founder of the Jesuits, was a Basque — as was Francis Xavier.",
              "The Basque country keeps the oldest pre-Christian record in this dossier. Before the Church, the Basques held Mari — a great goddess of mountain, weather and justice, who punished lying, theft and pride — her consort Sugaar, the jentilak (giants of the old age), the lamiak of the rivers, and the sorginak, the witches. Basque witch belief ran so deep that the great witch trials at Zugarramurdi (1609–1614) became the largest in the Spanish Inquisition's history — and ended, unusually, with an inquisitor, Salazar, concluding the accusations were baseless. The old religion survives as folklore, festival and a documented memory of a goddess who judged conduct — a northern cousin, in spirit, to the measure this office studies.",
            ],
          },
        ],
      },
      {
        heading: "The relation to Egypt",
        blocks: [
          {
            heading: "Catalonia traded with the sultans",
            grade: "documented",
            body: [
              "Catalonia's tie to Egypt is documented in treaties and customs houses. In the 13th to 15th centuries Barcelona's merchants were among the great traders of the Mediterranean, and Alexandria was one of their chief ports: the Crown of Aragon kept consuls in Alexandria, signed commercial treaties with the Mamluk sultans of Egypt, and ran the spice trade through Egyptian harbors — sometimes in defiance of papal embargoes on trade with the sultan. Catalan ships in Alexandria are not a legend; they are in the customs record.",
            ],
          },
          {
            heading: "The Basque country — and the deep Iberian layer",
            grade: "broad",
            body: [
              "For the Basque country the record holds no specific tie to Egypt, and this page says so. What Iberia as a whole holds is the deep layer: from 711 to 1492 the peninsula's greater part was al-Andalus, bound into the Islamic world whose other anchor was Egypt — scholars, goods, crops and people moved between Córdoba, Seville and Cairo for centuries. The philosopher Maimonides, born in Córdoba, ended his life in Fustat, by Cairo, as physician in Saladin's court. North African blood entered Iberia in those centuries in real, if unmeasurable, measure. That is the honest size of it.",
            ],
          },
        ],
      },
      {
        heading: "The journey",
        blocks: [
          {
            heading: "Spain ruled his ground",
            grade: "documented",
            body: [
              "Of all the European pieces, this one's American road is the most fully documented — because Spain ruled the very ground. Louisiana was Spanish from 1763 to 1800; Mobile, his own city, was Spanish from 1780 to 1813. Spanish soldiers, officials, merchants and priests staffed New Orleans and Mobile for a generation, and the Crown recruited settlers by name and ship.",
              "The Isleños: between 1778 and 1783 some two thousand Canary Islanders were carried to Louisiana and settled at Galveztown, Valenzuela, Barataria and San Bernardo — communities whose Spanish speech survived into living memory. In 1779 settlers from Málaga founded New Iberia in the Attakapas country. Basques, meanwhile, were everywhere in Spain's imperial service out of proportion to their numbers — sailors, merchants, shipwrights, officials — a documented pattern of the empire; Catalans served it in smaller numbers. In Louisiana and Mobile these Iberian lines mixed into the Creole population across the Spanish decades — the ordinary, documented way a Spanish thread enters a Gulf family.",
            ],
          },
        ],
      },
    ],
  },
] as const;

/**
 * THE EGYPTIAN SEAT — the substance of his Egyptian Studies
 * Library, carried into the office: the history in eight studies
 * and the source shelf. Kept in the library's own grading voice:
 * documented fact first, consensus named, debate admitted.
 */
export type EgyptStudy = {
  title: string;
  blocks: readonly DossierBlock[];
};

export const EGYPTIAN_STUDIES: readonly EgyptStudy[] = [
  {
    title: "The Timeline — three thousand years",
    blocks: [
      {
        heading: "The frame",
        grade: "consensus",
        body: [
          "Dates follow the conventional chronology scholars use worldwide, cross-checked against radiocarbon; early dates can shift by decades, the outline has been stable for a century. About 3100 BC: Upper and Lower Egypt unify under one king — Narmer is the name tradition gives — and writing, kingship and the state appear together. 2686–2613 BC: Djoser and his vizier Imhotep raise the Step Pyramid at Saqqara, the first great stone building. 2613–2494 BC: the Pyramid Age — Sneferu's experiments, then Khufu's Great Pyramid. 2494–2181 BC: the Pyramid Texts, the oldest religious writings that survive anywhere, are carved in the pyramid of Unas — Ma'at already the stated law of nature and society.",
          "About 2055–1650 BC: the Middle Kingdom — reunification, and the great mathematical and medical traditions written down (Moscow Papyrus c. 1850 BC, Kahun Papyrus c. 1800 BC). 1550–1070 BC: the New Kingdom empire — Hatshepsut, Thutmose III, Akhenaten, Tutankhamun, Ramesses II; Karnak's Hypostyle Hall; the Ebers and Edwin Smith papyri copied from far older originals. 664–332 BC: the Late Period, last native dynasties, two Persian occupations. 332 BC – AD 394: Greek-speaking Ptolemies rule from Alexandria while the temples keep building and writing in the old way; the Rosetta decree is issued in 196 BC; the last hieroglyphic inscription is carved at Philae in AD 394 — and the ability to read the script is then lost for over 1,400 years, until 1822.",
        ],
      },
    ],
  },
  {
    title: "1 · Ma'at & Law",
    blocks: [
      {
        heading: "What Ma'at is",
        grade: "documented",
        body: [
          "Ma'at (mꜣꜥt) is the concept of truth, balance, order, harmony, law, morality and justice — one word holding all of them, because Egypt treated them as one thing. It was also personified as a goddess wearing a single ostrich feather. Its opposite was Isfet: chaos, lies and violence. The earliest surviving records of Ma'at as the norm for nature and society are in the Pyramid Texts of Unas, c. 2375–2345 BC; the value itself is traced back to the Predynastic period.",
        ],
      },
      {
        heading: "Law above the king",
        grade: "consensus",
        body: [
          "Egyptian law was built on Ma'at. What made a judgment binding was how closely it aligned with Ma'at — not the rank of the judge. The king was Ma'at's chief servant and supreme judge, but the standard judged him too: an unjust king was failing at his one essential job. Courts worked from precedent and from a common-sense standard of right and wrong that applied, in principle, to every class. The Tale of the Eloquent Peasant is literature built entirely on one poor man's demand that officials give him exactly that justice.",
        ],
      },
      {
        heading: "The Weighing of the Heart",
        grade: "documented",
        body: [
          "After death, Egyptians believed, your heart was weighed on a scale against Ma'at's feather. A heart balanced with truth passed to the afterlife; a heart heavy with wrongdoing did not. The Papyrus of Ani preserves the famous 42 declarations of innocence — 'I have not stolen, I have not lied, I have not killed' — an ethics code stated as a life you could swear to. It made every living person accountable to a standard no ruler could rewrite — which is why Ma'at held for 3,000 years: it bound the universe, the state and the individual into one order.",
        ],
      },
    ],
  },
  {
    title: "2 · Geometry & Mathematics",
    blocks: [
      {
        heading: "The Rhind Papyrus",
        grade: "documented",
        body: [
          "Egyptian math was the toolkit of the surveyor, the tax assessor, the granary keeper and the pyramid builder. The Rhind Mathematical Papyrus (c. 1550 BC) — a scroll over 5 metres long with 80+ problems, copied by the scribe Ahmose from an original roughly 300 years older — carries the title 'the method of calculating, for understanding and knowing everything that exists, obscurities and all secrets.' Most of it is held by the British Museum; the missing fragments are in Brooklyn.",
          "Problem 56 teaches the seked — how much a pyramid's face runs inward, in palms, for every cubit it rises: ratio geometry, the working ancestor of trigonometry. The Great Pyramid was built at a seked of 5½ palms, giving its slope of 51°50′. Problem 48 gives the circle rule — take the diameter, remove one-ninth, square the result — equal to using π ≈ 3.1605, accurate to better than 1%, some 1,500 years before Greek approximations were published. The Moscow Papyrus holds the volume of a cut pyramid (a frustum), exactly right.",
        ],
      },
    ],
  },
  {
    title: "3 · Engineering",
    blocks: [
      {
        heading: "The Great Pyramid, by the numbers",
        grade: "documented",
        body: [
          "Built for Khufu, c. 2600 BC, over roughly 26 years: original height 146.6 m (280 cubits), base 230.3 m (440 cubits) per side, about 2.3 million blocks totaling some 6 million tonnes — the tallest human-made structure on Earth for more than 3,700 years. Its sides align to the cardinal points with an accuracy modern surveyors still remark on, achieved by stellar observation. The architect is presumed to be Khufu's vizier, Hemiunu.",
          "No mystery is needed: the Diary of Merer — found at Wadi al-Jarf in 2013, the oldest papyri known — is the day-by-day log of an inspector whose crew of about 40 boatmen hauled white limestone from Tura to Giza by boat, some 200 blocks a month from his one crew. Core stone was quarried on the plateau; granite for the King's Chamber came 800 km down the Nile from Aswan in blocks up to 80 tonnes; copper for tools came from Sinai. Materials moved like a modern supply chain, and the paperwork survives.",
        ],
      },
    ],
  },
  {
    title: "4 · Time & Stars",
    blocks: [
      {
        heading: "The calendar and the day you live in",
        grade: "documented",
        body: [
          "Egypt's civil year: 12 months of 30 days plus 5 extra days — 365, with no lunar adjustment — in three seasons named for the Nile's cycle: Akhet (Inundation), Peret (Emergence), Shemu (Harvest), each month split into three 10-day weeks. Greek astronomers adopted it for computation because it was so regular; through Rome's Julian reform (advised by the Alexandrian Sosigenes), its structure descends directly into the Gregorian calendar on your wall.",
          "The heliacal rising of Sirius (Sopdet) — its first dawn reappearance — fell around July 19 and heralded the flood; New Year, Wepet Renpet, was pegged to it. With no leap day, the calendar drifts a quarter-day a year, cycling in about 1,460 years (the Sothic cycle) — recorded Sothic dates now anchor the dating of the dynasties themselves. Egyptians also divided day and night into 12 hours each: night hours tracked by decans, 36 star groups painted as star clocks on coffin lids and tomb ceilings, and by water clocks (the oldest known, alabaster, from Karnak, c. 1400 BC). Our 24-hour day is this system, inherited whole.",
        ],
      },
    ],
  },
  {
    title: "5 · Medicine",
    blocks: [
      {
        heading: "The oldest medical science on paper",
        grade: "documented",
        body: [
          "The Edwin Smith Papyrus (c. 1600 BC, copying older material) is the world's oldest surgical text: 48 trauma cases arranged head to toe, each with examination, diagnosis, treatment and one of three verdicts — an ailment I will treat; an ailment I will contend with; an ailment not to be treated. Triage, in writing, 3,600 years ago. It holds the earliest written descriptions of the brain's surface and of paralysis after head and spinal injury, and it knows the heart and that the vessels connect to it.",
          "The Ebers Papyrus (c. 1550 BC), at 110 pages the longest, holds 877 prescriptions and a treatise on the heart and its vessels; honey on wounds — antibacterial, as we now know — runs throughout Egyptian medicine. The Kahun Papyrus (c. 1800 BC), on women's health, is the oldest medical text of any kind. The system was professional: trained physicians (swnw), specialists — Hesy-Re, c. 2650 BC, already held the title chief of dentists and physicians — and a written case method, with remedies tested by use over centuries. Spells stood inside the same medicine, not outside it: heka was part of the treatment.",
        ],
      },
    ],
  },
  {
    title: "6 · Writing & Learning",
    blocks: [
      {
        heading: "Three scripts, one language",
        grade: "documented",
        body: [
          "Hieroglyphic — the formal, monumental script, c. 3300 BC to AD 394. Hieratic — the cursive hand for everyday papyrus; the math and medical texts are written in it. Demotic — the later, faster cursive. The script mixes sound signs and meaning signs — not pure picture-writing. Royal names were ringed in a cartouche, the oval that first gave decipherers their grip. The translator in this office works the sound-sign alphabet of this system.",
          "The Rosetta Stone carries one decree of Ptolemy V (196 BC) in hieroglyphic, demotic and Greek. Found in 1799, it let scholars match known Greek against lost Egyptian: Thomas Young identified phonetic signs in cartouches; Jean-François Champollion, working through Coptic — the surviving late form of the language — proved in 1822 that hieroglyphs recorded sound as well as ideas, and reopened 3,000 years of records.",
        ],
      },
      {
        heading: "The House of Life",
        grade: "consensus",
        body: [
          "Learning lived in the House of Life (Per-Ankh) — temple institutions where texts were copied, composed and taught — and in scribal schools where boys learned by copying classics. Literacy was a minority skill and a career: the scribe class ran the tax system, the courts, the army's logistics and the king's correspondence. Egypt left a full literature — the Tale of Sinuhe, the Eloquent Peasant, the Instructions of Ptahhotep (c. 2400 BC, among the oldest books in the world), love poetry, and the Book of the Dead.",
        ],
      },
    ],
  },
  {
    title: "7 · Nile & Land",
    blocks: [
      {
        heading: "Geometry born from the river",
        grade: "documented",
        body: [
          "Herodotus said geometry was invented in Egypt, and gave the reason: the river. The annual inundation covered the fields and washed away boundary markers; each year the surveyors — the 'rope-stretchers', with knotted cords — re-measured the plots so rents and grain taxes matched the land each farmer actually held. Nilometers, graduated scales cut into stone at Elephantine and elsewhere, measured the flood in cubits: too low meant famine, too high destruction, and the expected harvest — and its tax — was set from the gauge. Egypt ran an agricultural state on measured water.",
          "Farmers trapped floodwater in diked basins, let it soak and drop its silt, then drained and sowed — renewing the soil annually without exhausting it, growing the emmer wheat, barley and flax behind the bread-and-beer economy that fed pyramid crews and cities alike.",
        ],
      },
    ],
  },
  {
    title: "8 · What the World Took",
    blocks: [
      {
        heading: "Traced, not claimed",
        grade: "documented",
        body: [
          "What can be traced document by document: time itself. Egypt's 365-day calendar and 24-hour day passed to Greek astronomers; Rome's Julian calendar (45 BC) was built on the Egyptian solar year with a leap-day correction; the Julian became the Gregorian of 1582. People today are not, for the most part, consciously following Egypt — they are living inside systems Egypt built first, which later civilizations learned, adopted and renamed. Where the chain of transmission is documented, this library shows it; where honest tracing stops, it says so.",
        ],
      },
    ],
  },
] as const;

/** The source shelf — every fact above traces to one of these. */
export const EGYPTIAN_SOURCE_SHELF: readonly {
  text: string;
  date: string;
  proves: string;
  heldAt: string;
}[] = [
  { text: "Diary of Merer (Wadi al-Jarf Papyri)", date: "c. 2570 BC", proves: "Eyewitness logistics of Great Pyramid construction; oldest papyri known", heldAt: "Egyptian Museum, Cairo" },
  { text: "Moscow Mathematical Papyrus", date: "c. 1850 BC", proves: "Frustum volume formula; 25 geometry & arithmetic problems", heldAt: "Pushkin Museum, Moscow" },
  { text: "Kahun Papyrus", date: "c. 1800 BC", proves: "Oldest medical text; gynecology, fertility, pregnancy", heldAt: "Petrie Museum, London" },
  { text: "Edwin Smith Papyrus", date: "c. 1600 BC (copies older material)", proves: "48 surgical cases; brain, triage, prognosis method", heldAt: "New York Academy of Medicine" },
  { text: "Rhind Mathematical Papyrus", date: "c. 1550 BC (copies c. 1850 BC)", proves: "80+ problems: seked, circle area, fractions, equations", heldAt: "British Museum; fragments, Brooklyn Museum" },
  { text: "Ebers Papyrus", date: "c. 1550 BC", proves: "877 prescriptions; heart & vessels treatise", heldAt: "University of Leipzig" },
  { text: "Pyramid Texts (Unas)", date: "c. 2375 BC", proves: "Oldest religious corpus; Ma'at as cosmic law", heldAt: "In situ, Saqqara" },
  { text: "Papyrus of Ani (Book of the Dead)", date: "c. 1250 BC", proves: "Weighing of the Heart; 42 declarations", heldAt: "British Museum" },
  { text: "Instructions of Ptahhotep", date: "composed c. 2400 BC", proves: "Ethics & conduct — among the world's oldest books", heldAt: "Bibliothèque nationale, Paris (Prisse Papyrus)" },
  { text: "Rosetta Stone", date: "196 BC", proves: "Trilingual decree; key to decipherment, 1822", heldAt: "British Museum" },
] as const;
