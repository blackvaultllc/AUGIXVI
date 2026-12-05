/**
 * THE GAMES WINDOW (owner order 2026-12-05): the seven
 * cybersecurity learning games inside his command — Bitburner,
 * Exapunks, Hackmud, Microcorruption, Grey Hack, Hacknet,
 * Uplink. Pins the roster facts from his reel, the play modes
 * verified 2026-12-05 (Bitburner embeds; Microcorruption
 * refuses framing and opens its own site; the five Steam
 * titles open their Steam pages), and that the window renders
 * all seven on the operator's stage.
 */
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { GamesWindow } from "@/avatar/GamesWindow";
import { GAMES_ROSTER, gameById } from "@/avatar/gamesRoster";

describe("the games roster — the seven, with the reel's facts", () => {
  it("carries exactly the seven games he named", () => {
    expect(GAMES_ROSTER.map((game) => game.name)).toEqual([
      "Bitburner",
      "Microcorruption",
      "Exapunks",
      "Hackmud",
      "Grey Hack",
      "Hacknet",
      "Uplink",
    ]);
  });

  it("marks the two free games free and the five Steam titles paid", () => {
    expect(gameById("bitburner")?.price).toBe("Free");
    expect(gameById("microcorruption")?.price).toBe("Free");
    for (const id of ["exapunks", "hackmud", "grey-hack", "hacknet", "uplink"]) {
      expect(gameById(id)?.price).toBe("Paid");
    }
    expect(gameById("uplink")?.year).toBe(2001);
  });

  it("Bitburner embeds from its official web version; Microcorruption refuses framing", () => {
    expect(gameById("bitburner")?.playMode).toBe("embed");
    expect(gameById("bitburner")?.url).toBe("https://bitburner-official.github.io/");
    // X-Frame-Options: DENY, verified 2026-12-05 — external, never a dead frame.
    expect(gameById("microcorruption")?.playMode).toBe("external");
    expect(gameById("microcorruption")?.url).toBe("https://microcorruption.com");
  });

  it("the five Steam titles point at their own Steam pages", () => {
    expect(gameById("exapunks")?.url).toContain("store.steampowered.com/app/716490/");
    expect(gameById("hackmud")?.url).toContain("store.steampowered.com/app/469920/");
    expect(gameById("grey-hack")?.url).toContain("store.steampowered.com/app/605230/");
    expect(gameById("hacknet")?.url).toContain("store.steampowered.com/app/365450/");
    expect(gameById("uplink")?.url).toContain("store.steampowered.com/app/1510/");
  });
});

describe("the games window", () => {
  it("lists all seven games and states the defense doctrine", () => {
    render(<GamesWindow onClose={() => {}} />);
    for (const game of GAMES_ROSTER) {
      expect(
        screen.getByRole("button", { name: `${game.name} · ${game.price}` }),
      ).toBeTruthy();
    }
    expect(screen.getByText(/Defense stays on 24\/7/)).toBeTruthy();
  });

  it("plays Bitburner inside the construct — an iframe to the official web version", () => {
    const { container } = render(<GamesWindow onClose={() => {}} />);
    fireEvent.click(screen.getByRole("button", { name: /Play Bitburner here/ }));
    const frame = container.querySelector("iframe");
    expect(frame?.getAttribute("src")).toBe("https://bitburner-official.github.io/");
  });

  it("Microcorruption opens its own site in a new tab — no iframe, and the reason stated", () => {
    const { container } = render(<GamesWindow onClose={() => {}} />);
    fireEvent.click(screen.getByRole("button", { name: /Microcorruption/ }));
    const link = screen.getByRole("link", { name: /Open Microcorruption/ });
    expect(link.getAttribute("href")).toBe("https://microcorruption.com");
    expect(link.getAttribute("target")).toBe("_blank");
    expect(container.querySelector("iframe")).toBeNull();
    expect(screen.getByText(/refuses to be framed/)).toBeTruthy();
  });

  it("a Steam title opens its Steam page — no iframe", () => {
    const { container } = render(<GamesWindow onClose={() => {}} />);
    fireEvent.click(screen.getByRole("button", { name: /Uplink/ }));
    const link = screen.getByRole("link", { name: /Open Uplink on Steam/ });
    expect(link.getAttribute("href")).toContain("store.steampowered.com/app/1510/");
    expect(container.querySelector("iframe")).toBeNull();
  });
});
