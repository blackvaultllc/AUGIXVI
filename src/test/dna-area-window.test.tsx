import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { DnaAreaPanel } from "@/avatar/DnaAreaWindow";
import { parseRoomCommand } from "@/avatar/command/roomCommands";
import type { DnaMarkSummary } from "@/avatar/dnaMark.server";

/**
 * THE DNA AREA WINDOW (owner order 2026-12-14) — pinned
 * here: the record shows the file's own counts; the mark
 * shows its shape and a bounded window of the code when
 * the core answers, and says plainly when it does not;
 * the chart carries the Duffy rarity and the untested
 * gaps dressed as gaps; the chromosome map pins the named
 * marks at their true positions; the unlocking stands
 * labeled SIMULATION; and the room phrases land on the
 * area — never on the dossier.
 */
const FAKE_SHA = "b".repeat(64);

function readMark(): DnaMarkSummary {
  return {
    read: true,
    bits: 2368308,
    markers: 592077,
    sha256: FAKE_SHA,
    method: "A=00, C=01, G=10, T=11, concatenated in file order (test pattern)",
    provenance: "test store",
    head: "0011".repeat(240),
  };
}

describe("the dna area window", () => {
  it("opens on the record with the file's own counts", () => {
    render(<DnaAreaPanel mark={null} />);
    expect(screen.getAllByText(/593,345/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/592,077/).length).toBeGreaterThan(0);
    expect(screen.getByText(/not intended for medical purposes/)).toBeTruthy();
    expect(screen.getByText(/being read from the home core/)).toBeTruthy();
  });

  it("shows the mark's shape and a bounded window when the core answers", () => {
    render(<DnaAreaPanel mark={readMark()} />);
    expect(screen.getAllByText(/2,368,308/).length).toBeGreaterThan(0);
    expect(screen.getByText(FAKE_SHA)).toBeTruthy();
    const segment = screen.getByTestId("dna-mark-segment");
    expect(segment.textContent).toBe("0011".repeat(240));
    expect(screen.getByText(/never copied out of the core/)).toBeTruthy();
  });

  it("says plainly when the mark does not answer from this copy", () => {
    render(
      <DnaAreaPanel
        mark={{ read: false, bits: 0, markers: 0, sha256: "", method: "", provenance: "", head: "" }}
      />,
    );
    expect(screen.getByText(/did not answer from this copy/)).toBeTruthy();
    expect(screen.queryByTestId("dna-mark-segment")).toBeNull();
  });

  it("walks to the chart: the Duffy rarity and the gaps as gaps", () => {
    render(<DnaAreaPanel mark={null} />);
    fireEvent.click(screen.getByRole("button", { name: "The Chart" }));
    expect(screen.getByText(/Duffy-negative/)).toBeTruthy();
    expect(screen.getByText(/rs2814778/)).toBeTruthy();
    expect(screen.getByText(/UNTESTED — NOT ON THE CHIP/)).toBeTruthy();
    expect(screen.getByText(/Sickle cell/)).toBeTruthy();
    expect(screen.getByText(/whole-genome sequencing/)).toBeTruthy();
  });

  it("walks to the chromosome map with marks at their true positions", () => {
    render(<DnaAreaPanel mark={null} />);
    fireEvent.click(screen.getByRole("button", { name: "The Chromosomes" }));
    expect(screen.getByText(/159,174,683/)).toBeTruthy();
    expect(screen.getByText(/44,076 marks counted/)).toBeTruthy();
  });

  it("walks to the unlocking, labeled simulation on its face", () => {
    render(<DnaAreaPanel mark={null} />);
    // THE TWO SIDES (owner refinement 2026-12-14 ~16:29
    // CST): the unlocking stands on SIDE TWO — THE THEORY,
    // behind the wall from the true record.
    fireEvent.click(screen.getByRole("tab", { name: /SIDE TWO — THE THEORY/ }));
    fireEvent.click(screen.getByRole("button", { name: "The Unlocking" }));
    expect(screen.getByText(/THE UNLOCKING — SIMULATION/)).toBeTruthy();
    expect(screen.getByText(/Shield of the Coast/)).toBeTruthy();
    expect(screen.getAllByText("SIMULATION").length).toBeGreaterThan(0);
  });

  it("walks to the lines: both instruments, the haplogroup note exact", () => {
    render(<DnaAreaPanel mark={null} />);
    fireEvent.click(screen.getByRole("button", { name: "The Lines" }));
    expect(screen.getByText(/Yoruba Peoples/)).toBeTruthy();
    expect(screen.getByText(/Swahili Coast Civilization/)).toBeTruthy();
    expect(screen.getByText(/NO personal/)).toBeTruthy();
    expect(screen.getByText(/not his own haplogroup/)).toBeTruthy();
  });

  it("lands its room phrases on the area, never on the dossier", () => {
    expect(parseRoomCommand("open the dna area")).toBe("dna-area");
    expect(parseRoomCommand("dna area")).toBe("dna-area");
    expect(parseRoomCommand("show me the dna chart")).toBe("dna-area");
    expect(parseRoomCommand("dna")).toBe("dna-dossier");
    expect(parseRoomCommand("open my dna")).toBe("dna-dossier");
  });
});
