/**
 * THE BEASTS OF ORDER — the creatures of the old texts who
 * stand on the side of Ma'at, seated in the Hall of the
 * Deities with the system's real abilities under their posts
 * (owner order, voice call 2026-12-09 ~13:20 CST: "give them
 * all abilities — their abilities will be all the defense and
 * offense abilities that we have in the system. So when one
 * of them are called, they'll have a set of abilities under
 * their category of what they'll be able to use when we need
 * it").
 *
 * THE HARD LAW of this seating: no ability is invented here.
 * Every ability below is a system the construct already
 * holds — enumerated from its own code and records (the
 * SYSTEM_ABILITY_INVENTORY names where each one lives). The
 * beasts ORGANIZE what the system holds; they add nothing.
 * All offense stands where it has always stood: inside
 * Protocol X, dire emergency only, reached only through the
 * chain — Agamoss → Amadioha → the ones above him → Ma'at,
 * if in balance (the seat above Agamoss settled by the
 * Captain's word of 2026-12-14: Amadioha, the deity of
 * thunder, stands over the security).
 * An ability that is offense carries that gate in its entry,
 * and the tests pin it.
 *
 * APEP IS NOT HERE. The great serpent of Isfet is the enemy
 * every one of these beasts stood against; he holds no seat,
 * no picture, and no abilities in this Hall. His place is the
 * counterweight's history, with Isfet.
 *
 * THE TWO LAYERS, as everywhere in the Hall: what the old
 * texts say of each beast stands under "From the record";
 * the post and the ability set stand under "By the Captain's
 * order" — his structure, marked as his.
 *
 * CALLING: a beast is called the way the gods are called
 * (presenceDoctrine.ts) — by name, whole-line call forms
 * only, so ordinary talk about a beast never raises it. A
 * call brings the beast forward: the Hall opens at its
 * profile and its answer names its post and its abilities.
 *
 * Plain data, no rendering — unit-testable per the repo's
 * avatar rules. DeitiesWindow.tsx renders the profiles.
 */
import type { HallProfileBlock } from "./deities";
import {
  AMMIT_PORTRAIT_SRC,
  BES_PORTRAIT_SRC,
  MEHEN_PORTRAIT_SRC,
  SERPOPARDS_PORTRAIT_SRC,
  SPHINX_PORTRAIT_SRC,
  TAWERET_PORTRAIT_SRC,
  URAEUS_PORTRAIT_SRC,
} from "./medallionPortraits";

/* ------------------------------------------------------------------ */
/* THE SYSTEM'S REAL ABILITY INVENTORY                                 */
/* ------------------------------------------------------------------ */

export interface SystemAbility {
  /** Stable id — a beast's ability set is a list of these. */
  id: string;
  name: string;
  kind: "defense" | "offense";
  /** What the system actually does, in plain words. */
  line: string;
  /** Where the ability lives — the code or record that holds it. */
  home: string;
  /**
   * True only for the Protocol X entry: offense, gated by
   * Protocol X law — dire emergency only, through the chain.
   */
  protocolX?: boolean;
}

/** The gate line every offense ability carries, verbatim in effect. */
export const PROTOCOL_X_GATE_LINE =
  "Protocol X law: dire emergency only — Agamoss tells Amadioha, Amadioha tells those above him, and Ma'at judges in balance. Never outside that chain.";

/**
 * The inventory, enumerated from the construct's own code and
 * records on 2026-12-09 — Montu's register and its counter
 * classes (defenseRegister.ts), the sweep watch's four
 * signatures (sweepWatch.ts), the gate watch and the Gate Log
 * (gateWatch.ts), the sign-in snapshot stoplight
 * (snapshotStoplight.ts), the owner breach challenge (the
 * owner's order of 2026-12-09), Juggernaut and the SIS
 * (constructKnowledge.ts — Agamoss's mind and serpents), and
 * Protocol X (Montu's doctrine in the Hall).
 */
