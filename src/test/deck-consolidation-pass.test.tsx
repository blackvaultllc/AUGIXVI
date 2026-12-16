import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { OfficeCommandDeck } from "@/avatar/OfficeCommandDeck";
import { hasIgboSymbol } from "@/avatar/IgboSymbols";
import { detectAddressee } from "@/avatar/addressee";
import type { ComponentProps } from "react";

/**
 * THE CONSOLIDATION PASS (owner live orders + the verified
 * defect catalogue, voice call 2026-12-14 ~10:28–10:41
 * CST): containment, dead-space consolidation, the mode
 * controls in one proper place (the stage's menu), one
 * voice place, symbols at the centre, the Cleaner Link
 * Monitor, the focus view with real abilities only, and
 * the banned words out. The catalogue was read on his own
 * signed-in screen; these pins hold the fixes.
 */

type DeckProps = ComponentProps<typeof OfficeCommandDeck>;

function renderDeck(overrides: Partial<DeckProps> = {}) {
  const props: DeckProps = {
    status: "AT HIS SEAT",
    coreLabel: "CONNECTED",
    coreStatus: "connected",
    phoneBrainLabel: "PHONE BRAIN LIVE",
    phoneBrainLive: true,
    intensity: "CALM",
    stance: "seat",
    fps: 60,
    particles: 120,
    level: 0.4,
    sensors: { camera: true, mic: true, hands: true },
    warnings: [],
    aiOffline: false,
    brainAddress: "",
    eyesState: "live",
    earsState: "live",
    camPerm: "granted",
    micPerm: "granted",
    onOpenDevice: () => {},
    onOpenAgamoss: () => {},
    onOpenRoster: () => {},
    onOpenSentinel: () => {},
    onOpenEventLog: () => {},
    onOpenSettings: () => {},
    onOpenNotifications: () => {},
    onOpenBodyRepair: () => {},
    kingAvatarState: "IDLE",
    kingVoiceListening: false,
    kingSpeaking: false,
    kingMode: "normal",
    locked: false,
    cleanerFindings: [],
    cleanerIntelRead: true,
    cleanerLinkUrl: null,
    children: <div data-testid="the-seat">THE LIVING SEAT</div>,
    ...overrides,
  };
  return render(<OfficeCommandDeck {...props} />);
}

afterEach(() => cleanup());

const read = (path: string) => readFileSync(resolve(process.cwd(), path), "utf8");

describe("chukwu — no picture, anywhere, ever", () => {
  it("chukwu carries a DRAWN symbol — the chalk lines — so every surface draws him", () => {
    expect(hasIgboSymbol("chukwu")).toBe(true);
    const symbols = read("src/avatar/IgboSymbols.tsx");
    expect(symbols).toContain("ChukwuEmblem");
    expect(symbols).toContain("NZU — the white chalk of prayer");
  });

  it("the roster's first row draws Chukwu's symbol — no image stands on his name", { timeout: 30000 }, () => {
    const { container } = renderDeck();
    // The roster stands in its window now (owner order,
    // voice call 2026-12-15) — open it from the menu.
    fireEvent.click(screen.getByRole("button", { name: /Deck menu/ }));
    fireEvent.click(screen.getByRole("button", { name: /The Full Roster/ }));
    const rows = container.querySelectorAll(".office-deck__god");
    expect(rows[0]?.textContent).toContain("Chukwu — Chineke");
    expect(rows[0]?.querySelector("svg")).toBeTruthy();
    expect(rows[0]?.querySelector("img")).toBeNull();
  });

  it("the King's roster row carries his emblem, animated — never a face", () => {
    const { container } = renderDeck();
    fireEvent.click(screen.getByRole("button", { name: /Deck menu/ }));
    fireEvent.click(screen.getByRole("button", { name: /The Full Roster/ }));
    const kingImg = container.querySelector(".office-deck__stage-window img.king-emblem-animated");
    expect(kingImg).toBeTruthy();
    expect(kingImg?.getAttribute("src")).toContain("king-emblem");
  });
});

