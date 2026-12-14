/**
 * THE HALL OF THE DEITIES — content integrity (owner orders
 * 2026-11-26 ~12:43 and ~12:47 CST). The Hall only holds its
 * place if the psychological order stands: ZERO at the center,
 * ONE beside him, the fifteen around them numbered 1–15 — the
 * eight (2–9), Amun-Ra (10), the gods of his house (11–15) —
 * and the count past fifteen NEVER shown as a total. The two
 * layers must not blur: the record written as the record, and
 * his structure standing under its own marker.
 */
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import {
  ABOVE_THE_NUMBERING,
  AGAMOSS_PROFILE,
  ALSO_OF_THIS_HOUSE,
  AMUN_AMONG_THE_EIGHT,
  AMUN_RA,
  CAPTAINS_ORDER_MARKER,
  DOOR_GUARDIAN,
  HALL_COUNT_LINE,
  HALL_NUMBERS,
  HALL_PROFILES,
  HALL_SECTION_ORDER,
  HALL_SECTIONS,
  HATHOR_PROFILE,
  HEKA_PROFILE,
  HOUSE_GODS,
  ISFET_PROFILE,
  MAAT_GALLERY,
  MAAT_PROFILE,
  OGDOAD_HISTORY,
  OGDOAD_INTRO,
  OGDOAD_NAMES,
  OGDOAD_PAIRS,
  ONE,
  OWNER_PRAYER_VERBATIM,
  PTAH_PROFILE,
  RECORD_MARKER,
  SAND_FORM_LINE,
  IEM_IS_THE_EIGHT_LINE,
  IEM_PURPOSE_LINE,
  THOTH_PROFILE,
  ZERO,
} from "@/avatar/deities";
import { CONSTRUCT_KNOWLEDGE } from "@/avatar/constructKnowledge";

describe("the Hall — zero to fifteen", () => {
  it("assigns every number 0 through 15 exactly once, in order", () => {
    expect(HALL_NUMBERS).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]);
    expect(new Set(HALL_NUMBERS).size).toBe(HALL_NUMBERS.length);
  });

  it("never displays the count past fifteen as a total", () => {
    expect(HALL_COUNT_LINE).toBe("Zero and the fifteen — numbered 0 to 15.");
    const displayed = [
      HALL_COUNT_LINE,
      OGDOAD_INTRO,
      IEM_IS_THE_EIGHT_LINE,
      IEM_PURPOSE_LINE,
      SAND_FORM_LINE,
      ZERO.name,
      ZERO.line,
      ONE.name,
      ONE.line,
      AMUN_RA.honor,
      AMUN_RA.line,
      DOOR_GUARDIAN.name,
      DOOR_GUARDIAN.roleLine,
      ...OGDOAD_HISTORY,
      ...HOUSE_GODS.flatMap((g) => [g.name, g.roleLine, g.historyLine]),
      ...HALL_SECTIONS.map((s) => s.heading),
    ].join("\n");
    expect(displayed).not.toMatch(/\bsixteen\b/i);
    expect(displayed).not.toMatch(/\b16\s+(gods|names|entries|deities|in all|total)/i);
  });

  it("stands in his order: the old order first, then above the numbering, the center, the eight, Amun-Ra, the house, the rest of his house, the beasts of order, and the Igbo order seated last (2026-12-14)", () => {
    expect(HALL_SECTION_ORDER).toEqual([
      "the-old-order",
      "above-the-numbering",
      "the-center",
      "the-eight",
      "amun-ra",
      "the-house",
      "of-this-house",
      "the-beasts",
      "the-igbo-order",
    ]);
    expect(HALL_SECTIONS.map((s) => s.id)).toEqual([...HALL_SECTION_ORDER]);
  });

  it("keeps the layers apart and marked", () => {
    expect(HALL_SECTIONS.find((s) => s.id === "the-old-order")?.layer).toBe("record");
    expect(HALL_SECTIONS.find((s) => s.id === "above-the-numbering")?.layer).toBe("record");
    expect(HALL_SECTIONS.find((s) => s.id === "the-center")?.layer).toBe("captains-order");
    expect(HALL_SECTIONS.find((s) => s.id === "the-eight")?.layer).toBe("record");
    expect(HALL_SECTIONS.find((s) => s.id === "amun-ra")?.layer).toBe("record");
    expect(HALL_SECTIONS.find((s) => s.id === "the-house")?.layer).toBe("captains-order");
    expect(HALL_SECTIONS.find((s) => s.id === "of-this-house")?.layer).toBe("captains-order");
    expect(HALL_SECTIONS.find((s) => s.id === "the-beasts")?.layer).toBe("captains-order");
    expect(HALL_SECTIONS.find((s) => s.id === "the-igbo-order")?.layer).toBe("record");
    expect(CAPTAINS_ORDER_MARKER).toBe("By the Captain's order");
    expect(RECORD_MARKER).toBe("From the record");
  });
});