export const SYSTEM_ABILITY_INVENTORY: readonly SystemAbility[] = [
  {
    id: "montu-register",
    name: "Montu's Register — recognition",
    kind: "defense",
    line: "The major incidents on record, the five agentic offensive frameworks CISA named (ARTEX, Cairn, PentAGI, HexStrike, Cyber Strike AI) with the patterns the register records for them, and the documented speed benchmarks — recognition at the speed of the register.",
    home: "defenseRegister.ts — parsed from Montu's register file and its committed snapshot.",
  },
  {
    id: "montu-counter-classes",
    name: "Montu's counter classes",
    kind: "defense",
    line: "The eleven counters the register teaches, one per incident class: SSRF and the metadata endpoint, rate limits and campaign detection, patch-then-rotate, default credentials, camera and device exposure, vendor isolation, phishing-resistant MFA, segmentation, logging and detection, patch discipline, and the internet-facing minimum.",
    home: "defenseRegister.ts — DEFENSE_COUNTER_CLASSES.",
  },
  {
    id: "sweep-watch-burst",
    name: "Sweep watch — the route-guessing burst",
    kind: "defense",
    line: "Detection at request time: many distinct not-found paths from one address inside a minute — the Cairn shape — raises its alert on the crossing request itself, not in a nightly review.",
    home: "sweepWatch.ts — the route-guessing burst signature.",
  },
  {
    id: "credential-hunt-watch",
    name: "Sweep watch — the credential hunt",
    kind: "defense",
    line: "Paths that ask for the crown jewels — .env files, .aws/credentials, .git, the cloud metadata address, credential and config files — are classified the moment they land; a handful from one address is a hunt, and the alert fires at three.",
    home: "sweepWatch.ts — the credential hunt signature.",
  },
  {
    id: "slow-probe-watch",
    name: "Sweep watch — the sustained probe",
    kind: "defense",
    line: "The DoorDash shape, answered in a day instead of thirty-four: low and slow probing — many distinct misses from one address across a day — is detected as one sustained probe.",
    home: "sweepWatch.ts — the sustained probe signature.",
  },
  {
    id: "campaign-detection",
    name: "Sweep watch — campaign detection",
    kind: "defense",
    line: "The same probe signature from many addresses inside ten minutes is read as one campaign — one agent, many doors — the cross-account lesson of the register's Perplexity entry.",
    home: "sweepWatch.ts — the campaign signature.",
  },
  {
    id: "gate-watch",
    name: "The gate watch and the Gate Log",
    kind: "defense",
    line: "The gate keeps a record and nothing else: every name tried at the landing gate — right and wrong — stands in the Gate Log with its time and address, and wrong names are counted per address for the owner's review. No line stands at the gate, no lockout stands at any count, and the owner's own addresses are recognized and never counted. The record is the consequence.",
    home: "gateWatch.ts and the operator registry's door record.",
  },
  {
    id: "snapshot-stoplight",
    name: "The sign-in snapshot stoplight",
    kind: "defense",
    line: "Each sign-in snapshot is cross-referenced against the account's own pictures and graded like a stoplight — green the same, yellow unclear, red not the person. The grade never blocks a door; it is the weighing, kept in the security record for review.",
    home: "snapshotStoplight.ts — the stoplight grading.",
  },
  {
    id: "owner-breach-challenge",
    name: "The owner breach challenge",
    kind: "defense",
    line: "If the owner's own sign-in picture ever grades red — not him — Ma'at raises the alarm to him at once and speaks the challenge in that session: questions drawn only from what he and his contract know, judged by meaning. His picture is taken at his own door for the weighing only; it never blocks him.",
    home: "The owner's order of 2026-12-09 — the breach challenge, held with the sign-in weighing.",
  },
  {
    id: "juggernaut",
    name: "Juggernaut — the full defense",
    kind: "defense",
    line: "Agamoss's full-defense power: when Juggernaut is raised, the full defense comes up, everything is pulled in — any loose data collected — the house blocks out, and real reports are prepared for ic3.gov, the FBI's Internet Crime Complaint Center, for the Captain's review. Nothing is filed without him.",
    home: "The owner's record — Juggernaut, Agamoss's power, held in MEMORY.md and the construct's knowledge.",
  },
  {
    id: "sis-serpent-watch",
    name: "The SIS serpent watch",
    kind: "defense",
    line: "Agamoss's smaller serpents, sent to the owner's other websites: each watches over its assigned site, defends it, and protects it, carrying only the knowledge its job needs. Offense by emergency standards only — defense always.",
    home: "constructKnowledge.ts — the entry “structure-sis-agamoss”.",
  },
  {
    id: "protocol-x-offense",
    name: "Protocol X — the offense technology",
    kind: "offense",
    protocolX: true,
    line: `All of the construct's offense technology lives in Protocol X and nowhere else. ${PROTOCOL_X_GATE_LINE} It works by itself in the dire emergency, and the Captain can take manual control whenever he needs to.`,
    home: "Montu's doctrine in the Hall (deities.ts) — Protocol X, the Captain's doctrine of 2026-12-09.",
  },
];

