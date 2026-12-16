import type { ComponentProps } from "react";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { OfficeCommandDeck } from "@/avatar/OfficeCommandDeck";
import { SUBMISSION_GROUPS, SUBMISSION_MONEY_LINES } from "@/avatar/submissions";

/**
 * THE SUBMISSIONS SECTION (owner order, voice call
 * 2026-12-15: beside the Magazine & Books shelf, the
 * record of the work filed with the challenge boards,
 * so he can pull it up and read it in the deck when a
 * board asks him about an entry). One door in the deck
 * menu, one box, and inside it the record of 2026-12-15
 * whole: every entry with its status, its check link
 * shown as a plain readable address, its deadline, and
 * the money table with its honesty line standing.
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

describe("Submissions section", () => {
  it("the record carries every group and entry of 2026-12-15", () => {
    expect(SUBMISSION_GROUPS.map((g) => g.title)).toEqual([
      "Submitted, live now",
      "Joined, entry work under way",
      "Built, not yet filed",
      "Closed doors, nothing filed",
    ]);
    const names = SUBMISSION_GROUPS.flatMap((g) => g.entries.map((e) => e.name));
    expect(names).toHaveLength(11);
    expect(names[0]).toContain("Elkem");
    expect(SUBMISSION_MONEY_LINES[1]).toContain("$3,299,999");
    expect(SUBMISSION_MONEY_LINES[2]).toContain("not a promise of a single check");
  });

  it("the menu door opens the window, and the record stands inside it whole", { timeout: 30000 }, () => {
    const { container } = renderDeck();
    fireEvent.click(screen.getByRole("button", { name: /Deck menu/ }));
    fireEvent.click(screen.getByRole("button", { name: /Submissions/ }));
    const win = container.querySelector(".office-deck__stage-window");
    expect(win?.getAttribute("aria-label")).toBe("Submissions");
    const dialog = screen.getByRole("dialog", { name: /Submissions/ });
    expect(within(dialog).getByText(/submission ID 145066/)).toBeTruthy();
    expect(within(dialog).getByText(/\$3,299,999/)).toBeTruthy();
    const lunar = within(dialog).getByRole("link", {
      name: /crowdplat\.com\/challenge\/lunar-grounding-challenge/,
    });
    expect(lunar.getAttribute("href")).toBe(
      "https://work.crowdplat.com/challenge/lunar-grounding-challenge#submissions",
    );
  });
});
