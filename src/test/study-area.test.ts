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
    expect(theoryQuestions.length).toBe(10);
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
