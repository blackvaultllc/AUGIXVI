import type { ComponentProps } from "react";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { OfficeCommandDeck } from "@/avatar/OfficeCommandDeck";
import { PUBLICATIONS } from "@/avatar/publications";

/**
 * THE MAGAZINE & BOOKS SHELF (owner order, voice call
 * 2026-12-15: "Save that magazine. Add it to my construct
 * so I can check on my magazine and books. Make sure you
 * make a section for that."). The section stands behind
 * the deck menu like the Study Shelf: one door, one box,
 * and inside it every publication on the record with a
 * door that opens the file itself. Nothing is listed
 * that does not stand in public/publications/.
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
    kingAvatarState: "IDLE",
    kingVoiceListening: false,
    kingSpeaking: false,
    kingMode: "normal",
    locked: false,
    children: <div data-testid="the-seat">THE LIVING SEAT</div>,
    ...overrides,
  };
  return render(<OfficeCommandDeck {...props} />);
}

afterEach(() => cleanup());

describe("Magazine & Books", () => {
  it("the record names the magazine that stands on disk", () => {
    expect(PUBLICATIONS).toHaveLength(1);
    const mag = PUBLICATIONS[0];
    if (!mag) throw new Error("the publications record stands empty");
    expect(mag.title).toBe("K Talk Magazine");
    expect(mag.file).toBe("/publications/k-talk-magazine-issue-01.pdf");
    expect(mag.pages).toBe(10);
  });

  it("the menu door opens the shelf window, and the magazine's door opens its file", { timeout: 30000 }, () => {
    const { container } = renderDeck();
    fireEvent.click(screen.getByRole("button", { name: /Deck menu/ }));
    fireEvent.click(screen.getByRole("button", { name: /Magazine & Books/ }));
    const win = container.querySelector(".office-deck__stage-window");
    expect(win?.getAttribute("aria-label")).toBe("Magazine & Books");
    const dialog = screen.getByRole("dialog", { name: /Magazine & Books/ });
    expect(within(dialog).getByText(/K Talk Magazine/)).toBeTruthy();
    const door = within(dialog).getByRole("link", { name: /K Talk Magazine/ });
    expect(door.getAttribute("href")).toBe("/publications/k-talk-magazine-issue-01.pdf");
  });
});