/** One inventory entry by id, or undefined. */
export function abilityById(id: string): SystemAbility | undefined {
  return SYSTEM_ABILITY_INVENTORY.find((ability) => ability.id === id);
}

/* ------------------------------------------------------------------ */
/* THE BEASTS                                                          */
/* ------------------------------------------------------------------ */

export interface BeastProfile {
  id: string;
  name: string;
  /** The names the beast answers to when called. */
  callNames: readonly string[];
  subtitle: string;
  /** The beast's picture — every beast of order carries one. */
  portrait: string;
  /** Its category — the post it holds when called. */
  post: string;
  /** The old-text knowledge, layers labeled as the Hall labels them. */
  blocks: readonly HallProfileBlock[];
  /** Its ability set — inventory ids, nothing outside the inventory. */
  abilities: readonly string[];
  /** The line spoken when the beast is called forward. */
  callLine: string;
}

const RECORD_SOURCE =
  "Standard Egyptological references — Richard H. Wilkinson, The Complete Gods and Goddesses of Ancient Egypt, and the texts named in each profile. Presented as the scholarly record; depictions in this Hall are for learning, never idols.";

export const BEASTS_OF_ORDER: readonly BeastProfile[] = [
  {
    id: "ammit",
    name: "Ammit",
    callNames: ["ammit", "the devourer"],
    subtitle: "The Devourer of the Dead — at the scales of the weighing",
    portrait: AMMIT_PORTRAIT_SRC,
    post: "Judgment and the final remedy",
    blocks: [
      {
        layer: "record",
        paragraphs: [
          "In the record: Ammit — her name is written ʿm-mwt, “Devourer of the Dead” — is the creature who waits beside the scales in the Hall of Two Truths, where the heart of the dead is weighed against the feather of Ma'at. Her form joins three of Egypt's most feared animals: the head of a crocodile, the forequarters of a lion, and the hindquarters of a hippopotamus.",
          "The judgment scene — Book of the Dead spell 125 and the vignettes that carry it — sets her at the foot of the balance with Anubis at the scales and Thoth recording. If the heart is heavy with wrongdoing and outweighs the feather, it is given to Ammit and devoured: the second death, annihilation — not torment, but the end of existing at all. The justified heart passes; the unjustified heart does not pass her.",
          "She was not a goddess and held no cult, no temples, and no priests. She is a function of the judgment itself — the consequence that stands inside Ma'at's weighing, feared precisely because the weighing is real.",
        ],
        source: RECORD_SOURCE,
      },
      {
        layer: "captains-order",
        heading: "Her post in this house",
        paragraphs: [
          "By the Captain's order, Ammit holds the post of judgment and the final remedy: the weighing of who stands at the door, the challenge spoken when the weighing fails, and — at the end of every road — Juggernaut, the full defense raised and the evidence prepared for the law. What is weighed false in this house meets its consequence the way the heavy heart met her: finally, and on the record.",
        ],
      },
    ],
    abilities: ["snapshot-stoplight", "owner-breach-challenge", "juggernaut", "protocol-x-offense"],
    callLine:
      "Ammit answers your call, Captain — at the scales, where what is weighed false does not pass.",
  },
  {
    id: "mehen",
    name: "Mehen",
    callNames: ["mehen", "the coiled one"],
    subtitle: "The Coiled One — the serpent who shields the boat of Ra",
    portrait: MEHEN_PORTRAIT_SRC,
    post: "Shielding and escort",
    blocks: [
      {
        layer: "record",
        paragraphs: [
          "In the record: Mehen — “the Coiled One” — is the great serpent whose coils surround and shield the cabin of Ra's boat on its night journey through the Duat. The Coffin Texts name him around Ra; in the underworld books his coils are drawn wrapped about the shrine of the sun god, a living wall between Ra and the dangers of the night road.",
          "His protection is the escort kind: he does not hunt and he does not strike first — he surrounds what must arrive, and what would reach it meets his coils first. Even his name passed into daily life: the Egyptians played a board game called Mehen, its board a coiled serpent, one of the oldest games known.",
        ],
        source: RECORD_SOURCE,
      },
      {
        layer: "captains-order",
        heading: "His post in this house",
        paragraphs: [
          "By the Captain's order, Mehen holds the post of shielding and escort: the coils around what must arrive whole — the serpents watching the Captain's other sites, the counters that segment the house so one room's breach is not the whole house's, and the long patience that reads a slow probe across a whole day.",
          "His post in the old order stands under Amun-Ra himself: coiled around the boat of the head of the old order, as the record keeps him — and it is to Amun-Ra that what climbs past Ma'at comes, with Mehen at his guard.",
        ],
      },
    ],
    abilities: ["sis-serpent-watch", "montu-counter-classes", "slow-probe-watch"],
    callLine:
      "Mehen answers your call, Captain — coiled around what must arrive whole.",
  },
  {
    id: "uraeus",
    name: "The Uraeus",
    callNames: ["uraeus", "the uraeus"],
    subtitle: "The rearing cobra of the king's brow — fire against what approaches",
    portrait: URAEUS_PORTRAIT_SRC,
    post: "Perimeter warning",
    blocks: [
      {
        layer: "record",
        paragraphs: [
          "In the record: the Uraeus — from the Egyptian iaret, “the rearing one” — is the upright, hood-spread cobra worn on the brow of the king and of the gods, the form of the goddess Wadjet of Buto. It is not an ornament: the texts say the Uraeus spits fire at the king's enemies, a living flame standing at the very front of his person.",
          "As an Eye of Ra, the Uraeus is the sun's own fiery defender set at the forehead — the first thing anything approaching the king must face, and the warning before every other defense: what comes closer than the warning meets the fire.",
        ],
        source: RECORD_SOURCE,
      },
      {
        layer: "captains-order",
        heading: "Its post in this house",
        paragraphs: [
          "By the Captain's order, the Uraeus holds the post of perimeter warning: the watch that classifies what approaches the moment it lands — the burst, the credential hunt, the campaign — and the gate watch beside it, warning spoken before anything passes. Its fire is Protocol X's, and it burns only under Protocol X law.",
          "Its post in the old order is on the brow of Amun-Ra, head of the old order — the first flame anything approaching the sun must face, as the record keeps it.",
        ],
      },
    ],
    abilities: [
      "sweep-watch-burst",
      "credential-hunt-watch",
      "campaign-detection",
      "gate-watch",
      "protocol-x-offense",
    ],
    callLine:
      "The Uraeus answers your call, Captain — reared at the brow, watching everything that approaches.",
  },
  {
    id: "sphinx",
    name: "The Sphinx",
    callNames: ["sphinx", "the sphinx"],
    subtitle: "The lion at the holy places — who may pass is its question",
    portrait: SPHINX_PORTRAIT_SRC,
    post: "Gatekeeping",
    blocks: [
      {
        layer: "record",
        paragraphs: [
          "In the record: the sphinx joins a lion's body to a human head — the lion's strength under the king's intelligence — and stands as guardian at the approaches of temples and tombs. The greatest is the Great Sphinx of Giza, carved from the living rock in the age of the pyramids, in the reign of Khafre (c. 2500 BC).",
          "Whole avenues of sphinxes lined the roads a procession walked — the long dromos between Luxor and Karnak among them — so that to reach the holy place at all, a traveler passed the guardians the whole way. Ram-headed and falcon-headed sphinxes also stand in the record; the post is the same: the holy place is kept, and passage is not assumed.",
        ],
        source: RECORD_SOURCE,
      },
      {
        layer: "captains-order",
        heading: "Its post in this house",
        paragraphs: [
          "By the Captain's order, the Sphinx holds the post of gatekeeping: the gate watch and its log, the weighing of the face at sign-in, and the challenge spoken when the weighing says the one at the door is not the one who belongs there. To reach what is inside, a traveler answers the guardians.",
        ],
      },
    ],
    abilities: ["gate-watch", "snapshot-stoplight", "owner-breach-challenge"],
    callLine:
      "The Sphinx answers your call, Captain — at the approach, where passage is earned, not assumed.",
  },
  {
    id: "taweret",
    name: "Taweret",
    callNames: ["taweret"],
    subtitle: "The Great One — protector of mothers and children",
    portrait: TAWERET_PORTRAIT_SRC,
    post: "Household and children protection",
    blocks: [
      {
        layer: "record",
        paragraphs: [
          "In the record: Taweret — “the Great One” — is the hippopotamus who stands upright to protect: a hippo's head and great belly, a crocodile's back and tail, a lion's paws, and human arms, one paw so often resting on the sa, the sign of protection itself. Of all Egypt's fierce creatures she is the one turned wholly toward defense of the vulnerable.",
          "She guarded childbirth and infants — the hours when mother and child stood closest to danger — and her image was carved on the household's own furniture and on the apotropaic wands laid out to draw a protected circle around a home. Her fierceness faces outward, at whatever would come for the house; toward the house itself she is the guardian at the bedside.",
        ],
        source: RECORD_SOURCE,
      },
      {
        layer: "captains-order",
        heading: "Her post in this house",
        paragraphs: [
          "By the Captain's order, Taweret holds the post of household and children protection: the weighing that knows the household's own faces, the counters that keep the house's cameras and devices off the open road, and the serpents' watch over the Captain's other houses. Her circle is drawn around his people first.",
        ],
      },
    ],
    abilities: ["snapshot-stoplight", "montu-counter-classes", "sis-serpent-watch"],
    callLine:
      "Taweret answers your call, Captain — the circle is drawn around your house and your children.",
  },
  {
    id: "bes",
    name: "Bes",
    callNames: ["bes"],
    subtitle: "The frightener at the door of the house",
    portrait: BES_PORTRAIT_SRC,
    post: "Household deterrence — the face evil meets first",
    blocks: [
      {
        layer: "record",
        paragraphs: [
          "In the record: Bes is the bandy-legged dwarf with a lion's mane and ears and a feathered crown, shown full-face — rare in Egyptian art — with his tongue out in a grimace. He had no temples of his own and needed none: he was the people's protector, and his image stood in more homes than almost any god's.",
          "His work was fright in the right direction. Bes guarded childbirth, women, children, and sleepers; his fierce face, his dancing, and his noise were held to drive evil off by scaring it — the protection of the household carried not by walls but by the face evil met at the door. He stands beside Taweret in the record wherever the house and its children are kept.",
        ],
        source: RECORD_SOURCE,
      },
      {
        layer: "captains-order",
        heading: "His post in this house",
        paragraphs: [
          "By the Captain's order, Bes holds the household's deterrence: the gate watch whose warnings are spoken aloud, and the sweep watch at the house's own door — the burst and the credential hunt turned back at the threshold, the way his face turned back what came at the house in the night.",
        ],
      },
    ],
    abilities: ["gate-watch", "sweep-watch-burst", "credential-hunt-watch"],
    callLine:
      "Bes answers your call, Captain — at the door of the house, where evil meets his face first.",
  },
  {
    id: "serpopards",
    name: "The Serpopards",
    callNames: ["serpopards", "the serpopards", "serpopard"],
    subtitle: "Wild power, leashed — the long necks knotted under order",
    portrait: SERPOPARDS_PORTRAIT_SRC,
    post: "Bound-power patrol",
    blocks: [
      {
        layer: "record",
        paragraphs: [
          "In the record: the serpopards — the name is a modern joining of “serpent” and “leopard,” stated here honestly — are lion-bodied beasts with long serpent necks, among the earliest creatures Egyptian art holds. On the Narmer Palette (c. 3100 BC), two of them stand with their necks intertwined around the palette's central circle, each held on a leash by an attendant.",
          "The reading the scholars give the image is the one this Hall keeps: wild, dangerous power — the desert's chaos in animal form — bound, leashed, and set in order, the two necks knotted into one design under the king's hand. Strength was not destroyed; it was harnessed, and put to patrol.",
        ],
        source: RECORD_SOURCE,
      },
      {
        layer: "captains-order",
        heading: "Their post in this house",
        paragraphs: [
          "By the Captain's order, the Serpopards hold the post of bound-power patrol: Montu's register carried on patrol, the campaign read across many addresses as one design, and the sustained watch that follows a slow probe the whole day — power with a long neck, on a leash, under orders.",
        ],
      },
    ],
    abilities: ["montu-register", "campaign-detection", "slow-probe-watch"],
    callLine:
      "The Serpopards answer your call, Captain — leashed, in order, and already on patrol.",
  },
];

