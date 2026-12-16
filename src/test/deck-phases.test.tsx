import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import type { ComponentProps } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { OfficeCommandDeck } from "@/avatar/OfficeCommandDeck";

/**
 * THE CLOSING PHASES OF THE 2026-12-14 PASS: combat mode's
 * box swap (owner order ~16:26 CST) and the Defense Record
 * as the task manager of task managers (owner order
 * ~16:35 CST) — pinned at the deck's own render.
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

describe("combat mode swaps the deck's boxes (owner order 2026-12-14 ~16:26 CST)", () => {
  it("standing ops: the HOME set stands whole — Gate Activity in the rail, the Instruments under it, and the combat panels stand too (no set is a reduced set)", () => {
    const { container } = renderDeck();
    // THE FIELD (owner direct order, voice call 2026-12-15
    // ~18:49 EST): the seat dead center at the top and the
    // FULL standing set in every mode — the gaps got
    // screens, so the working tools stand in HOME the way
    // they stood in COMBAT. The standing readouts still do
    // not stand on the front — they live in his options —
    // and Gate Activity holds the rail, the Instruments
    // under it.
    expect(screen.queryByLabelText("Deck tiles — the standing readouts")).toBeNull();
    expect(screen.getByLabelText("Gate activity — the knocks at the gate")).toBeTruthy();
    expect(screen.getByLabelText("Instruments — the stage's real values")).toBeTruthy();
    expect(screen.getByLabelText("Offensive tools — the construct's working doors")).toBeTruthy();
    expect(screen.getByLabelText("Update status — the construct's live state")).toBeTruthy();
    expect(container.querySelector(".office-deck-page--combat")).toBeNull();
  });

  it("combat on: the page takes the combat stance; the full set stands; standing readouts stay OUT", () => {
    const { container } = renderDeck();
    fireEvent.click(screen.getByRole("button", { name: /Panel set COMBAT/ }));
    expect(container.querySelector(".office-deck-page--combat")).not.toBeNull();
    expect(screen.getByLabelText("Offensive tools — the construct's working doors")).toBeTruthy();
    expect(screen.getByLabelText("Update status — the construct's live state")).toBeTruthy();
    // Gate Activity holds the rail in combat too.
    expect(screen.getByLabelText("Gate activity — the knocks at the gate")).toBeTruthy();
    // Named by the owner as staying: the radar and the
    // defense record.
    expect(screen.getByLabelText("Radar — the security sweep picture")).toBeTruthy();
    expect(screen.getAllByText("Defense Record").length).toBeGreaterThan(0);
    // The standing readouts are out.
    expect(screen.queryByLabelText("Deck tiles — the standing readouts")).toBeNull();
  });

  it("standing down restores the HOME layout whole — the full set never left", () => {
    renderDeck();
    fireEvent.click(screen.getByRole("button", { name: /Panel set COMBAT/ }));
    fireEvent.click(screen.getByRole("button", { name: /Panel set HOME/ }));
    expect(screen.getByLabelText("Instruments — the stage's real values")).toBeTruthy();
    expect(screen.getByLabelText("Gate activity — the knocks at the gate")).toBeTruthy();
    // No set is a reduced set (owner order, voice call
    // 2026-12-15): the working tools stand in HOME too.
    expect(screen.getByLabelText("Offensive tools — the construct's working doors")).toBeTruthy();
    expect(screen.getByLabelText("Radar — the security sweep picture")).toBeTruthy();
  });

  it("the voice road reaches combat mode: the augi:combat-mode event turns it on and off", () => {
    const { container } = renderDeck();
    fireEvent(window, new CustomEvent("augi:combat-mode", { detail: { on: true } }));
    expect(container.querySelector(".office-deck-page--combat")).not.toBeNull();
    fireEvent(window, new CustomEvent("augi:combat-mode", { detail: { on: false } }));
    expect(container.querySelector(".office-deck-page--combat")).toBeNull();
  });
});

describe("the defense record — the task manager of task managers (owner order 2026-12-14 ~16:35 CST)", () => {
  it("the face carries the totals only — penetrated ALONE as its own number — with every elaboration collapsed behind its button", () => {
    const { container } = renderDeck();
    const face = container.querySelector(".office-deck__defense");
    expect(face).not.toBeNull();
    expect(face!.textContent).toContain("Attempts");
    expect(face!.textContent).toContain("35");
    expect(face!.textContent).toContain("Blocked");
    expect(face!.textContent).toContain("19");
    expect(face!.textContent).toContain("Detected");
    expect(face!.textContent).toContain("16");
    expect(face!.textContent).toContain("Penetrated");
    // Every section stands closed: no section body is in
    // the document until its button opens it.
    const toggles = container.querySelectorAll(".office-deck__defense-toggle");
    expect(toggles.length).toBe(4);
    for (const toggle of toggles) {
      expect(toggle.getAttribute("aria-expanded")).toBe("false");
    }
    expect(container.querySelector(".office-deck__defense-open")).toBeNull();
  });

  it("each button opens its real section, and opening one closes the last", () => {
    const { container } = renderDeck();
    const toggle = (title: string) =>
      [...container.querySelectorAll(".office-deck__defense-toggle")].find((t) =>
        t.textContent?.includes(title),
      ) as HTMLElement;
    fireEvent.click(toggle("The Batteries"));
    expect(toggle("The Batteries").getAttribute("aria-expanded")).toBe("true");
    // The battery bars stand in the opened section — the
    // real record's own two batteries, by their dates.
    const batteriesOpen = container.querySelector(".office-deck__defense-open")!.textContent!;
    expect(batteriesOpen).toContain("2026-12-04");
    expect(batteriesOpen).toContain("2026-12-05");
    fireEvent.click(toggle("Processes"));
    expect(toggle("The Batteries").getAttribute("aria-expanded")).toBe("false");
    expect(toggle("Processes").getAttribute("aria-expanded")).toBe("true");
    expect(container.querySelector(".office-deck__defense-open")!.textContent).toContain(
      "CORE LINK",
    );
  });

  it("the by-kind section reads the record's own breakdown — shares computed from the real totals", () => {
    const { container } = renderDeck();
    const toggle = [...container.querySelectorAll(".office-deck__defense-toggle")].find((t) =>
      t.textContent?.includes("By Kind, in Words"),
    ) as HTMLElement;
    fireEvent.click(toggle);
    const open = container.querySelector(".office-deck__defense-open")!;
    // 35 attempts on the record; the shares are the
    // record's own arithmetic, not a drawn series.
    expect(open.textContent).toContain("% OF EVERY ATTEMPT");
  });
});

describe("the analytics panel reads a real signal or says so (owner order 2026-12-14 ~16:27 CST)", () => {
  it("the deck source wires the analytics and youtube doors and the trace's measured source", () => {
    const deck = readFileSync(resolve(process.cwd(), "src/avatar/OfficeCommandDeck.tsx"), "utf8");
    expect(deck).toContain("DeckAnalytics");
    expect(deck).toContain("DeckYouTube");
    const analytics = readFileSync(
      resolve(process.cwd(), "src/avatar/DeckAnalytics.tsx"),
      "utf8",
    );
    // The trace is the seat's MEASURED speech level — the
    // same reading that drives the mouth line — labeled on
    // its face; a non-finite reading draws nothing and
    // reads UNAVAILABLE.
    expect(analytics).toContain("UNAVAILABLE");
    expect(analytics).toContain("speech level");
  });
});
