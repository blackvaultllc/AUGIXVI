/**
 * THE STUDY AREA — the data held against its ground.
 *
 * The peoples set (the ten content files of the truth
 * library) stands at 70 proven + 16 theory; each subject's
 * split is pinned here so a silent edit to the record
 * breaks the build. The alphabet stands at 36 letters
 * (8 vowels, 28 consonants, 9 digraphs); the symbol
 * register at 15, with the held standings held. Every test
 * question is checked the way the area promises: built
 * from its subject, answer inside its options, and a
 * question on theory names theory in its own text.
 */
import { describe, expect, it } from "vitest";
import {
  STUDY_SUBJECTS,
  STUDY_SYMBOLS,
  ONWU_ALPHABET,
  ONWU_VOWELS,
  ONWU_CONSONANTS,
  ONWU_DIGRAPHS,
  studyCounts,
  studySubject,
} from "@/avatar/studyArea";
import {
  STUDY_QUESTIONS,
  questionsForSubject,
  gradeAnswer,
  scoreTest,
} from "@/avatar/studyTests";

const PEOPLES_SUBJECTS = [
  "odinani",
  "igbo-language",
  "yoruba-religion",
  "yoruba-language",
  "yoruba-learning-path",
  "swahili-language",
  "swahili-world",
  "egypt-cross-references",
  "vodou",
  "hoodoo",
] as const;

function split(id: string) {
  const subject = studySubject(id);
  expect(subject, `subject ${id}`).toBeDefined();
  const entries = subject!.entries;
  return {
    proven: entries.filter((e) => e.standing === "proven").length,
    theory: entries.filter((e) => e.standing === "theory").length,
    held: entries.filter((e) => e.standing === "held").length,
  };
}

describe("study area — the record", () => {
  it("holds the peoples set at the ground totals — 70 proven + 16 theory, plus the one against entry drawn from the Ala entry itself", () => {
    let proven = 0;
    let theory = 0;
    for (const id of PEOPLES_SUBJECTS) {
      const s = split(id);
      proven += s.proven;
      theory += s.theory;
    }
    // The ground files stand at 70 proven + 16 theory. The study
    // area carries one further proven entry — "What the Order
    // Stands Against — Nso Ala" — drawn from the Odinani file's
    // own Ala entry, because his order names what his people
    // were against as part of the area. No new ground is claimed.
    expect(proven).toBe(71);
    expect(theory).toBe(16);
  });

  it("pins each peoples subject's split to its ground file", () => {
    expect(split("odinani")).toEqual({ proven: 10, theory: 2, held: 0 });
    expect(split("igbo-language")).toEqual({ proven: 7, theory: 1, held: 0 });
    expect(split("yoruba-religion")).toEqual({ proven: 8, theory: 2, held: 0 });
    expect(split("yoruba-language")).toEqual({ proven: 7, theory: 2, held: 0 });
    expect(split("yoruba-learning-path")).toEqual({ proven: 7, theory: 1, held: 0 });
    expect(split("swahili-language")).toEqual({ proven: 6, theory: 1, held: 0 });
    expect(split("swahili-world")).toEqual({ proven: 7, theory: 1, held: 0 });
    expect(split("egypt-cross-references")).toEqual({ proven: 6, theory: 3, held: 0 });
    expect(split("vodou")).toEqual({ proven: 7, theory: 2, held: 0 });
    expect(split("hoodoo")).toEqual({ proven: 6, theory: 1, held: 0 });
  });

  it("every entry carries a heading, a body, and a named source; a lesson where the ground carries one", () => {
    for (const subject of STUDY_SUBJECTS) {
      expect(subject.entries.length).toBeGreaterThan(0);
      for (const entry of subject.entries) {
        expect(entry.heading.length).toBeGreaterThan(0);
        expect(entry.body.length).toBeGreaterThan(40);
        expect(entry.source.length).toBeGreaterThan(0);
        if (entry.lesson !== undefined) {
          expect(entry.lesson.length).toBeGreaterThan(0);
        }
      }
    }
  });

  it("the Odinani subject carries what the people stood against — nso Ala", () => {
    const odinani = studySubject("odinani")!;
    const against = odinani.entries.find((e) =>
      e.heading.includes("Stands Against"),
    );
    expect(against).toBeDefined();
    expect(against!.standing).toBe("proven");
    expect(against!.body).toContain("nso Ala");
  });

  it("Egypt stands only as the labeled cross-reference study record", () => {
    const egypt = studySubject("egypt-cross-references")!;
    expect(egypt.title).toContain("Cross-References");
    expect(egypt.intro).toContain("study record only");
  });
});