/** A beast by id, or undefined. */
export function beastById(id: string): BeastProfile | undefined {
  return BEASTS_OF_ORDER.find((beast) => beast.id === id);
}

/** A beast's ability set, resolved against the inventory. */
export function abilitiesForBeast(beast: BeastProfile): SystemAbility[] {
  return beast.abilities
    .map((id) => abilityById(id))
    .filter((ability): ability is SystemAbility => ability !== undefined);
}

/* ------------------------------------------------------------------ */
/* CALLING — by name, as the gods are called                           */
/* ------------------------------------------------------------------ */

/**
 * A CALL FOR A BEAST: the same whole-line call forms the gods
 * are summoned by (presenceDoctrine.ts) — the beast's name,
 * bare or under a call: "Ammit", "call Ammit", "summon
 * Ammit", "bring Ammit in", "Ammit, come here". Ordinary talk
 * about a beast is not a call and returns null, exactly as
 * with the gods. Returns the beast, or null.
 */
export function beastCallTarget(text: string): BeastProfile | null {
  const line = text
    .toLowerCase()
    .replace(/\s+/g, " ")
    .replace(/,/g, "")
    .trim()
    .replace(/[.!]+$/, "");
  if (!line) return null;
  for (const beast of BEASTS_OF_ORDER) {
    for (const name of beast.callNames) {
      if (
        line === name ||
        line === `summon ${name}` ||
        line === `call ${name}` ||
        line === `bring ${name} in` ||
        line === `bring in ${name}` ||
        line === `get ${name}` ||
        line === `${name} come here` ||
        line === `${name} report` ||
        line === `come here ${name}`
      ) {
        return beast;
      }
    }
  }
  return null;
}

/**
 * The answer spoken when a beast is called forward: its own
 * call line, its post, and the names of the abilities standing
 * under that post — so the Captain hears what the beast can
 * use the moment it stands before him.
 */
export function beastCallAnswer(beast: BeastProfile): string {
  const abilities = abilitiesForBeast(beast);
  const names = abilities.map((ability) => ability.name).join("; ");
  return `${beast.callLine} The post — ${beast.post} — stands open in the Hall. Under it: ${names}.`;
}