describe("the cleaner link monitor — honest zeros until the flow stands", () => {
  // THE MONITOR STANDS IN HIS OPTIONS (owner order, voice
  // call 2026-12-15): off the front — it showed nothing
  // while its link does not stand — and its honest
  // UNAVAILABLE face stands in its window behind the deck
  // menu's door, unfaked.
  const openLinkMonitor = () => {
    fireEvent.click(screen.getByRole("button", { name: /Deck menu/ }));
    fireEvent.click(screen.getByRole("button", { name: /Cleaner Link Monitor/ }));
    return screen.getByRole("dialog", { name: /Cleaner Link Monitor/ });
  };

  it("stands with the intelligence panels and reads the true state", () => {
    renderDeck();
    const panel = openLinkMonitor();
    expect(within(panel).getByText("Invites sent")).toBeTruthy();
    expect(within(panel).getByText("Links opened")).toBeTruthy();
    expect(within(panel).getByText("Scans run")).toBeTruthy();
    expect(within(panel).getByText("Client decisions")).toBeTruthy();
    expect(panel.textContent).toContain("THE LINK FLOW DOES NOT STAND YET");
  });

  it("the harmful count is the real consented findings count", () => {
    renderDeck({
      cleanerFindings: [
        { at: "2026-12-14", fileName: "a.exe", vector: "email" },
        { at: "2026-12-14", fileName: "b.dll", vector: "usb" },
      ] as never,
    });
    const panel = openLinkMonitor();
    const harmful = within(panel).getByText("Harmful findings").closest(".office-deck__radar-stat");
    expect(harmful?.textContent).toContain("2");
  });
});

describe("one voice place — the deck's instruments carry no voice readout", () => {
  it("no voice chart, no VOICE LEVEL meter stands on the deck", () => {
    const { container } = renderDeck();
    expect(container.textContent).not.toContain("VOICE LEVEL");
    expect(container.textContent).not.toContain("VOICE — THE LAST SECONDS");
    expect(container.querySelector(".office-deck__chart")).toBeNull();
  });

  it("the stage mounts no VoiceIndicator — the bar is the one voice place", () => {
    const stage = read("src/avatar/AvatarStage.tsx");
    expect(stage).not.toContain('from "./VoiceIndicator"');
    expect(stage).not.toContain("<VoiceIndicator");
  });
});

describe("the mode controls stand in one proper place — the menu", () => {
  it("the deck's face carries none of them: not the seat box, not the command bar", () => {
    renderDeck();
    const cmdbar = screen.getByRole("group", { name: "Deck commands" });
    expect(cmdbar.textContent).not.toContain("Talk Only");
    expect(cmdbar.textContent).not.toMatch(/Conversation/);
    expect(cmdbar.textContent).not.toContain("History");
    expect(cmdbar.textContent).toContain("Event Log");
  });

  it("the stage's quick menu carries the Deck controls group with all four", () => {
    const stage = read("src/avatar/AvatarStage.tsx");
    const groupAt = stage.indexOf('label: "Deck controls"');
    expect(groupAt).toBeGreaterThan(-1);
    const group = stage.slice(groupAt, groupAt + 900);
    expect(group).toContain("Talk only");
    expect(group).toContain("Conversation");
    expect(group).toContain("History");
    expect(group).toContain("This device");
  });
});