describe("study area — the Ọnwụ alphabet", () => {
  it("stands at 36 letters: 8 vowels, 28 consonants, 9 digraphs", () => {
    expect(ONWU_ALPHABET.length).toBe(36);
    expect(ONWU_VOWELS.length).toBe(8);
    expect(ONWU_CONSONANTS.length).toBe(28);
    expect(ONWU_DIGRAPHS.length).toBe(9);
  });

  it("the dotted letters stand as their own letters", () => {
    expect(ONWU_VOWELS.map((v) => v.letter)).toContain("ị");
    expect(ONWU_VOWELS.map((v) => v.letter)).toContain("ọ");
    expect(ONWU_VOWELS.map((v) => v.letter)).toContain("ụ");
    expect(ONWU_CONSONANTS.map((c) => c.letter)).toContain("ṅ");
    for (const digraph of ["ch", "gb", "gh", "gw", "kp", "kw", "nw", "ny", "sh"]) {
      expect(ONWU_CONSONANTS.map((c) => c.letter)).toContain(digraph);
    }
  });

  it("vowel harmony: four light, four heavy", () => {
    expect(ONWU_VOWELS.filter((v) => v.harmony === "light").length).toBe(4);
    expect(ONWU_VOWELS.filter((v) => v.harmony === "heavy").length).toBe(4);
  });
});

describe("study area — the true symbols", () => {
  it("the register stands at 15, Chukwu first, by name and symbol only", () => {
    expect(STUDY_SYMBOLS.length).toBe(15);
    expect(STUDY_SYMBOLS[0]!.name).toContain("Chukwu");
    expect(STUDY_SYMBOLS[0]!.meaning).toContain("no face is ever drawn");
  });

  it("no symbol in the register carries a face or an image", () => {
    for (const symbol of STUDY_SYMBOLS) {
      expect(Object.keys(symbol)).not.toContain("image");
      expect(Object.keys(symbol)).not.toContain("face");
    }
    const chukwu = studySubject("symbols")!.entries[0]!;
    expect(chukwu.body.toLowerCase()).toContain("no face is ever drawn");
  });

  it("Ala, Amadioha, and Omu stand HELD, never PROVEN, in the symbols subject", () => {
    const symbols = studySubject("symbols")!;
    for (const name of ["Ala", "Amadioha", "Omu"]) {
      const entry = symbols.entries.find((e) => e.heading.startsWith(name));
      expect(entry, name).toBeDefined();
      expect(entry!.standing).toBe("held");
    }
    const counts = studyCounts();
    expect(counts.held).toBe(3);
  });

  it("the excluded stand named as not his people's", () => {
    const symbols = studySubject("symbols")!;
    const excluded = symbols.entries[symbols.entries.length - 1]!;
    expect(excluded.heading).toContain("Not His People's");
    expect(excluded.body).toContain("Adinkra");
  });
});

describe("study area — the tests", () => {
  it("every subject carries a test of at least two questions", () => {
    for (const subject of STUDY_SUBJECTS) {
      expect(
        questionsForSubject(subject.id).length,
        subject.id,
      ).toBeGreaterThanOrEqual(2);
    }
  });

  it("every question's answer stands inside its options", () => {
    for (const question of STUDY_QUESTIONS) {
      expect(question.options.length).toBe(4);
      expect(question.answer).toBeGreaterThanOrEqual(0);
      expect(question.answer).toBeLessThan(question.options.length);
      expect(question.record.length).toBeGreaterThan(0);
      expect(studySubject(question.subjectId)).toBeDefined();
    }
  });

  it("a question on theory names theory in its own text — never tested as fact", () => {
    const theoryQuestions = STUDY_QUESTIONS.filter((q) => q.theory);
    expect(theoryQuestions.length).toBe(18);
    for (const question of theoryQuestions) {
      expect(question.question).toContain("THEORY");
      expect(question.question).toContain("not proven");
    }
    // And the flag is honest both ways: no unflagged question
    // is built on a theory entry's claim of standing.
    for (const question of STUDY_QUESTIONS) {
      if (!question.theory) {
        expect(question.question).not.toContain("stands in the record as THEORY");
      }
    }
  });

  it("grading checks against the record, and the score counts only what was answered right", () => {
    const questions = questionsForSubject("odinani");
    expect(questions.length).toBeGreaterThanOrEqual(4);
    for (const question of questions) {
      expect(gradeAnswer(question, question.answer)).toBe(true);
      expect(gradeAnswer(question, (question.answer + 1) % 4)).toBe(false);
    }
    const allRight: Record<number, number> = {};
    questions.forEach((question, i) => {
      allRight[i] = question.answer;
    });
    expect(scoreTest("odinani", allRight)).toEqual({
      correct: questions.length,
      total: questions.length,
      pct: 100,
    });
    expect(scoreTest("odinani", {})).toEqual({
      correct: 0,
      total: questions.length,
      pct: 0,
    });
  });
});