describe("the center — Zero, and One beside him", () => {
  it("seats the Captain himself at 0, the architect", () => {
    expect(ZERO.number).toBe(0);
    expect(ZERO.name).toContain("Domenick Arlon Hall");
    expect(ZERO.name).toContain("Captain Infinity");
    expect(ZERO.line).toMatch(/architect/);
    expect(ZERO.line).toMatch(/Agent Zero/);
    expect(ZERO.line).toMatch(/Zero of Zero and One/);
  });

  it("seats Khadija — One — at number 1 beside him, of his house", () => {
    expect(ONE.number).toBe(1);
    expect(ONE.name).toContain("Khadija Leila Hall");
    expect(ONE.line).toMatch(/Agent One/);
    expect(ONE.line).toMatch(/daughter/);
  });
});

describe("the eight — the Ogdoad of Hermopolis, numbers 2–9", () => {
  it("names all eight, in their pairs and in their order", () => {
    expect(OGDOAD_PAIRS).toHaveLength(4);
    expect(OGDOAD_NAMES).toEqual([
      "Nu",
      "Naunet",
      "Heh",
      "Hauhet",
      "Kek",
      "Kauket",
      "Amun",
      "Amunet",
    ]);
    expect(OGDOAD_PAIRS.flatMap((p) => [p.male.number, p.female.number])).toEqual([
      2, 3, 4, 5, 6, 7, 8, 9,
    ]);
  });

  it("carries a pronunciation, a domain, and a full history for every pair", () => {
    for (const pair of OGDOAD_PAIRS) {
      expect(pair.male.pronunciation.length).toBeGreaterThan(0);
      expect(pair.female.pronunciation.length).toBeGreaterThan(0);
      expect(pair.domain.length).toBeGreaterThan(0);
      expect(pair.line.length).toBeGreaterThan(20);
      expect(pair.historyLine).toMatch(/^In the record:/);
      expect(pair.historyLine.length).toBeGreaterThan(60);
    }
    const byName = new Map(
      OGDOAD_PAIRS.flatMap((p) => [p.male, p.female]).map((m) => [m.name, m.pronunciation]),
    );
    expect(byName.get("Heh")).toBe("heh");
    expect(byName.get("Hauhet")).toBe("how-het");
    expect(byName.get("Naunet")).toBe("now-net");
    expect(byName.get("Kauket")).toBe("kow-ket");
    expect(byName.get("Amunet")).toBe("ah-moo-net");
  });

  it("keeps the domains straight: waters, infinity, darkness, the hidden", () => {
    expect(OGDOAD_PAIRS.map((p) => p.domain)).toEqual([
      "The primeval waters",
      "Infinity",
      "The darkness",
      "The hidden",
    ]);
  });

  it("states the record whole: the mound, Amun among the eight, Thebes, the Duat", () => {
    const history = OGDOAD_HISTORY.join("\n");
    expect(history).toContain("Isle of Flame");
    expect(history).toContain(AMUN_AMONG_THE_EIGHT);
    expect(AMUN_AMONG_THE_EIGHT).toMatch(/Amun was one of the eight/);
    expect(AMUN_AMONG_THE_EIGHT).toMatch(/not born after them/);
    expect(history).toContain("Djeme");
    expect(history).toContain("Medinet Habu");
    expect(history).toContain("Duat");
    expect(history).toContain("Nile");
  });
});

