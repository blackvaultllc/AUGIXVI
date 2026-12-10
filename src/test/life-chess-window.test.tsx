import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { LifeChessPanel } from "@/avatar/LifeChessWindow";
import { parseRoomCommand } from "@/avatar/command/roomCommands";

/**
 * THE LIFE CHESS WINDOW (owner order 2026-12-10) — pinned here:
 * the table stands in his command deck with the three levels
 * named on it, the board is dealt with his pieces, a tap shows
 * what a piece is, the Info overlay carries the foundation and
 * the rules, and the room phrases land on the chess table —
 * never on the games or the world of logic.
 */
describe("the life chess window", () => {
  // The first render carries the cold module graph on a loaded
  // machine; the board itself is 64 dealt squares.
  it("deals the board with his pieces and the levels named on the table", { timeout: 30_000 }, () => {
    render(<LifeChessPanel />);
    expect(screen.getByText("Your move, King Zero")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Level 1 — Loose" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Level 2 — Standard" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Level 3 — Relentless" })).toBeTruthy();
    expect(screen.getByRole("gridcell", { name: /e1: King Zero, King, your side/ })).toBeTruthy();
    expect(screen.getByRole("gridcell", { name: /d1: Ma'at, Queen, your side/ })).toBeTruthy();
    expect(screen.getByRole("gridcell", { name: /e8: The System, King, the World/ })).toBeTruthy();
    expect(screen.getByRole("gridcell", { name: /a2: Security Camera 1, Pawn, your side/ })).toBeTruthy();
    expect(screen.getByText(/plays to\s+the final piece — it does not resign/)).toBeTruthy();
  });

  it("answers a tap with what the piece is", () => {
    render(<LifeChessPanel />);
    fireEvent.click(screen.getByRole("button", { name: "Info / Pieces & Rules" }));
    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    fireEvent.click(screen.getByRole("gridcell", { name: /d1: Ma'at, Queen, your side/ }));
    fireEvent.click(screen.getByRole("button", { name: "Info / Pieces & Rules" }));
    expect(screen.getByText(/Truth, Balance, Order/)).toBeTruthy();
  });

  it("carries the foundation and the rules in the Info overlay", () => {
    render(<LifeChessPanel />);
    fireEvent.click(screen.getByRole("button", { name: "Info / Pieces & Rules" }));
    expect(screen.getByText("Building your foundation")).toBeTruthy();
    expect(screen.getByText(/Protect the foundation first/)).toBeTruthy();
    expect(screen.getByText(/second Ma'at on the field/)).toBeTruthy();
    expect(screen.getByText("Move log")).toBeTruthy();
  });

  it("picking a level starts a fresh game and names it standing", () => {
    render(<LifeChessPanel />);
    fireEvent.click(screen.getByRole("button", { name: "Level 3 — Relentless" }));
    expect(screen.getByText(/The World stands at Level 3 — Relentless/)).toBeTruthy();
    expect(screen.getByText("Your move, King Zero")).toBeTruthy();
  });
});

describe("the room phrases", () => {
  it("lands his phrases on the chess table", () => {
    expect(parseRoomCommand("life chess")).toBe("life-chess");
    expect(parseRoomCommand("open the chess table")).toBe("life-chess");
    expect(parseRoomCommand("play chess")).toBe("life-chess");
    expect(parseRoomCommand("open life chess")).toBe("life-chess");
  });

  it("never steals the games' or the world's phrases", () => {
    expect(parseRoomCommand("open the game")).toBe("game");
    expect(parseRoomCommand("legend of logic")).toBe("game");
    expect(parseRoomCommand("open world of logic")).toBe("world");
    expect(parseRoomCommand("open my reflection")).toBe("owner-reflection");
  });
});