describe("study area — the 2026-12-14 reports (field guide, deep origins, visitor guide)", () => {
  function fullSplit(id: string) {
    const subject = studySubject(id);
    expect(subject, `subject ${id}`).toBeDefined();
    const entries = subject!.entries;
    return {
      proven: entries.filter((e) => e.standing === "proven").length,
      theory: entries.filter((e) => e.standing === "theory").length,
      held: entries.filter((e) => e.standing === "held").length,
      traditional: entries.filter((e) => e.standing === "traditional").length,
      reported: entries.filter((e) => e.standing === "reported").length,
      notSettled: entries.filter((e) => e.standing === "not-settled").length,
    };
  }

  it("seats all nine report subjects on the rail, after the peoples set", () => {
    // 25 through the defense-history subject; the MIT xPRO subject of
    // 2026-12-15 seats after them (pinned in its own block below).
    expect(STUDY_SUBJECTS.length).toBe(26);
    expect(studySubject("how-they-speak")!.title).toBe(
      "How They Speak — Sayings and Greetings",
    );
    expect(studySubject("the-land-and-its-creatures")!.title).toBe(
      "The Land and Its Creatures",
    );
    expect(studySubject("places-to-see")!.title).toBe("Places to See");
    expect(studySubject("deep-origins-morocco")!.title).toBe(
      "Deep Origins — Morocco and the First Bones",
    );
    expect(studySubject("deep-west-african-record")!.title).toBe(
      "The Deep West African Record",
    );
    expect(studySubject("iron-farming-and-igbo-ukwu")!.title).toBe(
      "Iron, Farming, and Igbo-Ukwu",
    );
    expect(studySubject("the-bantu-question")!.title).toBe("The Bantu Question");
    expect(studySubject("the-eri-tradition")!.title).toBe("The Eri Tradition");
    expect(studySubject("say-this-not-that")!.title).toBe(
      "Say This, Not That — Southeast Visitor Guide",
    );
    const counts = studyCounts();
    expect(counts.subjects).toBe(26);
    expect(counts.held).toBe(3);
    expect(counts.traditional).toBe(13);
    // 45 through the earlier subjects; the MIT xPRO subject carries one
    // reported entry (the numbers its program pages cite) — 46 in whole.
    expect(counts.reported).toBe(46);
    expect(counts.notSettled).toBe(13);
  });

  it("pins each report subject's split to its report's labels", () => {
    expect(fullSplit("how-they-speak")).toEqual({
      proven: 14, theory: 1, held: 0, traditional: 3, reported: 0, notSettled: 0,
    });
    expect(fullSplit("the-land-and-its-creatures")).toEqual({
      proven: 12, theory: 2, held: 0, traditional: 3, reported: 0, notSettled: 0,
    });
    expect(fullSplit("places-to-see")).toEqual({
      proven: 12, theory: 4, held: 0, traditional: 2, reported: 0, notSettled: 0,
    });
    expect(fullSplit("deep-origins-morocco")).toEqual({
      proven: 7, theory: 1, held: 0, traditional: 0, reported: 0, notSettled: 0,
    });
    expect(fullSplit("deep-west-african-record")).toEqual({
      proven: 6, theory: 1, held: 0, traditional: 0, reported: 0, notSettled: 0,
    });
    expect(fullSplit("iron-farming-and-igbo-ukwu")).toEqual({
      proven: 4, theory: 4, held: 0, traditional: 0, reported: 0, notSettled: 0,
    });
    expect(fullSplit("the-bantu-question")).toEqual({
      proven: 4, theory: 2, held: 0, traditional: 0, reported: 0, notSettled: 0,
    });
    expect(fullSplit("the-eri-tradition")).toEqual({
      proven: 1, theory: 2, held: 0, traditional: 5, reported: 0, notSettled: 0,
    });
    expect(fullSplit("say-this-not-that")).toEqual({
      proven: 16, theory: 0, held: 0, traditional: 0, reported: 15, notSettled: 6,
    });
    expect(fullSplit("defense-history")).toEqual({
      proven: 23, theory: 0, held: 0, traditional: 0, reported: 30, notSettled: 7,
    });
  });

  it("the land subject carries traditional remedies as record only — no dosages, no preparations", () => {
    const land = studySubject("the-land-and-its-creatures")!;
    for (const entry of land.entries) {
      expect(entry.body).not.toMatch(/\b\d+\s?(mg|ml|gram|grams|teaspoon|tablespoon)\b/i);
      expect(entry.body.toLowerCase()).not.toContain("dosage:");
    }
    const record = land.entries.find((e) =>
      e.heading.includes("What Is Traditionally Done"),
    )!;
    expect(record.standing).toBe("traditional");
    expect(record.body).toContain("no dosages and no preparation instructions");
    const who = land.entries.find((e) => e.heading.startsWith("Snakebite"))!;
    expect(who.standing).toBe("proven");
    expect(who.body).toContain("Antivenom is the only specific treatment");
  });

  it("the Eri tradition stands as traditional knowledge, never proven — and the nine unknowns stand in whole", () => {
    const eri = studySubject("the-eri-tradition")!;
    const charter = eri.entries.filter(
      (e) => e.standing === "traditional",
    );
    expect(charter.length).toBe(5);
    for (const entry of charter) {
      expect(entry.standing).not.toBe("proven");
    }
    const unknown = eri.entries[eri.entries.length - 1]!;
    expect(unknown.heading).toContain("What Remains Unknown");
    for (const marker of ["(1)", "(2)", "(3)", "(4)", "(5)", "(6)", "(7)", "(8)", "(9)"]) {
      expect(unknown.body).toContain(marker);
    }
    expect(unknown.body).toContain("Why Nok ended");
    expect(unknown.body).toContain("No ancient DNA from Igboland");
  });

  it("the Bantu subject states plainly that Igbo is not a Bantu language", () => {
    const bantu = studySubject("the-bantu-question")!;
    const entry = bantu.entries.find((e) =>
      e.heading.includes("Not a Bantu Language"),
    )!;
    expect(entry.standing).toBe("proven");
    expect(entry.body).toContain("Igboid");
  });

  it("the visitor guide carries the checkpoint and Biafra-symbol safety wording unsoftened", () => {
    const guide = studySubject("say-this-not-that")!;
    for (const entry of guide.entries) {
      expect(["proven", "reported", "not-settled"]).toContain(entry.standing);
    }
    const symbols = guide.entries.find((e) =>
      e.heading.includes("Biafra Symbols and Your Phone"),
    )!;
    expect(symbols.standing).toBe("proven");
    expect(symbols.body).toContain("negatively disposed");
    expect(symbols.body).toContain("another word for extortion");
    expect(symbols.body).toContain("such as content on their phones, it is treated as an offense");
    const tips = guide.entries.find((e) =>
      e.heading.includes("The Police Force's Own Tips"),
    )!;
    expect(tips.body).toContain("douses suspicion that you are a criminal");
    expect(tips.body).toContain("Don't dare or challenge an armed security man to a duel");
    const sitAtHome = guide.entries.find((e) =>
      e.heading.includes("Moving on Such a Day"),
    )!;
    expect(sitAtHome.body).toContain(
      "Do not assume that reports of a new restriction or its cancellation are reliable.",
    );
  });

  it("the defense history carries its flags exactly — CrowdStrike an outage, the 2026 entries secondary and contested", () => {
    const history = studySubject("defense-history")!;
    expect(history.entries.length).toBe(60);
    const crowd = history.entries.find((e) => e.heading.includes("CrowdStrike"))!;
    expect(crowd.heading).toContain("OUTAGE, NOT AN ATTACK");
    expect(crowd.standing).toBe("proven");
    const y2026 = history.entries.find((e) => e.heading.includes("2026"))!;
    expect(y2026.standing).toBe("not-settled");
    expect(y2026.body).toContain("secondary roundup reporting only");
    const lessons = history.entries.filter((e) => e.heading.startsWith("The Twelve Lessons"));
    expect(lessons.length).toBe(12);
    for (const question of questionsForSubject("defense-history")) {
      expect(question.theory).toBeUndefined();
    }
  });

  it("every report subject carries at least two test questions, and the visitor subject's are proven-built only", () => {
    for (const id of [
      "how-they-speak",
      "the-land-and-its-creatures",
      "places-to-see",
      "deep-origins-morocco",
      "deep-west-african-record",
      "iron-farming-and-igbo-ukwu",
      "the-bantu-question",
      "the-eri-tradition",
      "say-this-not-that",
      "defense-history",
    ]) {
      expect(questionsForSubject(id).length, id).toBeGreaterThanOrEqual(2);
    }
    for (const question of questionsForSubject("say-this-not-that")) {
      expect(question.theory).toBeUndefined();
    }
  });
});

