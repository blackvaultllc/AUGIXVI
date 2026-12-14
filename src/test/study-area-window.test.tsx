/**
 * THE STUDY AREA WINDOW — the panel end to end: the
 * subjects stand on the rail, the record reads with its
 * labels on its face, and a test taken in full is checked
 * against the record with the score shown.
 */
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { StudyAreaPanel } from "@/avatar/StudyAreaWindow";
import { questionsForSubject } from "@/avatar/studyTests";

describe("Study Area window", () => {
  it("opens on Odinani with proven and theory standing labeled", () => {
    render(<StudyAreaPanel />);
    expect(screen.getByText(/His library/)).toBeTruthy();
    expect(screen.getAllByText("PROVEN").length).toBeGreaterThan(0);
    expect(screen.getAllByText("THEORY — NOT PROVEN").length).toBeGreaterThan(0);
    // The subject rail carries every subject.
    expect(screen.getByText("The Ọnwụ Alphabet — The 36 Letters")).toBeTruthy();
    expect(screen.getByText("Where the Relics Are")).toBeTruthy();
  });

  it("the report subjects render with their own labels — traditional knowledge, reported, not settled", () => {
    render(<StudyAreaPanel />);
    fireEvent.click(
      screen.getByRole("button", { name: /How They Speak/ }),
    );
    expect(screen.getAllByText("TRADITIONAL KNOWLEDGE").length).toBeGreaterThan(0);
    fireEvent.click(
      screen.getByRole("button", { name: /Say This, Not That/ }),
    );
    expect(screen.getAllByText("REPORTED").length).toBeGreaterThan(0);
    expect(screen.getAllByText("NOT SETTLED").length).toBeGreaterThan(0);
    // The checkpoint safety wording stands on the visitor subject's face.
    expect(screen.getByText(/another word for extortion/)).toBeTruthy();
  });

  it("the alphabet subject shows the letters themselves", () => {
    render(<StudyAreaPanel />);
    fireEvent.click(
      screen.getByRole("button", { name: /Ọnwụ Alphabet/ }),
    );
    const grid = screen.getByLabelText("The Ọnwụ alphabet — 36 letters");
    expect(grid.children.length).toBe(36);
    expect(grid.textContent).toContain("ị");
    expect(grid.textContent).toContain("ṅ");
    expect(grid.textContent).toContain("gb");
  });

  it("a test taken in full is checked against the record and scored", { timeout: 30000 }, () => {
    render(<StudyAreaPanel />);
    fireEvent.click(
      screen.getByRole("tab", { name: /Test — Questions & Answers/ }),
    );
    const questions = questionsForSubject("odinani");
    for (const question of questions) {
      fireEvent.click(
        screen.getByRole("button", {
          name: question.options[question.answer]!,
        }),
      );
    }
    fireEvent.click(
      screen.getByRole("button", { name: "Check against the record" }),
    );
    expect(
      screen.getByText(
        new RegExp(`Score: ${questions.length} of ${questions.length} — 100%`),
      ),
    ).toBeTruthy();
    expect(
      screen.getAllByText(/Right — the record stands with you/).length,
    ).toBe(questions.length);
  });

  it("a wrong answer is marked against the record, and the score falls", () => {
    render(<StudyAreaPanel />);
    fireEvent.click(
      screen.getByRole("tab", { name: /Test — Questions & Answers/ }),
    );
    const questions = questionsForSubject("odinani");
    const first = questions[0]!;
    fireEvent.click(
      screen.getByRole("button", {
        name: first.options[(first.answer + 1) % first.options.length]!,
      }),
    );
    fireEvent.click(
      screen.getByRole("button", { name: "Check against the record" }),
    );
    expect(screen.getByText(/Not the record's answer/)).toBeTruthy();
    expect(screen.getByText(/Score: 0 of/)).toBeTruthy();
  });
});
