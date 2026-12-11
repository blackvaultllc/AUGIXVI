import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import type { ComponentProps } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { OfficeCommandDeck } from "@/avatar/OfficeCommandDeck";
import {
  KING_ZERO_GREETING,
  detectKingZeroAddress,
  kingZeroCallAnswer,
  kingZeroCallTarget,
  kingZeroSpeakerDirective,
} from "@/avatar/addressee";

/**
 * THE OFFICE COMMAND DECK LANDING (owner order 2026-12-11
 * ~10:35 CST, with his additions through ~10:44 CST): the
 * deck he approved becomes the signed-in operator's landing
 * — King Zero at the center by default, the full roster with
 * their jobs, god switching with the King standing at the
 * left of every god's view, real instruments only (no filler
 * tiles), the radar reading IN BALANCE when clear, the map
 * naming the Home Link NOT CONNECTED rather than faking a
 * feed, and the King Zero speaker binding holding his name,
 * his balance, and his address (Triple Zero).
 */

const root = process.cwd();
const stageSource = readFileSync(resolve(root, "src/avatar/AvatarStage.tsx"), "utf8");
const deckCss = readFileSync(resolve(root, "src/avatar/office-command-deck.css"), "utf8");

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
    conversationOn: true,
    onOpenDevice: () => {},
    onOpenAgamoss: () => {},
    onOpenRoster: () => {},
    onOpenSentinel: () => {},
    onOpenEventLog: () => {},
    onOpenSettings: () => {},
    onTalkOnly: () => {},
    onToggleConversation: () => {},
    onOpenHistory: () => {},
    children: <div data-testid="the-seat">THE LIVING SEAT</div>,
    ...overrides,
  };
  return render(<OfficeCommandDeck {...props} />);
}

afterEach(() => cleanup());

describe("the deck — his landing", () => {
  it("stands the header, the options, and a Settings door by the Event Log", { timeout: 30000 }, () => {
    renderDeck();
    expect(screen.getByText("COMMAND DECK")).toBeTruthy();
    for (const label of [
      "This Device",
      "Display & Link",
      "Agamoss Security",
      "Construct Roster",
      "Sentinel Unit",
      "Event Log",
      "Settings",
    ]) {
      expect(screen.getAllByRole("button", { name: new RegExp(label) }).length).toBeGreaterThan(0);
    }
  });

  it("seats the living stage at the center, named for the King — never for Osiris", () => {
    renderDeck();
    expect(screen.getByTestId("the-seat")).toBeTruthy();
    expect(screen.getByText("King Zero · The Center")).toBeTruthy();
    expect(screen.getByText("KING ZERO")).toBeTruthy();
    expect(screen.queryByText(/OSIRIS · MATRIX WINDOW/)).toBeNull();
    expect(
      screen.getByText(/Osiris holds the speaking seat at his post in the center/),
    ).toBeTruthy();
  });

  it("stands the FULL roster — every god with a job, Agamoss among them, and the beasts", () => {
    renderDeck();
    for (const name of [
      "God",
      "King Zero",
      "Amun-Ra",
      "Ma'at",
      "Osiris",
      "Anubis",
      "Montu",
      "Agamoss",
      "Ptah",
      "Hathor",
      "Heka",
    ]) {
      expect(screen.getAllByText(name).length).toBeGreaterThan(0);
    }
    expect(screen.getByText(/head of security of everything/)).toBeTruthy();
    expect(screen.getByText("The Beasts of Order")).toBeTruthy();
    for (const beast of ["Ammit", "Mehen", "The Uraeus", "The Sphinx", "Taweret", "Bes", "The Serpopards"]) {
      expect(screen.getByText(beast)).toBeTruthy();
    }
  });

  it("carries the handed values in its tiles — and NO filler tiles", () => {
    renderDeck();
    expect(screen.getAllByText("AT HIS SEAT").length).toBeGreaterThan(0);
    expect(screen.getAllByText("CONNECTED").length).toBeGreaterThan(0);
    expect(screen.getByText("EYES")).toBeTruthy();
    expect(screen.getByText("EARS")).toBeTruthy();
    expect(screen.queryByText(/Session Uptime/i)).toBeNull();
    expect(screen.queryByText(/CPU Cores/i)).toBeNull();
    expect(screen.queryByText(/Constructs Listed/i)).toBeNull();
    expect(screen.queryByText(/^Viewport$/i)).toBeNull();
  });

  it("reads the radar IN BALANCE when clear, and stands a handed warning as a flag", () => {
    const { unmount } = renderDeck();
    expect(screen.getByText(/IN BALANCE — no standing flags/)).toBeTruthy();
    unmount();
    renderDeck({ warnings: ["CORE: NOT CONFIGURED — the home core is not linked from this copy."] });
    expect(screen.getByText(/CORE: NOT CONFIGURED/)).toBeTruthy();
  });

  it("names the Home Link NOT CONNECTED on the map — no feed is faked", () => {
    renderDeck();
    expect(screen.getByText("HOME LINK")).toBeTruthy();
    expect(screen.getByText("NOT CONNECTED")).toBeTruthy();
    expect(screen.getByText(/no live reading of the Link reaches this surface/i)).toBeTruthy();
  });

  it("stands the grid-down readiness from the handed legs", () => {
    renderDeck();
    expect(screen.getByText(/WHAT STANDS WITHOUT THE GRID/)).toBeTruthy();
    expect(screen.getAllByText("HOME CORE").length).toBeGreaterThan(0);
    expect(screen.getByText("CLOUD LEGS")).toBeTruthy();
  });
});