describe("study area — the MIT xPRO subject (owner order 2026-12-15)", () => {
  it("seats the subject at the end of the rail, on its public ground", () => {
    const subject = studySubject("mit-xpro-ai-cybersecurity");
    expect(subject).toBeDefined();
    expect(subject!.title).toBe("MIT xPRO — AI and Cybersecurity Logic");
    expect(STUDY_SUBJECTS[STUDY_SUBJECTS.length - 1]!.id).toBe(
      "mit-xpro-ai-cybersecurity",
    );
    expect(subject!.ground).toContain("Public material only");
  });

  it("pins the subject's split to the pulled pages — 20 proven, 1 reported, 1 theory", () => {
    const entries = studySubject("mit-xpro-ai-cybersecurity")!.entries;
    expect(entries.length).toBe(22);
    expect(entries.filter((e) => e.standing === "proven").length).toBe(20);
    expect(entries.filter((e) => e.standing === "reported").length).toBe(1);
    expect(entries.filter((e) => e.standing === "theory").length).toBe(1);
  });

  it("states the commercial facts plain — price, CEUs, the 75% pass rule, no academic credit", () => {
    const subject = studySubject("mit-xpro-ai-cybersecurity")!;
    const fourWeek = subject.entries.find((e) =>
      e.heading.includes("Four-Week Program — The Offer"),
    )!;
    expect(fourWeek.body).toContain("$3,250");
    expect(fourWeek.body).toContain("certificate of completion");
    expect(fourWeek.body).toContain("Emeritus collects the payment");
    const full = subject.entries.find((e) =>
      e.heading.includes("24-Week Program — The Offer"),
    )!;
    expect(full.body).toContain("$7,750");
    expect(full.body).toContain("does not grant academic credit");
    expect(full.body).toContain("cumulative score of 75%");
  });

  it("carries the whole public map — four modules, three sections, twenty-four weeks, sixteen tactics", () => {
    const subject = studySubject("mit-xpro-ai-cybersecurity")!;
    for (const module of [
      "Module 1 — AI and Cybersecurity: Vulnerabilities and Cyber Crime",
      "Module 2 — AI Tactics and Strategic Governance",
      "Module 3 — AI Abuse, Agents, and Autonomous Cybersecurity",
      "Module 4 — Shadow AI, Human Risk, and Trust",
    ]) {
      expect(
        subject.entries.some((e) => e.heading === module),
        module,
      ).toBe(true);
    }
    const section3 = subject.entries.find((e) =>
      e.heading.startsWith("Section 3"),
    )!;
    expect(section3.body).toContain("Week 24");
    const tactics = subject.entries.find((e) =>
      e.heading.includes("Sixteen Tactics"),
    )!;
    for (const tactic of [
      "AI Model Access",
      "AI Attack Adaptation",
      "Reconnaissance",
      "Resource Development",
      "Initial Access",
      "Execution",
      "Persistence",
      "Privilege Escalation",
      "Defense Evasion",
      "Credential Access",
      "Discovery",
      "Lateral Movement",
      "Collection",
      "Command and Control",
      "Exfiltration",
      "Impact",
    ]) {
      expect(tactics.body, tactic).toContain(tactic);
    }
  });

  it("the house reading stands THEORY, and names what the map does not claim", () => {
    const reading = studySubject("mit-xpro-ai-cybersecurity")!.entries.find(
      (e) => e.standing === "theory",
    )!;
    expect(reading.heading).toContain("THEORY");
    expect(reading.body).toContain("NOT PROVEN");
    expect(reading.body).toContain("are not public");
    for (const question of questionsForSubject("mit-xpro-ai-cybersecurity")) {
      expect(question.theory).toBeUndefined();
    }
  });
});
