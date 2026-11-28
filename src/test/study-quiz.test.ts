import { describe, expect, it } from "vitest";
import { STUDY_SUBJECTS } from "@/avatar/study/studyLibrary";
import {
  STUDY_QUESTIONS,
  loadStudyScores,
  questionsForSubject,
  saveStudyScore,
  scoreRun,
} from "@/avatar/study/studyQuiz";

/**
 * THE STUDY (owner order 2026-11-28 ~14:51 CST): the library
 * is real documentation, not placeholders, and the quick
 * test's score is the score earned — these pins hold both.
 */

describe("the study library", () => {
  it("carries the nine starting subjects, each with real sections", () => {
    expect(STUDY_SUBJECTS.map((s) => s.id)).toEqual([
      "binary",
      "hexadecimal",
      "codes",
      "python",
      "javascript",
      "cpp",
      "html-css",
      "bash",
      "sql",
    ]);
    for (const subject of STUDY_SUBJECTS) {
      expect(subject.intro.length).toBeGreaterThan(40);
      expect(subject.sections.length).toBeGreaterThanOrEqual(1);
      for (const section of subject.sections) {
        expect(section.heading.length).toBeGreaterThan(0);
        expect(section.paragraphs.length).toBeGreaterThanOrEqual(1);
        for (const paragraph of section.paragraphs) {
          expect(paragraph.length).toBeGreaterThan(30);
        }
      }
    }
  });

  it("the Binary page is an orientation that points at the real program, not a copy of it", () => {
    const binary = STUDY_SUBJECTS.find((s) => s.id === "binary")!;
    const allText = [binary.intro, ...binary.sections.flatMap((s) => s.paragraphs)].join(" ");
    expect(allText).toMatch(/Binary window/);
    expect(allText).toMatch(/fifteen-module|fifteen modules/);
  });

  it("the Hex page teaches the group-of-four trick with a worked example", () => {
    const hex = STUDY_SUBJECTS.find((s) => s.id === "hexadecimal")!;
    const examples = hex.sections.flatMap((s) => s.examples ?? []);
    expect(examples.some((e) => e.code.includes("0xAF"))).toBe(true);
  });
});

describe("the study question bank", () => {
  it("gives the five core subjects at least five questions each", () => {
    for (const id of ["binary", "hexadecimal", "python", "javascript", "bash"]) {
      expect(questionsForSubject(id).length).toBeGreaterThanOrEqual(5);
    }
  });

  it("every question is well formed: four choices, one valid answer, a reason", () => {
    const ids = new Set<string>();
    for (const q of STUDY_QUESTIONS) {
      expect(ids.has(q.id)).toBe(false);
      ids.add(q.id);
      expect(q.choices).toHaveLength(4);
      expect(q.answerIndex).toBeGreaterThanOrEqual(0);
      expect(q.answerIndex).toBeLessThanOrEqual(3);
      expect(q.why.length).toBeGreaterThan(10);
      expect(new Set(q.choices).size).toBe(4);
    }
  });

  it("spot-checked answers are the true answers", () => {
    const answerOf = (id: string) => {
      const q = STUDY_QUESTIONS.find((x) => x.id === id)!;
      return q.choices[q.answerIndex];
    };
    expect(answerOf("bin-1")).toBe("10"); // 1010 = 8 + 2
    expect(answerOf("hex-2")).toBe("15"); // F = 15
    expect(answerOf("cod-1")).toBe("65"); // ASCII A
    expect(answerOf("py-2")).toBe("#"); // Python comment
    expect(answerOf("js-2")).toBe("==="); // strict equality
    expect(answerOf("sql-4")).toBe("Every row in the table changes");
    expect(answerOf("sh-2")).toMatch(/output into the next/);
  });

  it("scoreRun counts only the picks that match the key", () => {
    const questions = questionsForSubject("binary");
    const allRight = questions.map((q) => q.answerIndex);
    expect(scoreRun(questions, allRight)).toBe(questions.length);
    const allWrong = questions.map((q) => (q.answerIndex + 1) % 4);
    expect(scoreRun(questions, allWrong)).toBe(0);
    const firstRight = [...allWrong];
    firstRight[0] = questions[0]!.answerIndex;
    expect(scoreRun(questions, firstRight)).toBe(1);
  });
});

describe("study last scores", () => {
  function fakeStorage() {
    const map = new Map<string, string>();
    return {
      getItem: (k: string) => map.get(k) ?? null,
      setItem: (k: string, v: string) => void map.set(k, v),
    };
  }

  it("round-trips a saved score and ignores a corrupt record", () => {
    const storage = fakeStorage();
    expect(loadStudyScores(storage)).toEqual({});
    saveStudyScore("binary", { correct: 4, total: 5, at: 123 }, storage);
    expect(loadStudyScores(storage)).toEqual({ binary: { correct: 4, total: 5, at: 123 } });
    storage.setItem("augi.study.scores.v1", "{not json");
    expect(loadStudyScores(storage)).toEqual({});
  });
});