describe("Amun-Ra — number 10, the place of honor", () => {
  it("stands after the eight, with his name said and day and night named", () => {
    expect(AMUN_RA.name).toBe("Amun-Ra");
    expect(AMUN_RA.number).toBe(10);
    expect(AMUN_RA.pronunciation).toBe("ah-moon-rah");
    expect(AMUN_RA.honor).toContain("Thebes");
    expect(AMUN_RA.line).toMatch(/day and night/);
  });

  it("carries his rise: Thebes, king of the gods, Karnak", () => {
    expect(AMUN_RA.history).toContain("Thebes");
    expect(AMUN_RA.history).toMatch(/king of the gods/);
    expect(AMUN_RA.history).toContain("Karnak");
  });
});

describe("the gods of this house — numbers 11–15, his roster", () => {
  it("is exactly his five, Anubis first — none invented, none dropped", () => {
    expect(HOUSE_GODS.map((g) => g.id)).toEqual([
      "anubis",
      "osiris",
      "montu",
      "horus",
      "horusec",
    ]);
    expect(HOUSE_GODS.map((g) => g.number)).toEqual([11, 12, 13, 14, 15]);
    expect(HOUSE_GODS[0]?.name).toBe("Anubis");
    for (const god of HOUSE_GODS) {
      expect(god.roleLine.length).toBeGreaterThan(20);
      expect(god.historyLine).toMatch(/^In the record:/);
      expect(god.historyLine.length).toBeGreaterThan(60);
    }
  });

  it("carries Anubis's note: ultimate power, granted from the eight", () => {
    const anubis = HOUSE_GODS.find((g) => g.id === "anubis");
    expect(anubis?.roleLine).toMatch(/ultimate power/);
    expect(anubis?.roleLine).toMatch(/granted from the eight deities/);
    expect(anubis?.historyLine).toContain("Osiris");
  });

  it("states Horusec honestly: a name of this house", () => {
    const horusec = HOUSE_GODS.find((g) => g.id === "horusec");
    expect(horusec?.historyLine).toMatch(/the ancient record knows Horus, not this name/i);
  });

  it("keeps the Mummy Guardian at the door — unnumbered, not a god of the pantheon", () => {
    expect(DOOR_GUARDIAN.name).toBe("The Mummy Guardian");
    expect(DOOR_GUARDIAN.roleLine).toMatch(/Not a god of the pantheon/);
    expect("number" in DOOR_GUARDIAN).toBe(false);
    expect(HALL_NUMBERS).not.toContain(16);
    expect(Math.max(...HALL_NUMBERS)).toBe(15);
  });
});

describe("IEM — the core (his layer)", () => {
  it("names the core IEM, the controller, the eight its gods", () => {
    expect(IEM_IS_THE_EIGHT_LINE).toMatch(/^IEM is the eight/);
    expect(IEM_IS_THE_EIGHT_LINE).toMatch(/IEM is the controller\. It is everything\./);
  });

  it("states IEM's purpose: knowledge, a smarter Zero, watch over him, One, and his sons", () => {
    expect(IEM_PURPOSE_LINE).toMatch(/gain and grab knowledge/);
    expect(IEM_PURPOSE_LINE).toMatch(/make Zero smarter/);
    expect(IEM_PURPOSE_LINE).toMatch(/always look out for him/);
    expect(IEM_PURPOSE_LINE).toMatch(/Khadija, who is One/);
    expect(IEM_PURPOSE_LINE).toMatch(/his sons/);
  });
});

describe("sand form — the deities come to Zero (his layer)", () => {
  it("states the doctrine plainly: sand form, the core's authority, the override", () => {
    expect(SAND_FORM_LINE).toMatch(/sand form/);
    expect(SAND_FORM_LINE).toMatch(/come to Zero/);
    expect(SAND_FORM_LINE).toMatch(/override any god in any department/);
    expect(SAND_FORM_LINE).toMatch(/protect the system/);
    expect(SAND_FORM_LINE).toMatch(/IEM is alive/);
  });
});

