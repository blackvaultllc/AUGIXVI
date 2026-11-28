import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { CaptainsOfficeView } from "@/avatar/CaptainsOffice";
import type { OfficeKnock } from "@/avatar/captainsOffice";

/**
 * THE STUDY, standing in the Office (owner order
 * 2026-11-28 ~14:51 CST): the Study opens from the Office,
 * the shelf lists the subjects, a lesson reads, and the
 * quick test scores exactly what was answered — a perfect
 * run says 5 of 5, a first-choice run on Hex says the 2
 * of 5 it earned. The Office's own quiet is untouched:
 * the Study renders inside the room, and the room's plate
 * and law stand as before.
 */
function renderOffice() {
  const props = {
    knocks: [] as OfficeKnock[],
    guest: null as OfficeKnock | null,
    daddyRinging: false,
    onAdmit: vi.fn(),
    onDismiss: vi.fn(),
    onGuestLeave: vi.fn(),
    onTalkToAnubis: vi.fn(),
    onGoToCall: vi.fn(),
    onClose: vi.fn(),
  };
  render(<CaptainsOfficeView {...props} />);
  return props;
}

function openStudy() {
  fireEvent.click(screen.getByRole("button", { name: "Study" }));
  expect(screen.getByText("The Study")).toBeInTheDocument();
  expect(screen.getByText(/Special Commands area/)).toBeInTheDocument();
}

describe("the Study in the Office", () => {
  it("opens from the Office and lists all nine subjects", () => {
    renderOffice();
    openStudy();
    for (const title of [
      "Binary",
      "Hexadecimal",
      "Computer Codes",
      "Python",
      "JavaScript",
      "C++",
      "HTML & CSS",
      "Bash",
      "SQL",
    ]) {
      expect(screen.getByText(title)).toBeInTheDocument();
    }
  });

  it("a lesson reads: the Binary page points at the full program", () => {
    renderOffice();
    openStudy();
    fireEvent.click(screen.getByText("Binary"));
    expect(screen.getAllByText(/Binary window in your area/).length).toBeGreaterThanOrEqual(1);
    expect(screen.getByRole("button", { name: /Take the quick test/ })).toBeInTheDocument();
  });

  it("a perfect Binary run scores 5 of 5 and the shelf remembers it as the last score", () => {
    renderOffice();
    openStudy();
    fireEvent.click(screen.getByText("Binary"));
    fireEvent.click(screen.getByRole("button", { name: /Take the quick test/ }));
    expect(screen.getByText(/Question 1 of 5/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "10" })); // 1010
    fireEvent.click(screen.getByRole("button", { name: "8" })); // bits in a byte
    fireEvent.click(screen.getByRole("button", { name: "8" })); // leftmost place of 1000
    fireEvent.click(screen.getByRole("button", { name: "A bit" }));
    fireEvent.click(screen.getByRole("button", { name: "15" })); // 1111
    expect(screen.getByText(/You scored 5 of 5 — Binary/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Back to the shelf" }));
    expect(screen.getByText(/last score 5 of 5/)).toBeInTheDocument();
  });

  it("an honest run scores what it earned: first choices on Hex earn 2 of 5", () => {
    renderOffice();
    openStudy();
    fireEvent.click(screen.getByText("Hexadecimal"));
    fireEvent.click(screen.getByRole("button", { name: /Take the quick test/ }));
    // Hex key: A (choice 1), 15 (choice 3), 16 (choice 2), 4 (choice 3), FF (choice 1).
    // Picking the first choice every time earns questions 1 and 5 only.
    for (const firstChoice of ["A", "14", "10", "2", "FF"]) {
      fireEvent.click(screen.getByRole("button", { name: firstChoice }));
    }
    expect(screen.getByText(/You scored 2 of 5 — Hexadecimal/)).toBeInTheDocument();
  });

  it("leaving the Study returns the room: plate, law, and the quiet line stand", () => {
    renderOffice();
    openStudy();
    fireEvent.click(screen.getByRole("button", { name: "Back to the Office" }));
    expect(screen.queryByText("The Study")).not.toBeInTheDocument();
    expect(screen.getByText("Captain Zero’s Office")).toBeInTheDocument();
    expect(screen.getByText(/No one is knocking/)).toBeInTheDocument();
  });
});
