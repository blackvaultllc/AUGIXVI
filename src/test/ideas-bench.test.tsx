import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { CaptainsOfficeView } from "@/avatar/CaptainsOffice";
import { IdeasBenchPanel } from "@/avatar/IdeasBenchWindow";
import { IDEAS_BENCH, NASA_JUDGING_CRITERIA } from "@/avatar/ideasBench";

/**
 * THE IDEAS BENCH (owner order, voice call 2026-12-15): his
 * ideas toward the NASA OSDR data stand in his Office,
 * judged the way NASA judges — five criteria at their
 * official weights, grades taken from the graded files'
 * own labels, and the three comparisons on every card.
 * Honest-state law: no grade exists here that its source
 * file did not hand down, and the bench states on its face
 * that computations from the pulled record are NOT RUN.
 */
const officeSource = readFileSync(
  resolve(process.cwd(), "src/avatar/CaptainsOffice.tsx"),
  "utf8",
);

const GRADE_LABELS = ["PROVEN", "THEORY — NOT PROVEN", "NOT SETTLED", "NOT RECORDED"];

describe("the bench data — judged the way NASA judges", () => {
  it("carries the challenge's five criteria at their official weights, summing to 100", () => {
    expect(NASA_JUDGING_CRITERIA).toEqual([
      { name: "Novelty", weight: 30 },
      { name: "Mission relevance", weight: 20 },
      { name: "Rigor", weight: 20 },
      { name: "Feasibility", weight: 20 },
      { name: "Reproducibility and openness", weight: 10 },
    ]);
    expect(NASA_JUDGING_CRITERIA.reduce((sum, c) => sum + c.weight, 0)).toBe(100);
  });

  it("seeds the five ideas from today's graded files", () => {
    expect(IDEAS_BENCH.map((idea) => idea.id)).toEqual([
      "night-growth",
      "the-correction",
      "invisible-crew",
      "triggered-shield",
      "pressure-frame",
    ]);
    for (const idea of IDEAS_BENCH) {
      expect(idea.sourceFile).toContain("2026-12-15");
      expect(idea.framing.length).toBeGreaterThan(80);
      expect(idea.againstNasaData.length).toBeGreaterThan(80);
      expect(idea.againstPublished.length).toBeGreaterThan(80);
      expect(idea.theGap.length).toBeGreaterThan(40);
    }
  });

  it("every idea is graded on all five criteria, in order, at the official weights", () => {
    for (const idea of IDEAS_BENCH) {
      expect(idea.criteria.map((c) => c.name)).toEqual(
        NASA_JUDGING_CRITERIA.map((c) => c.name),
      );
      expect(idea.criteria.map((c) => c.weight)).toEqual(
        NASA_JUDGING_CRITERIA.map((c) => c.weight),
      );
    }
  });

  it("every grade is one of the files' own labels — never invented at the bench", () => {
    for (const idea of IDEAS_BENCH) {
      expect(GRADE_LABELS.some((label) => idea.overall.includes(label))).toBe(true);
      for (const criterion of idea.criteria) {
        expect(
          GRADE_LABELS.some((label) => criterion.grade.includes(label)),
          `${idea.id} / ${criterion.name}: ${criterion.grade}`,
        ).toBe(true);
        expect(criterion.basis.length).toBeGreaterThan(40);
      }
    }
  });

  it("no Egyptian words stand in anything the bench presents", () => {
    const presented = JSON.stringify(IDEAS_BENCH);
    for (const word of ["Osiris", "Anubis", "Horus", "Thoth", "Amun", "Ptah", "Montu", "Isis", "Ma'at", "Maat"]) {
      expect(presented).not.toContain(word);
    }
  });
});

describe("the panel", () => {
  it("states the intake plainly — a standing practice, not a listening machine", () => {
    render(<IdeasBenchPanel />);
    expect(screen.getByText("The Ideas Bench")).toBeInTheDocument();
    expect(screen.getByText(/Ideas you speak are filed here and judged the same way/)).toBeInTheDocument();
    expect(screen.getByText(/this bench does not listen on its own/)).toBeInTheDocument();
  });

  it("shows the five criteria at their weights", () => {
    render(<IdeasBenchPanel />);
    expect(screen.getByText(/Novelty 30%/)).toBeInTheDocument();
    expect(screen.getByText(/Reproducibility and openness 10%/)).toBeInTheDocument();
  });

  it("every idea stands as a card with its three comparisons", () => {
    render(<IdeasBenchPanel />);
    for (const idea of IDEAS_BENCH) {
      expect(screen.getByText(idea.title)).toBeInTheDocument();
    }
    for (const overall of new Set(IDEAS_BENCH.map((idea) => idea.overall))) {
      expect(screen.getAllByText(`Overall: ${overall}`)).toHaveLength(
        IDEAS_BENCH.filter((idea) => idea.overall === overall).length,
      );
    }
    expect(screen.getAllByText("Against NASA’s data")).toHaveLength(IDEAS_BENCH.length);
    expect(screen.getAllByText("Against the published record")).toHaveLength(IDEAS_BENCH.length);
    expect(screen.getAllByText("The gap")).toHaveLength(IDEAS_BENCH.length);
  });

  it("states the bench state honestly — computations NOT RUN", () => {
    render(<IdeasBenchPanel />);
    expect(screen.getByText(/Computations run against the pulled record: NOT RUN/)).toBeInTheDocument();
  });
});

describe("the office wiring", () => {
  it("the bench's door stands in the Captain's Office source", () => {
    expect(officeSource).toContain("IdeasBenchPanel");
    expect(officeSource).toContain("The Ideas Bench");
  });

  it("opens from the office button row and closes back to the room", () => {
    render(
      <CaptainsOfficeView
        knocks={[]}
        guest={null}
        daddyRinging={false}
        onAdmit={vi.fn()}
        onDismiss={vi.fn()}
        onGuestLeave={vi.fn()}
        onTalkToAnubis={vi.fn()}
        onGoToCall={vi.fn()}
        onClose={vi.fn()}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "The Ideas Bench" }));
    expect(screen.getByText("Night Growth — Does a Crop Need to Sleep?")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "The Ideas Bench" })).toBeNull();
    expect(screen.queryByText("No one is knocking. The room is yours.")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Close the bench" }));
    expect(screen.getByText("No one is knocking. The room is yours.")).toBeInTheDocument();
  });
});