describe("god switching — the King's center, visited", () => {
  it("defaults to the King: no god view stands until a god is called", () => {
    renderDeck();
    expect(screen.queryByText("Return to the King")).toBeNull();
  });

  it("clicking a god opens their view — the King smaller at its left — and Return lands on the King", () => {
    renderDeck();
    fireEvent.click(screen.getByRole("button", { name: /Judge of the dead/ }));
    expect(screen.getByText("Return to the King")).toBeTruthy();
    expect(screen.getByText("The King stands with you")).toBeTruthy();
    expect(screen.getByText("NOTHING ON RECORD")).toBeTruthy();
    fireEvent.click(screen.getByText("Return to the King"));
    expect(screen.queryByText("Return to the King")).toBeNull();
  });

  it("Agamoss's view carries his form as the King ruled it", () => {
    renderDeck();
    fireEvent.click(screen.getByRole("button", { name: /King of the serpents/ }));
    expect(screen.getByText(/black-and-white serpent/)).toBeTruthy();
    expect(screen.getByText(/white eyes/)).toBeTruthy();
  });

  it("a beast's view carries the abilities standing under them", () => {
    renderDeck();
    fireEvent.click(screen.getByRole("button", { name: /Ammit/ }));
    expect(screen.getByText("Abilities standing under them")).toBeTruthy();
  });
});

describe("the dock — his first fix", () => {
  it("carries ONE border and no outline in any state", () => {
    const dockRule = deckCss.slice(deckCss.indexOf(".office-deck__dock {"));
    const dockBody = dockRule.slice(0, dockRule.indexOf("}"));
    expect(dockBody).toContain("border: 1px solid");
    expect(dockBody).toContain("outline: none");
    expect(deckCss).not.toContain(".office-deck__dock { outline");
  });
});

describe("the stage wiring", () => {
  it("the stage renders the deck as its landing and keeps the frame's pins", () => {
    expect(stageSource).toContain("<OfficeCommandDeck");
    expect(stageSource).toContain("<StageDeckFrame");
    expect(stageSource).toContain("stageStatusLabel(state, earState)");
    expect(stageSource).toContain("coreStatusLabel(coreStatus)");
    expect(stageSource).toContain("stance={osirisStance}");
    expect(stageSource).toContain("kingZeroCallTarget(avatarRequest)");
  });
});

describe("the King Zero speaker binding", () => {
  it("greets as himself and names the owner Triple Zero", () => {
    expect(KING_ZERO_GREETING).toContain("King Zero");
    expect(KING_ZERO_GREETING).toContain("Triple Zero");
    expect(kingZeroCallAnswer()).toContain("Triple Zero");
  });

  it("the directive binds his name, his balance, and his address", () => {
    const directive = kingZeroSpeakerDirective();
    expect(directive).toContain("King Zero");
    expect(directive).toContain("Triple Zero");
    expect(directive).toContain("in balance with");
    expect(directive).toContain("God stands first above all");
    expect(directive).toContain('"I am Osiris"');
    expect(directive).toContain("never as King Zero");
  });

  it("detects his address conservatively — a mention is not an address", () => {
    expect(detectKingZeroAddress("King Zero, can you hear me?")).toBe(true);
    expect(detectKingZeroAddress("talk to King Zero")).toBe(true);
    expect(detectKingZeroAddress("King Zero")).toBe(true);
    expect(detectKingZeroAddress("King Zero is the king of the system")).toBe(false);
    expect(detectKingZeroAddress("What did King Zero build?")).toBe(false);
  });

  it("answers whole-line calls only", () => {
    expect(kingZeroCallTarget("King Zero")).toBe(true);
    expect(kingZeroCallTarget("call King Zero")).toBe(true);
    expect(kingZeroCallTarget("King Zero, report")).toBe(true);
    expect(kingZeroCallTarget("I was talking about King Zero earlier")).toBe(false);
    expect(kingZeroCallTarget("Osiris")).toBe(false);
  });
});