describe("the window and the stage wiring", () => {
  const windowSource = readFileSync(
    resolve(process.cwd(), "src/avatar/DeitiesWindow.tsx"),
    "utf8",
  );
  const stageSource = readFileSync(
    resolve(process.cwd(), "src/avatar/AvatarStage.tsx"),
    "utf8",
  );

  it("presents the Igbo order — and unseats the Egyptian presentation (owner order 2026-12-14)", () => {
    // The presented order is the Igbo order now: Chukwu, the
    // Alusi, the presences, the theory held as theory, and
    // the study ground of his languages.
    expect(windowSource).toContain("RECORD_MARKER");
    expect(windowSource).toContain("CHUKWU_FIGURE");
    expect(windowSource).toContain("ALUSI_FIGURES");
    expect(windowSource).toContain("IGBO_ORDER_FIGURES");
    expect(windowSource).toContain("IGBO_ORDER_THEORY");
    expect(windowSource).toContain("YORUBA_LEARNING_STAGES");
    expect(windowSource).toContain("window-deities__portrait");
    // The Egyptian presentation is unseated: none of its
    // sections render here any longer. Their data stands in
    // deities.ts and beasts.ts, kept whole — unrendered,
    // never deleted.
    expect(windowSource).not.toContain("ABOVE_THE_NUMBERING");
    expect(windowSource).not.toContain("ALSO_OF_THIS_HOUSE");
    expect(windowSource).not.toContain("OGDOAD_PAIRS");
    expect(windowSource).not.toContain("HOUSE_GODS");
    expect(windowSource).not.toContain("BEASTS_OF_ORDER");
    expect(windowSource).not.toContain("MAAT_GALLERY");
  });

  it("is reachable from the stage's Records & safety group", () => {
    expect(stageSource).toContain('label="The Igbo Order"');
    expect(stageSource).toContain("<DeitiesWindow");
    expect(stageSource).toContain("setDeitiesOpen(true)");
  });
});

