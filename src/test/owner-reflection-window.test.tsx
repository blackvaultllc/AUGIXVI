import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { OwnerReflectionPanel } from "@/avatar/OwnerReflectionWindow";
import { parseRoomCommand } from "@/avatar/command/roomCommands";

/**
 * THE REFLECTION WINDOW (owner order 2026-12-09) — pinned here:
 * the window opens on his names with the record's source on its
 * face, the nav walks every section, his prayer stands verbatim
 * on its page, the omissions stand at the foot, and the room
 * phrases land on the reflection — never on the dossier or the
 * library.
 */
describe("the reflection window", () => {
  it("opens on the names with the record named", () => {
    render(<OwnerReflectionPanel />);
    expect(screen.getByText(/owner's own records/)).toBeTruthy();
    expect(screen.getByText(/Domenick Arlon Hall/)).toBeTruthy();
    expect(screen.getAllByText(/King Zero/).length).toBeGreaterThan(0);
  });

  it("walks to the prayer and shows it verbatim", () => {
    render(<OwnerReflectionPanel />);
    fireEvent.click(screen.getByRole("button", { name: "His Prayer and His Charge" }));
    expect(
      screen.getByText(
        /God give me the power heka give me strentgh ancestors give me love and i can defeat false faith amen/,
      ),
    ).toBeTruthy();
    expect(
      screen.getByText(
        /Always keep me justifiable\. Always keep me right\. Protected\. To darkness and light\./,
      ),
    ).toBeTruthy();
  });

  it("walks to his people, Khadija first", () => {
    render(<OwnerReflectionPanel />);
    fireEvent.click(screen.getByRole("button", { name: "His People" }));
    expect(screen.getByText(/Khadija Hall/)).toBeTruthy();
    expect(screen.getByText(/Agent One/)).toBeTruthy();
    expect(screen.getByText(/Violet Hernandez/)).toBeTruthy();
  });

  it("states its omissions at the foot of the page", () => {
    render(<OwnerReflectionPanel />);
    expect(screen.getByText("What this page deliberately does not hold")).toBeTruthy();
    expect(screen.getByText(/credentials, passwords, and keys/)).toBeTruthy();
  });
});

describe("the room phrases", () => {
  it("lands his phrases on the reflection", () => {
    expect(parseRoomCommand("open my reflection")).toBe("owner-reflection");
    expect(parseRoomCommand("reflection")).toBe("owner-reflection");
    expect(parseRoomCommand("open the reflection")).toBe("owner-reflection");
    expect(parseRoomCommand("show me the reflection")).toBe("owner-reflection");
  });

  it("never steals the dossier's or the library's phrases", () => {
    expect(parseRoomCommand("open my dna")).toBe("dna-dossier");
    expect(parseRoomCommand("bloodline")).toBe("dna-dossier");
    expect(parseRoomCommand("open the library")).toBe("library");
  });
});
