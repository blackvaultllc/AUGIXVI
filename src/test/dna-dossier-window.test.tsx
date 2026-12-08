import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { DnaDossierPanel } from "@/avatar/DnaDossierWindow";
import { parseRoomCommand } from "@/avatar/command/roomCommands";

/**
 * THE DNA DOSSIER WINDOW (owner order 2026-12-08) — pinned here:
 * the window opens on Nigeria with the record's source on its
 * face, the nav walks every component, the Egyptian seat shows
 * the source shelf, the translator spells and reads, and the
 * room phrases land on the dossier — never on the library.
 */
describe("the dossier window", () => {
  it("opens on the largest root with the record named", () => {
    render(<DnaDossierPanel />);
    expect(screen.getByText(/MH-3266Y6/)).toBeTruthy();
    expect(screen.getByText(/Nigeria — 81.5%/)).toBeTruthy();
    expect(screen.getByText(/Benin Bronzes/)).toBeTruthy();
  });

  it("shows the relation to Egypt and the journey on the opening component", () => {
    render(<DnaDossierPanel />);
    expect(screen.getByText("The relation to Egypt")).toBeTruthy();
    expect(screen.getByText("The journey")).toBeTruthy();
    expect(screen.getByText(/Clotilda/)).toBeTruthy();
    expect(screen.getByText(/Africatown/)).toBeTruthy();
  });

  it("walks to another component from the nav", () => {
    render(<DnaDossierPanel />);
    fireEvent.click(screen.getByRole("button", { name: /Central Africa/ }));
    expect(screen.getAllByText(/Kingdom of Kongo/).length).toBeGreaterThan(0);
    expect(screen.getByText(/nkisi nkondi/)).toBeTruthy();
  });

  it("opens the Egyptian seat with its source shelf", () => {
    render(<DnaDossierPanel />);
    fireEvent.click(screen.getByRole("button", { name: "Egyptian Seat" }));
    expect(screen.getAllByText(/Weighing of the Heart/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Diary of Merer/).length).toBeGreaterThan(0);
  });

  it("spells and reads in the translator", () => {
    render(<DnaDossierPanel />);
    fireEvent.click(screen.getByRole("button", { name: "Hieroglyph Translator" }));
    fireEvent.change(screen.getByLabelText("Word to spell in hieroglyphs"), {
      target: { value: "heka" },
    });
    expect(screen.getByTestId("spelled-glyphs").textContent).toBe("𓎛𓇋𓎡𓄿");
    fireEvent.change(screen.getByLabelText("Hieroglyphs to read"), {
      target: { value: "𓋹" },
    });
    expect(screen.getByTestId("glyph-reading").textContent).toContain("ꜥnḫ");
    // The alphabet stands on the page, feather and all.
    expect(screen.getAllByText(/24 single-sound signs/).length).toBeGreaterThan(0);
  });
});

describe("the room phrases", () => {
  it("lands his phrases on the dossier", () => {
    expect(parseRoomCommand("open my dna")).toBe("dna-dossier");
    expect(parseRoomCommand("dna")).toBe("dna-dossier");
    expect(parseRoomCommand("open the dossier")).toBe("dna-dossier");
    expect(parseRoomCommand("bloodline")).toBe("dna-dossier");
  });

  it("never steals the library's phrases", () => {
    expect(parseRoomCommand("open the library")).toBe("library");
    expect(parseRoomCommand("library")).toBe("library");
  });
});