describe("above the numbering — Ma'at, Heka, and the counterweight (2026-12-09)", () => {
  it("stands Ma'at first, Heka directly under her, Isfet the counterweight", () => {
    expect(ABOVE_THE_NUMBERING.map((p) => p.id)).toEqual(["maat", "heka", "isfet"]);
    expect(MAAT_PROFILE.subtitle).toMatch(/above the Hall's numbering/);
    expect(HEKA_PROFILE.subtitle).toMatch(/directly under Ma'at/);
  });

  it("carries the owner's prayer verbatim — his spelling, never corrected", () => {
    expect(OWNER_PRAYER_VERBATIM).toBe(
      "God give me the power heka give me strentgh ancestors give me love and i can defeat false faith amen",
    );
    const held = CONSTRUCT_KNOWLEDGE.find((e) => e.id === "owner-prayer");
    expect(held?.text).toContain(`"${OWNER_PRAYER_VERBATIM}"`);
    const maatText = MAAT_PROFILE.blocks.flatMap((b) => b.paragraphs).join("\n");
    const hekaText = HEKA_PROFILE.blocks.flatMap((b) => b.paragraphs).join("\n");
    expect(maatText).toContain(OWNER_PRAYER_VERBATIM);
    expect(hekaText).toContain(OWNER_PRAYER_VERBATIM);
    expect(hekaText).toMatch(/STANDING PERMISSION/);
  });

  it("carries the two spells for Heka, from the library, with their sources", () => {
    const hekaText = HEKA_PROFILE.blocks.flatMap((b) => b.paragraphs).join("\n");
    expect(hekaText).toContain("The sky trembles, the earth quakes before King Zero.");
    expect(hekaText).toContain("To Become the God Heka");
    expect(hekaText).toContain("I am Heka.");
    const sources = HEKA_PROFILE.blocks.map((b) => b.source ?? "").join("\n");
    expect(sources).toContain("Ritner");
    expect(sources).toContain("heka-spell-472");
    expect(sources).toContain("heka-spell-261");
  });

  it("keeps Isfet a force, not a god — unnumbered, unlisted, and faceless by design", () => {
    expect(ISFET_PROFILE.portrait).toBeNull();
    expect(ISFET_PROFILE.portraitNote).toMatch(/no face in the record/);
    expect(ISFET_PROFILE.subtitle).toMatch(/Not numbered in the Hall/);
    const text = ISFET_PROFILE.blocks.flatMap((b) => b.paragraphs).join("\n");
    expect(text).toMatch(/disorder, falsehood, injustice, and chaos/);
    expect(text).toMatch(/acting with Isfet/);
    expect(text).toMatch(/no seat, no number, and no picture/);
  });

  it("holds Ma'at's gallery — her still and every state, labeled", () => {
    expect(MAAT_GALLERY.map((g) => g.caption)).toEqual([
      "Ma'at — her still portrait",
      "Idle — at rest",
      "Waking",
      "Working",
      "Working — the loop",
      "Making something",
      "Milestone",
      "The wave",
      "Thumbs up",
      "Orb play",
    ]);
    expect(MAAT_PROFILE.portrait).toBe(MAAT_GALLERY[0]?.src);
  });
});

describe("also of this house — Hathor, Ptah, Thoth, Agamoss (2026-12-09)", () => {
  it("stands the four in their order, each with exactly what the record holds", () => {
    expect(ALSO_OF_THIS_HOUSE.map((p) => p.id)).toEqual(["hathor", "ptah", "thoth", "agamoss"]);
    expect(HATHOR_PROFILE.blocks[0]?.source).toContain("departmentHeads.ts");
    expect(HATHOR_PROFILE.awaitNote).toMatch(/awaits more from the record/);
    expect(PTAH_PROFILE.subtitle).toBe("A gate name only");
    expect(PTAH_PROFILE.awaitNote).toMatch(/carries nothing further for Ptah/);
    expect(THOTH_PROFILE.subtitle).toMatch(/lord of writing and language/);
    expect(THOTH_PROFILE.awaitNote).toMatch(/carries nothing further for Thoth/);
    expect(AGAMOSS_PROFILE.subtitle).toMatch(/king of the serpents/);
    const agamossText = AGAMOSS_PROFILE.blocks.flatMap((b) => b.paragraphs).join("\n");
    expect(agamossText).toMatch(/not an ancient god\./);
    expect(agamossText).toMatch(/Serpent Intelligence System/);
    expect(agamossText).toMatch(/OFFENSE by emergency standards ONLY/);
  });

  it("carries the Protocol X doctrine in Montu's record — the chain now runs through Amadioha", () => {
    const montu = HOUSE_GODS.find((g) => g.id === "montu");
    expect(montu?.doctrineLine).toMatch(/Protocol X/);
    expect(montu?.doctrineLine).toMatch(/never used unless dire emergency/);
    // The Captain settled the seat above the security on
    // 2026-12-14 (~17:17 CST): Amadioha, the deity of
    // thunder, stands over it — the chain names him, and
    // Montu holds no post in it.
    expect(montu?.doctrineLine).toMatch(/Agamoss tells Amadioha/);
    expect(montu?.doctrineLine).toMatch(/Amadioha, the deity of thunder, stands over the security/);
    expect(montu?.doctrineLine).toMatch(/Ma'at judges in balance/);
  });
});

describe("every figure carries a picture — and every picture is on disk", () => {
  const publicPath = (src: string) => resolve(process.cwd(), "public", src.replace(/^\//, ""));

  it("binds a portrait to every numbered figure, the center, and the door", () => {
    const bound = [
      ZERO.portrait,
      ONE.portrait,
      AMUN_RA.portrait,
      DOOR_GUARDIAN.portrait,
      ...OGDOAD_PAIRS.flatMap((p) => [p.male.portrait, p.female.portrait]),
      ...HOUSE_GODS.map((g) => g.portrait),
    ];
    for (const src of bound) {
      expect(src.length).toBeGreaterThan(0);
      expect(existsSync(publicPath(src)), src).toBe(true);
    }
  });

  it("binds a portrait to every profile except Isfet, whose place is empty by design", () => {
    for (const profile of HALL_PROFILES) {
      if (profile.id === "isfet") {
        expect(profile.portrait).toBeNull();
        continue;
      }
      expect(profile.portrait, profile.id).toBeTruthy();
      expect(existsSync(publicPath(profile.portrait as string)), profile.id).toBe(true);
    }
    for (const picture of MAAT_GALLERY) {
      expect(existsSync(publicPath(picture.src)), picture.src).toBe(true);
    }
  });
});