describe("the focus view — a symbol at the centre, real abilities only", () => {
  it("clicking Ala opens the centre focus: her symbol large, the Matrix behind, her real control a button", () => {
    const onOpenBodyRepair = () => {};
    const { container } = renderDeck({ onOpenBodyRepair });
    // The roster stands in its window now (2026-12-15).
    fireEvent.click(screen.getByRole("button", { name: /Deck menu/ }));
    fireEvent.click(screen.getByRole("button", { name: /The Full Roster/ }));
    const alaRow = Array.from(container.querySelectorAll(".office-deck__god")).find((row) =>
      row.textContent?.includes("Ala"),
    );
    expect(alaRow).toBeTruthy();
    fireEvent.click(alaRow!);
    const focus = container.querySelector(".deity-focus");
    expect(focus).toBeTruthy();
    expect(focus?.querySelector(".deity-focus__rain canvas, .deity-focus__rain")).toBeTruthy();
    expect(focus?.textContent).toContain("Open the Study Library");
    // The King's emblem stands at the left as the way back, animated.
    expect(focus?.querySelector(".deity-focus__king img.king-emblem-animated")).toBeTruthy();
  });

  it("Chukwu's focus carries NO working controls — the Source is named, not operated", () => {
    const { container } = renderDeck();
    fireEvent.click(screen.getByRole("button", { name: /Deck menu/ }));
    fireEvent.click(screen.getByRole("button", { name: /The Full Roster/ }));
    const rows = container.querySelectorAll(".office-deck__god");
    fireEvent.click(rows[0]!);
    const focus = container.querySelector(".deity-focus");
    expect(focus?.textContent).toContain("No controls stand under the Source");
    expect(focus?.querySelectorAll(".deity-focus__action").length).toBe(0);
    expect(focus?.querySelector(".deity-focus__symbol-img")).toBeTruthy();
    expect(focus?.querySelector(".deity-focus__symbol img")).toBeNull();
  });
});

describe("the banned words and the unseated name are out of presentation", () => {
  it("the deck's presented strings carry neither", () => {
    const { container } = renderDeck();
    expect(container.textContent).not.toMatch(/IN BALANCE/);
    expect(container.textContent).not.toMatch(/in balance with the order/);
    expect(container.textContent).not.toMatch(/K30'S DESK|K30’s desk/);
    expect(container.textContent).toContain("ALL QUIET — no standing flags on this stage.");
    // The positive control stands on the front in the new
    // layout (owner orders, voice call 2026-12-15): Gate
    // Activity's heading in the rail. (The cleaner desk's
    // heading stood here until the desk moved to his
    // options in the same pass.)
    expect(container.textContent).toContain("WHO KNOCKED");
  });

  it("the presented addressee names are his people's — and the old call names still parse", () => {
    expect(detectAddressee("Agamoss")).toBe("anubis");
    expect(detectAddressee("Amadioha")).toBe("montu");
    expect(detectAddressee("Anubis")).toBe("anubis");
  });

  it("the say road presents the seat's voice as the Seat, not a personal name", () => {
    const cluster = read("src/avatar/VoiceStatusCluster.tsx");
    expect(cluster).toContain('SEAT_SAY_VOICE = "en-GB-RyanNeural"');
    expect(cluster).toContain('"The Seat"');
  });
});

describe("containment and consolidation — the dress holds the gates", () => {
  it("panel headings wrap inside their box; the band stands as a pinned column", () => {
    const css = read("src/avatar/office-command-deck.css");
    expect(css).toContain("flex-wrap: wrap;\n  min-width: 0;\n}\n.office-deck__heading-right");
    // the instruments band stands as a right-hand column
    // beside the grid (the fixed console, 2026-12-14 ~12:03)
    expect(css).toContain(".office-deck__instruments {\n    display: flex;\n    flex-direction: column;");
    // the dock stands in the page's own flow on the desktop
    // deck — over nothing, covering no roster row
    expect(css).toContain(".office-deck__dock {\n    position: static;");
    // the stage's fixed furniture is contained in the seat
    // frame — under selectors that name the frame's real
    // place in the page (page, then stage, then furniture)
    expect(css).toContain(".office-deck-page .avatar-stage .stage-top-bar");
    expect(css).toContain(".office-deck-page .avatar-stage .voice-cluster");
    // roster rows wrap — no truncated names
    expect(css).toContain(".office-deck__god-main {\n  overflow-wrap: break-word;");
  });

  it("the emblem's animation stands in the shared dress — sway, glow, speaking glow", () => {
    const css = read("src/styles.css");
    expect(css).toContain("@keyframes king-emblem-sway");
    expect(css).toContain("@keyframes king-emblem-glow");
    expect(css).toContain(".king-emblem-animated.is-speaking");
  });

  it("the gate's emblem is animated too", () => {
    const gate = read("src/avatar/OperatorGate.tsx");
    expect(gate).toContain("login-door__king-emblem king-emblem-animated");
  });
});
