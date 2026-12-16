import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import type { ComponentProps } from "react";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { OfficeCommandDeck } from "@/avatar/OfficeCommandDeck";
import {
  KING_ZERO_GREETING,
  detectKingZeroAddress,
  kingZeroCallAnswer,
  kingZeroCallTarget,
  kingZeroSpeakerDirective,
} from "@/avatar/addressee";
import {
  KING_ZERO_IDLE_CLIPS,
  KING_ZERO_STATE_CLIPS,
  KING_ZERO_STILL,
  kingClipFor,
  kingPresenceKind,
} from "@/avatar/kingZeroPresence";
import {
  K30_CYBER_ASSETS,
  K30_CYBER_STILL,
  K30_SPEAKING_SHEET_URLS,
} from "@/avatar/k30CyberPresence";
import { PRESENCE_ASSETS } from "@/avatar/presenceState";
import { edgeVoiceForGod } from "@/avatar/edgeTts.server";
import {
  deckUnlockWordFromSources,
  deckUnlockWordMatches,
  normalizeDeckWord,
} from "@/avatar/deckUnlock.server";
import { cleanerLinkFromEnv, sanitizeFindings } from "@/avatar/cleanerIntel.server";
import { sanitizeLibrary } from "@/avatar/bodyRepairLibrary.server";
import { parseRoomCommand } from "@/avatar/command/roomCommands";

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
const deckSource = readFileSync(resolve(root, "src/avatar/OfficeCommandDeck.tsx"), "utf8");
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

describe("the deck — his landing", () => {
  it("stands the header, the options, and a Settings door by the Event Log", { timeout: 30000 }, () => {
    renderDeck();
    expect(screen.getByText("COMMAND DECK")).toBeTruthy();
    // THE HAMBURGER (owner's layout law, 2026-12-14 ~14:56
    // CST): the options stand behind the three lines now —
    // open the menu to read them.
    fireEvent.click(screen.getByRole("button", { name: /Deck menu/ }));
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

  it("seats the living stage at the center — the seat is the deck's only figure (ruling 2026-12-14)", () => {
    const { container } = renderDeck();
    expect(screen.getByTestId("the-seat")).toBeTruthy();
    // ONE FIGURE (his ruling 2026-12-14 ~06:46 CST): the
    // K30 timed presence that stood over the seat is OFF
    // this page — no presence zone, no circle, no rain
    // canvas of its own, no plate. The seat stands alone.
    expect(screen.queryByText("King Zero · The Center")).toBeNull();
    expect(container.querySelector(".office-deck__presence-zone")).toBeNull();
    expect(container.querySelector(".king-zero-presence")).toBeNull();
    expect(container.querySelector(".king-rain")).toBeNull();
    expect(container.querySelector(".office-deck__plate")).toBeNull();
    // K30 stands once in the deck's text: the phone form's
    // top-center name. The plate that carried it is gone.
    expect(screen.getAllByText("K30").length).toBe(1);
    expect(screen.queryByText(/CENTER CORE/)).toBeNull();
    expect(screen.getByText("The Speaking Seat · K30")).toBeTruthy();
    expect(screen.queryByText(/OSIRIS · MATRIX WINDOW/)).toBeNull();
    // THE SEAT'S BOX STANDS REMOVED (owner order
    // 2026-12-14 ~19:07 EST): the row of doors that stood
    // under the seat's frame — Display & Link, Agamoss
    // Security, Construct Roster, Sentinel Unit, Event
    // Log, Notifications, Settings, Combat Mode, Analytics,
    // YouTube Player — is gone at his word ("none of those
    // options work anymore so we're wasting room"). The
    // doors themselves stand where they always stood: the
    // hamburger menu (the deck's landing test above opens
    // it and reads them), the rails, and the combat
    // panels' working doors. No group stands under the
    // seat now, and the frame takes the reclaimed height.
    expect(screen.queryByText(/The speaking seat stands re-formed by his word/)).toBeNull();
    expect(screen.queryByRole("group", { name: /The seat's box/ })).toBeNull();
    expect(container.querySelector(".office-deck__seat-box")).toBeNull();
    expect(container.querySelector(".office-deck__stage-panel .office-deck__seat-door")).toBeNull();
    // THE MODE LABEL STANDS (his ruling ~10:54 CST): the
    // pill names the current mode from the stance.
    expect(screen.getByText("MODE · NORMAL OPS")).toBeTruthy();
  });

  it("stands the presented roster — the Igbo order with a job each, Agamoss among them, the Egyptian gods unseated (2026-12-14)", () => {
    const { container } = renderDeck();
    // THE ROSTER STANDS IN ITS WINDOW (owner order, voice
    // call 2026-12-15): it left the opening view — open it
    // from the deck menu's Full Roster door to read it.
    fireEvent.click(screen.getByRole("button", { name: /Deck menu/ }));
    fireEvent.click(screen.getByRole("button", { name: /The Full Roster/ }));
    // THE NAME AT THE TOP IS CHUKWU (owner order, voice
    // call 2026-12-14): the generic name that stood first
    // in this roster is gone — Chukwu stands first, above
    // the King and the order, and he is not listed twice.
    const rows = container.querySelectorAll(".office-deck__god");
    expect(rows[0]?.textContent).toContain("Chukwu — Chineke");
    expect(screen.getAllByText("Chukwu — Chineke").length).toBe(1);
    expect(screen.queryByText("God")).toBeNull();
    for (const name of [
      "King Zero",
      "Chukwu — Chineke",
      "Ala",
      "Amadioha",
      "Anyanwu",
      "Idemili",
      "Agwu",
      "Ikenga",
      "The Personal Chi",
      "Ndichie — the Ancestors",
      "Agamoss",
    ]) {
      expect(screen.getAllByText(name).length).toBeGreaterThan(0);
    }
    expect(screen.getByText(/head of security of everything/)).toBeTruthy();
    // The Egyptian presentation is unseated from this roster:
    // their names do not stand here. Their records stand
    // whole in the construct's keeping — unrendered, never
    // deleted.
    for (const unseated of ["Amun-Ra", "Ma'at", "Osiris", "Anubis", "Montu", "Ptah", "Hathor", "Heka"]) {
      expect(screen.queryByText(unseated)).toBeNull();
    }
    expect(screen.queryByText("The Beasts of Order")).toBeNull();
  });

  it("carries the handed values in its tiles — and NO filler tiles", () => {
    renderDeck();
    // The readouts stand in his options now (owner order,
    // voice call 2026-12-15): open them from the menu.
    fireEvent.click(screen.getByRole("button", { name: /Deck menu/ }));
    fireEvent.click(screen.getByRole("button", { name: /Standing Readouts/ }));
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
    expect(screen.getByText(/ALL QUIET — no standing flags/)).toBeTruthy();
    unmount();
    renderDeck({ warnings: ["CORE: NOT CONFIGURED — the home core is not linked from this copy."] });
    expect(screen.getByText(/CORE: NOT CONFIGURED/)).toBeTruthy();
  });

  it("names the Home Link NOT CONNECTED on the map — no feed is faked", () => {
    renderDeck();
    // His Ground stands in his options now (owner order,
    // voice call 2026-12-15): open it from the menu.
    fireEvent.click(screen.getByRole("button", { name: /Deck menu/ }));
    fireEvent.click(screen.getByRole("button", { name: /His Ground/ }));
    expect(screen.getByText("HOME LINK")).toBeTruthy();
    expect(screen.getByText("NOT CONNECTED")).toBeTruthy();
    expect(screen.getByText(/no live reading of the Link reaches this surface/i)).toBeTruthy();
  });

  it("stands the grid-down readiness from the handed legs", () => {
    renderDeck();
    // The readiness stands in his options now (owner
    // order, voice call 2026-12-15 — informational out):
    // open it from the menu; the rows stand whole there.
    fireEvent.click(screen.getByRole("button", { name: /Deck menu/ }));
    fireEvent.click(screen.getByRole("button", { name: /Grid-Down Readiness/ }));
    expect(screen.getAllByText("HOME CORE").length).toBeGreaterThan(0);
    expect(screen.getByText("CLOUD LEGS")).toBeTruthy();
  });
});

describe("god switching — the King's center, visited", () => {
  it("defaults to the King: no god view stands until a god is called", () => {
    renderDeck();
    expect(screen.queryByRole("button", { name: /Return to the King/ })).toBeNull();
  });

  it("clicking a god opens the FOCUS view — the symbol at the centre, the King smaller at its left — and Return lands on the seat (owner order 2026-12-14)", { timeout: 30000 }, () => {
    const { container } = renderDeck();
    // The roster stands in its window now (2026-12-15):
    // open it, then call the figure from its row.
    fireEvent.click(screen.getByRole("button", { name: /Deck menu/ }));
    fireEvent.click(screen.getByRole("button", { name: /The Full Roster/ }));
    fireEvent.click(screen.getByRole("button", { name: /keeper of morality and law/ }));
    // THE FOCUS (owner order, voice call 2026-12-14): the
    // symbol opens in the middle of the screen, its own
    // Matrix behind it — and the way back is the King at
    // its left, his emblem standing there.
    const wayBack = screen.getByRole("button", { name: /Return to the King — his seat/ });
    expect(wayBack).toBeTruthy();
    expect(screen.getByText("The King stands with you")).toBeTruthy();
    expect(screen.getByText("NOTHING ON RECORD")).toBeTruthy();
    expect(container.querySelector(".deity-focus")).toBeTruthy();
    fireEvent.click(wayBack);
    expect(container.querySelector(".deity-focus")).toBeNull();
  });

  it("Agamoss's view carries his form as the King ruled it", () => {
    renderDeck();
    fireEvent.click(screen.getByRole("button", { name: /Deck menu/ }));
    fireEvent.click(screen.getByRole("button", { name: /The Full Roster/ }));
    fireEvent.click(screen.getByRole("button", { name: /King of the serpents/ }));
    expect(screen.getByText(/black-and-white serpent/)).toBeTruthy();
    expect(screen.getByText(/white eyes/)).toBeTruthy();
  });

  it("a figure's view carries the record standing under them", () => {
    renderDeck();
    fireEvent.click(screen.getByRole("button", { name: /Deck menu/ }));
    fireEvent.click(screen.getByRole("button", { name: /The Full Roster/ }));
    fireEvent.click(screen.getByRole("button", { name: /strength of the right hand/ }));
    expect(screen.getByText(/carved as a horned figure/)).toBeTruthy();
    expect(screen.getByText("NOTHING ON RECORD")).toBeTruthy();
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
    expect(directive).toContain("stand as one of the order");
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

describe("pass 2 — the King alive in his circle (rulings 2026-12-11 ~10:48–11:19 CST)", () => {
  it("the kind law follows the seat's pattern — his speaking face answers HIS lines only", () => {
    const base = { avatarState: "IDLE" as const, voiceListening: false, kingSpeaking: false, milestone: false };
    expect(kingPresenceKind(base)).toBe("idle");
    expect(kingPresenceKind({ ...base, voiceListening: true })).toBe("listening");
    expect(kingPresenceKind({ ...base, avatarState: "THINKING" })).toBe("working");
    expect(kingPresenceKind({ ...base, kingSpeaking: true, avatarState: "SPEAKING" })).toBe("speaking");
    // Osiris speaking at his seat is NOT the King speaking:
    // kingSpeaking stands false for another god's line.
    expect(kingPresenceKind({ ...base, avatarState: "SPEAKING" })).toBe("idle");
    expect(kingPresenceKind({ ...base, milestone: true })).toBe("milestone");
  });

  it("THE CYBERNETIC BUILD (correction 2026-12-11 ~11:54 CST): the box figure is K30 on Osiris's road, recolorized — the generated set is out", () => {
    // Every face the box can stand is the variant's own
    // copy under /augie-presence/cyber/ — never the retired
    // generated set, and never the seat's own files (the
    // variant is a copy; the front/gate Osiris stands on
    // his, untouched).
    const faces = [
      KING_ZERO_STILL,
      ...KING_ZERO_IDLE_CLIPS,
      ...Object.values(KING_ZERO_STATE_CLIPS),
      ...Object.values(K30_CYBER_ASSETS).map((asset) => asset.image),
      ...K30_SPEAKING_SHEET_URLS,
    ];
    for (const face of faces) {
      expect(face.startsWith("/augie-presence/cyber/")).toBe(true);
      expect(face).not.toContain("king-zero-presence");
      expect(face.startsWith("/augie-presence/matted/")).toBe(false);
    }
    expect(KING_ZERO_STILL).toBe(K30_CYBER_STILL);
    // The seat's own record: its presented images ride the
    // LIVE set now.
    for (const asset of Object.values(PRESENCE_ASSETS)) {
      // K30 RESTORED (owner order 2026-12-14 ~19:07 EST):
      // the seat's presented figure is the ORIGINAL form
      // again — and THE STRIPE RECOLOR (owner order, voice
      // call 2026-12-15) turned its blue to his people's
      // deep red in the live copies under /seat-live/; the
      // preserved matted originals under
      // /augie-presence/matted/ stand byte-untouched, and
      // the symbol and shadow sets stand whole on disk,
      // unrendered, as the record.
      // THE OWNER'S OWN HEAD (owner order, voice call
      // 2026-12-15): the live copies are now the owner-head
      // set under /seat-live-v3/.
      expect(asset.image).toMatch(/^\/seat-live-v3\/.+\.webp$/);
    }
    // The mode faces retired with the generated set: at
    // rest, one idle face stands in every mode.
    expect(kingClipFor("idle", "battle", 0)).toBe(K30_CYBER_ASSETS.idle.image);
    expect(kingClipFor("idle", "converse", 0)).toBe(K30_CYBER_ASSETS.idle.image);
    expect(kingClipFor("idle", "normal", 0)).toBe(K30_CYBER_ASSETS.idle.image);
    // The asset record stands whole in the construct —
    // and since his ruling of 2026-12-14 the deck renders
    // NONE of it: the timed presence is unmounted from
    // this page, its files untouched.
    const { container } = renderDeck();
    expect(container.querySelector(".king-zero-presence")).toBeNull();
  });

  it("his voice is his own — a neural voice no other god holds", () => {
    expect(edgeVoiceForGod("king-zero")?.voice).toBe("en-US-RogerNeural");
    expect(edgeVoiceForGod("king-zero")?.voice).not.toBe(edgeVoiceForGod("osiris")?.voice);
    expect(edgeVoiceForGod("king-zero")?.voice).not.toBe(edgeVoiceForGod("maat")?.voice);
  });

  it("every god on the roster carries their mark — SYMBOLS, not pictures, for the Alusi (owner order 2026-12-14) — and a Notifications door stands", () => {
    const { container } = renderDeck();
    // The roster stands in its window now (2026-12-15).
    fireEvent.click(screen.getByRole("button", { name: /Deck menu/ }));
    fireEvent.click(screen.getByRole("button", { name: /The Full Roster/ }));
    // The King's emblem and Agamoss's own image render
    // as pictures — two. Chukwu carries a DRAWN symbol
    // now (owner order 2026-12-14: NO PICTURE for him,
    // anywhere, ever — the chalk lines, nzu), and the
    // Alusi and Ikenga (Ala, Amadioha, Anyanwu, Idemili,
    // Agwu, Ikenga) carry their drawn EMBLEMS — seven
    // drawn symbols in the same frames; the generated
    // face portraits stand in the record, unrendered.
    // The presences (the chi, the ndichie) carry neither
    // — no faces are invented for them.
    const imgs = container.querySelectorAll("img.office-deck__god-img");
    expect(imgs.length).toBe(2);
    const emblems = container.querySelectorAll(".office-deck__god-symbol");
    expect(emblems.length).toBe(7);
    for (const id of ["chukwu", "ala", "amadioha", "anyanwu", "idemili", "agwu", "ikenga"]) {
      expect(container.querySelector(`[data-igbo-symbol="${id}"]`)).toBeTruthy();
    }
    expect(screen.getAllByRole("button", { name: /Notifications/ }).length).toBeGreaterThan(0);
  });

  it("LOCKED (the phone form): the seat stands alone — the options do not", () => {
    const { container } = renderDeck({ locked: true });
    expect(screen.getByTestId("the-seat")).toBeTruthy();
    // The one figure is the seat (ruling 2026-12-14): the
    // timed presence stands nowhere on the locked deck.
    expect(screen.queryByText("King Zero · The Center")).toBeNull();
    expect(container.querySelector(".king-zero-presence")).toBeNull();
    expect(container.querySelector(".office-deck__presence-zone")).toBeNull();
    // No instruction note stands on the locked screen
    // (owner order 2026-12-12 ~02:14 CST: "I don't need
    // instructions. Nobody needs to see that.").
    expect(screen.queryByText(/THE DECK IS LOCKED/)).toBeNull();
    expect(screen.queryByRole("button", { name: /This Device/ })).toBeNull();
    expect(screen.queryByRole("button", { name: /Construct Roster/ })).toBeNull();
    expect(screen.queryByText("The System")).toBeNull();
  });

  it("the deck word compares server-side — normalized, and closed with no word standing", () => {
    expect(normalizeDeckWord("  Some   TEST  Phrase ")).toBe("some test phrase");
    expect(deckUnlockWordMatches("some other phrase entirely", "a test word standing in")).toBe(false);
    expect(deckUnlockWordMatches("a test word standing in", "a test word standing in")).toBe(true);
    expect(deckUnlockWordMatches("anything at all", undefined)).toBe(false);
    expect(deckUnlockWordMatches("anything at all", "")).toBe(false);
  });

  it("the deck word is read from the server stores — the Worker binding first, the process env behind it", () => {
    // Dummy values only — the real word never stands in a test.
    const dummy = "test-only-dummy-word";
    // The Worker surface: the binding rides the request's
    // Cloudflare env — the read the first build missed when
    // it looked at process.env alone.
    expect(deckUnlockWordFromSources({ DECK_UNLOCK_WORD: dummy }, {})).toBe(dummy);
    // The binding wins over the process env where both stand.
    expect(
      deckUnlockWordFromSources({ DECK_UNLOCK_WORD: dummy }, { DECK_UNLOCK_WORD: "process value" }),
    ).toBe(dummy);
    // The home core: no request env — the process env answers.
    expect(deckUnlockWordFromSources(undefined, { DECK_UNLOCK_WORD: dummy })).toBe(dummy);
    expect(deckUnlockWordFromSources({}, { DECK_UNLOCK_WORD: dummy })).toBe(dummy);
    // Blank or absent on both surfaces: no word stands —
    // the door reads unconfigured, never an empty key.
    expect(deckUnlockWordFromSources({ DECK_UNLOCK_WORD: "   " }, {})).toBeUndefined();
    expect(deckUnlockWordFromSources({ DECK_UNLOCK_WORD: 42 }, {})).toBeUndefined();
    expect(deckUnlockWordFromSources(undefined, {})).toBeUndefined();
  });
});

describe("cleaner intelligence — the deck side of the road (addition 2026-12-11 ~11:43 CST)", () => {
  it("the surface stands in K30's area — honest empty, doors closed, until findings and the link stand", () => {
    renderDeck({ cleanerIntelRead: true, cleanerFindings: [], cleanerLinkUrl: null });
    // The desk stands in his options now (owner order,
    // voice call 2026-12-15): open it from the menu. The
    // name stands in the menu's door and the window's
    // title — both are the one surface.
    fireEvent.click(screen.getByRole("button", { name: /Deck menu/ }));
    fireEvent.click(screen.getByRole("button", { name: /Cleaner Intelligence/ }));
    expect(screen.getAllByText("Cleaner Intelligence").length).toBeGreaterThan(0);
    expect(screen.getByText(/No findings stand yet/)).toBeTruthy();
    expect(screen.getByText(/The cleaner link is not set yet/)).toBeTruthy();
    expect((screen.getByRole("button", { name: /Copy the Cleaner Link/ }) as HTMLButtonElement).disabled).toBe(true);
    expect((screen.getByRole("button", { name: /Open the Cleaner/ }) as HTMLButtonElement).disabled).toBe(true);
  });

  it("an unread store says so — never a guessed empty", () => {
    renderDeck({ cleanerIntelRead: false });
    fireEvent.click(screen.getByRole("button", { name: /Deck menu/ }));
    fireEvent.click(screen.getByRole("button", { name: /Cleaner Intelligence/ }));
    expect(screen.getByText(/findings store did not answer/)).toBeTruthy();
  });

  it("consented findings stand with the file's name and how the threat got in", () => {
    renderDeck({
      cleanerIntelRead: true,
      cleanerFindings: [
        { at: "2026-12-11T10:00:00Z", fileName: "invoice.pdf.exe", vector: "Email attachment", consent: true },
      ],
      cleanerLinkUrl: "https://example.invalid/cleaner",
    });
    fireEvent.click(screen.getByRole("button", { name: /Deck menu/ }));
    fireEvent.click(screen.getByRole("button", { name: /Cleaner Intelligence/ }));
    expect(screen.getByText("invoice.pdf.exe")).toBeTruthy();
    expect(screen.getByText("Email attachment")).toBeTruthy();
    expect((screen.getByRole("button", { name: /Copy the Cleaner Link/ }) as HTMLButtonElement).disabled).toBe(false);
  });

  it("the sanitizer drops anything without research consent — and anything malformed", () => {
    const kept = sanitizeFindings([
      { at: "t", fileName: "a.exe", vector: "USB drop", consent: true },
      { at: "t", fileName: "b.exe", vector: "Email", consent: false },
      { at: "t", fileName: "c.exe", vector: "Web" },
      { fileName: "", vector: "Web", consent: true },
      "not a record",
      null,
    ]);
    expect(kept).toHaveLength(1);
    expect(kept[0]?.fileName).toBe("a.exe");
    expect(sanitizeFindings("nope")).toEqual([]);
  });

  it("THE PHONE FORM (corrections 2026-12-11 ~11:46 CST): one screen, no header box, K30 at the top", () => {
    const { container } = renderDeck();
    // The phone name element stands in the topbar, reading
    // K30 — CSS shows it only on the phone measure.
    expect(container.querySelector(".office-deck__phone-name")?.textContent?.trim()).toBe("K30");
    // The phone rules stand in the stylesheet: the page is
    // one screen (100dvh, no scroll), the brand header box
    // is removed, and the desktop form is untouched (the
    // rules live inside the phone media query only).
    expect(deckCss).toContain(".office-deck__phone-name");
    const phoneBlock = deckCss.slice(deckCss.lastIndexOf("@media (max-width: 860px)"));
    expect(phoneBlock).toContain("height: 100dvh");
    expect(phoneBlock).toContain("overflow: hidden");
    expect(phoneBlock).toContain(".office-deck__brand");
    expect(phoneBlock).toContain("display: none");
  });

  it("THE UNLOCKED MENU (field fix 2026-12-12): the readouts and the map stand in windows — the doors open them, the close returns to the menu", async () => {
    renderDeck();
    // The doors stand in the menu now (owner's layout law,
    // 2026-12-14 ~14:56 CST — the hamburger carries the
    // window list; the field fix's doors ride it).
    fireEvent.click(screen.getByRole("button", { name: /Deck menu/ }));
    for (const label of [/Deck State/, /His Ground.*in their window/, /Cleaner Intelligence.*in its window/]) {
      expect(screen.getByRole("button", { name: label })).toBeTruthy();
    }
    // No readout window stands until its door is tapped.
    expect(screen.queryByLabelText("Deck State")).toBeNull();
    expect(screen.queryByLabelText("His Ground — Nodes & Links")).toBeNull();
    // The Deck State door opens its window, with the
    // readouts inside it — the state bars that stood over
    // the menu in the field report.
    fireEvent.click(screen.getByRole("button", { name: /Deck State/ }));
    const stateWindow = screen.getByLabelText("Deck State");
    expect(stateWindow.textContent).toContain("FRAME RATE");
    expect(stateWindow.textContent).toContain("RAIN FIELD");
    // Its close returns to the menu. (The window closes
    // through its fade timer — poll for the return
    // instead of holding one fixed wait, so the proof
    // stands under a loaded suite as it does alone.)
    fireEvent.click(screen.getByRole("button", { name: "Close Deck State" }));
    for (let i = 0; i < 50 && screen.queryByLabelText("Deck State"); i++) {
      await new Promise((r) => setTimeout(r, 100));
    }
    expect(screen.queryByLabelText("Deck State")).toBeNull();
    // The His Ground door opens the map in its window —
    // the menu opens again for the next door.
    fireEvent.click(screen.getByRole("button", { name: /Deck menu/ }));
    fireEvent.click(screen.getByRole("button", { name: /His Ground.*in their window/ }));
    const groundWindow = screen.getByLabelText("His Ground — Nodes & Links");
    expect(groundWindow.textContent).toContain("HOME CORE");
    expect(groundWindow.querySelector(".office-deck__map")).toBeTruthy();
    // The phone rules stand in the stylesheet: the menu
    // column scrolls alone, and the in-flow readout
    // sections stand down inside the phone measure only.
    const phoneBlock = deckCss.slice(deckCss.lastIndexOf("@media (max-width: 860px)"));
    expect(phoneBlock).toContain(".office-deck__col--left");
    expect(phoneBlock).toContain("overflow-y: auto");
    expect(phoneBlock).toContain(".office-deck__instruments");
  }, 30000);

  it("ONE FIGURE — THE SEAT (owner order 2026-12-14 ~06:46 CST): the timed presence renders nowhere on the deck; the seat stands whole on both forms", () => {
    // His word, reversing the phone ruling of 2026-12-12:
    // "get rid of the one that says K30 and use the one on
    // the bottom, the one that actually moves and speaks."
    // The markup itself carries the removal — the deck no
    // longer renders the presence component or its zone,
    // on any form, in any state. The component and its
    // files stand in the construct, undeleted.
    expect(deckSource).not.toContain("<KingZeroPresence");
    expect(deckSource).not.toContain("office-deck__presence-zone");
    expect(deckSource).not.toContain("<KingRain");
    // No rule anywhere in the deck's dress stands the seat
    // down: his center, his icon row's keys, and his voice
    // cluster all stand on this page as on his own.
    expect(deckCss).not.toMatch(/\.stage-osiris-center\s*\{\s*display:\s*none/);
    expect(deckCss).not.toMatch(/\.stage-top-bar__button\s*\{\s*display:\s*none/);
    expect(deckCss).not.toMatch(/\.voice-cluster[^{]*\{\s*display:\s*none/);
    // The phone section carries the standing: the seat's
    // panel at the grid's whole height, his center in the
    // top zone, and the menu as the fixed sheet between
    // the figure zone and the bar.
    const section = deckCss.slice(
      deckCss.indexOf("ONE FIGURE — THE SEAT"),
      deckCss.indexOf("THE PHONE FORM (owner corrections"),
    );
    expect(section).toContain(
      ".office-deck__grid:not(.office-deck__grid--locked) .office-deck__stage-panel",
    );
    expect(section).toContain("order: 1");
    expect(section).toContain(".stage-osiris-center");
    expect(section).toContain("top: 22%");
    expect(section).toContain(
      ".office-deck__grid:not(.office-deck__grid--locked) .office-deck__col--left",
    );
    expect(section).toContain("position: absolute");
    expect(section).toContain("top: 38dvh");
    expect(section).toContain("bottom: 188px");
    expect(section).toContain(".office-deck__col--left .office-deck__note");
    // The section's rules stand inside the phone measure —
    // the desktop form is untouched by them.
    expect(section.indexOf("@media (max-width: 860px)")).toBeGreaterThan(-1);
    expect(section.indexOf("@media (max-width: 860px)")).toBeLessThan(
      section.indexOf(".office-deck__grid:not(.office-deck__grid--locked) .office-deck__col--left"),
    );
  });

  it("THE CONSOLE (owner standard 2026-12-14 ~06:48 CST): the desktop frame is locked — scrolling lives inside panels only", () => {
    // The frame never scrolls, on any form.
    const pageRule = deckCss.slice(deckCss.indexOf(".office-deck-page {"));
    expect(pageRule.slice(0, pageRule.indexOf("}"))).toContain("overflow: hidden");
    // The desktop console section carries the rest of the
    // law: the pinned flex frame, the rails' panels
    // scrolling inside themselves, the seat's frame
    // flexing in a center column that carries nothing else.
    const section = deckCss.slice(
      deckCss.indexOf("THE CONSOLE (owner standard"),
      deckCss.indexOf("FIX #3: THE BLUE WINDOW DRESS"),
    );
    expect(section).toContain("@media (min-width: 861px)");
    expect(section).toContain(".office-deck__grid");
    expect(section).toContain("min-height: 0");
    expect(section).toContain(".office-deck__col--left .office-deck__panel");
    expect(section).toContain(".office-deck__col--right .office-deck__panel");
    expect(section).toContain("overflow-y: auto");
    expect(section).toContain(".office-deck__stage-frame");
    expect(section).toContain(".office-deck__instruments .office-deck__panel");
    // GATE ACTIVITY STANDS IN THE LEFT RAIL in the markup
    // (owner order, voice call 2026-12-15) — the center
    // column carries the seat alone. THE RAIL'S OLD
    // TENANTS STAND DOWN: the Standing Readouts and the
    // Cleaner desk left the rail for his options, and the
    // library panels and the Link Monitor stand behind
    // the menu's doors — their bodies live in their boxes.
    const leftCol = deckSource.slice(
      deckSource.indexOf("office-deck__col--left"),
      deckSource.indexOf("office-deck__col--center"),
    );
    expect(leftCol).toContain('aria-label="Gate activity — the knocks at the gate"');
    expect(leftCol).not.toContain("office-deck__panel--cleaner");
    expect(leftCol).not.toContain('aria-label="Deck tiles — the standing readouts"');
    expect(leftCol).not.toContain("office-deck__panel--library");
    expect(leftCol).not.toContain("office-deck__panel--shelf");
    expect(leftCol).not.toContain('aria-label="Cleaner Link Monitor — the device cleaner link program"');
    expect(deckSource).toContain('"body-repair": { title: "Body Repair Library"');
    expect(deckSource).toContain('"link-monitor": { title: "Cleaner Link Monitor"');
    expect(deckSource).toContain('shelf: { title: "The Study Shelf"');
    const centerCol = deckSource.slice(
      deckSource.indexOf("office-deck__col--center"),
      deckSource.indexOf("office-deck__col--right"),
    );
    expect(centerCol).toContain("office-deck__stage-panel");
    expect(centerCol).not.toContain("office-deck__panel--cleaner");
    expect(centerCol).not.toContain("office-deck__panel--library");
  });

  it("FULL WIDTH, ONE SCREEN, THE RADAR STANDS WHOLE WITH ITS NUMBERS (owner orders, voice call 2026-12-14; the fixed console finished ~12:03 CST): no caps, no page scroll — panels pinned, scrolling only inside panels, the disc with its readings and numbers", () => {
    // No block of the deck stands capped at the old
    // 1560px — the deck takes the whole page on the PC,
    // edge to edge, no dead gaps at either side. (The
    // caps bound only above 1560px; the phone form never
    // felt them and does not feel their removal.)
    expect(deckCss).not.toContain("max-width: 1560px");
    const section = deckCss.slice(
      deckCss.indexOf("THE CONSOLE (owner standard"),
      deckCss.indexOf("FIX #3: THE BLUE WINDOW DRESS"),
    );
    // THE FIXED CONSOLE (his word ~12:03 CST, from his own
    // screen — superseding the same-morning FULL HEIGHT
    // page-scroll standing): the page itself NEVER scrolls
    // (overflow: hidden on the page rule); the scroll lives
    // inside the panels alone (overflow-y: auto stands on
    // the rails' panels, the roster's list, and the
    // instruments column's panels — never on the page).
    expect(section).toContain("overflow: hidden");
    expect(section).toContain(".office-deck__main");
    expect(section).toContain(".office-deck__radar-flex");
    const pageRule = section.slice(
      section.indexOf(".office-deck-page {"),
      section.indexOf(".office-deck__topbar {"),
    );
    expect(pageRule).toContain("overflow: hidden");
    expect(pageRule).not.toContain("overflow-y: auto");
    // The radar panel lays the disc with its readings,
    // with the Gate Log door in the same column.
    expect(deckSource).toContain("office-deck__radar-flex");
    expect(deckSource).toContain("office-deck__radar-side");
    expect(deckSource).toContain("{radarDisc}");
    expect(deckSource).toContain("{radarReadings}");
    const { container } = renderDeck();
    const panel = container.querySelector('[aria-label="Radar — the security sweep picture"]');
    expect(panel?.querySelector(".office-deck__radar")).toBeTruthy();
    expect(panel?.querySelector(".office-deck__radar-flex")).toBeTruthy();
    expect(panel?.textContent).toContain("ALL QUIET — no standing flags on this stage.");
    // THE RADAR CARRIES NUMBERS (his word, the same call):
    // the purpose is stated on the panel, and the numbers
    // are the panel's real readings — the contacts are the
    // standing warnings (none stand in this render), the
    // core link word is the stage's own, the sweep period
    // is the disc's own CSS measure. No invented numbers.
    expect(panel?.textContent).toContain("THE SWEEP PICTURE, IN NUMBERS");
    expect(panel?.textContent).toContain("Contacts");
    expect(panel?.textContent).toContain("Sensors live");
    expect(panel?.textContent).toContain("Core link");
    expect(panel?.textContent).toContain("5.0s per turn");
    expect(panel?.querySelector(".office-deck__radar-nums")).toBeTruthy();
    // THE DEFENSE RECORD STANDS FIRST IN THE BAND (his
    // word ~12:03 CST: statistics and charts, hack events
    // first) — the numbers are the tree's own standing
    // record (DEFENSE_RECORD: the 2026-12-04 battery, 6
    // attempts; the 2026-12-05 Pressure Test, 29; 35 in
    // all, 19 blocked, 16 detected, 0 penetrated), drawn
    // as bars from those same entries, never invented.
    const defense = container.querySelector(
      '[aria-label="Defense record — the hack attempts, in numbers"]',
    );
    expect(defense).toBeTruthy();
    expect(defense?.textContent).toContain("HACK EVENTS FIRST");
    // THE TASK-MANAGER FACE (owner order 2026-12-14 ~16:35
    // CST): the panel's standing face carries the totals
    // only; the batteries and their drill stand BEHIND the
    // section buttons, collapsed by default. Open The
    // Batteries and the record's own lines stand — the
    // same entries, never invented.
    expect(defense?.textContent).toContain("Attempts");
    expect(defense?.textContent).toContain("35");
    expect(defense?.textContent).toContain("THE DETAIL STANDS BEHIND THE BUTTONS");
    expect(defense?.querySelector(".office-deck__defense-open")).toBeNull();
    const batteriesToggle = [...defense!.querySelectorAll(".office-deck__defense-toggle")].find(
      (t) => t.textContent?.includes("The Batteries"),
    ) as HTMLElement;
    fireEvent.click(batteriesToggle);
    const firstBattery = defense?.querySelector(
      ".office-deck__bar-row--door",
    ) as HTMLElement;
    fireEvent.click(firstBattery);
    expect(defense?.textContent).toContain("2026-12-04 — Red-team battery: 6 attempts, 3 blocked, 3 detected, 0 penetrated.");
    const secondBattery = defense?.querySelectorAll(
      ".office-deck__bar-row--door",
    )[1] as HTMLElement;
    fireEvent.click(secondBattery);
    expect(defense?.textContent).toContain("2026-12-05 — Pressure Test: 29 attempts, 16 blocked, 13 detected, 0 penetrated.");
    expect(defense?.querySelectorAll(".office-deck__bar-row").length).toBe(5);
    // THE FIELD (owner direct order, voice call 2026-12-15
    // ~18:49 EST): the seat dead center at the top, the
    // full set around and below it. The Instruments stand
    // in the left rail under Gate Activity — up where he
    // can see them (his order of the same day) — and the
    // Defense Record stands in the below rows, its numbers
    // whole, as the assertions above read them.
    const rail = container.querySelector(".office-deck__col--left");
    const railPanels = Array.from(rail!.querySelectorAll(".office-deck__panel")).map((el) =>
      el.getAttribute("aria-label"),
    );
    expect(railPanels[0]).toContain("Gate activity");
    expect(railPanels[1]).toContain("Instruments");
    const below = container.querySelector(".office-deck__below");
    const belowPanels = Array.from(below!.querySelectorAll(".office-deck__panel")).map((el) =>
      el.getAttribute("aria-label"),
    );
    expect(belowPanels).toContain("Defense record — the hack attempts, in numbers");
  });

  it("THE BODY REPAIR LIBRARY (addition 2026-12-11 ~11:57 CST): the truth law is enforced at the read — proven and theory never mix", () => {
    const { proven, theory } = sanitizeLibrary([
      { area: "Cell Regeneration", title: "A", summary: "s", source: "Journal One", status: "proven" },
      { area: "Nanomedicine", title: "B", summary: "s", source: "Journal Two", status: "theory" },
      // No status — dropped whole, never guessed into proven.
      { area: "DNA", title: "C", summary: "s", source: "Journal Three" },
      // A status that is neither — dropped.
      { area: "DNA", title: "D", summary: "s", source: "Journal Four", status: "published" },
      // No named source — dropped: sources stand on every entry.
      { area: "DNA", title: "E", summary: "s", status: "proven" },
      "not a record",
      null,
    ]);
    expect(proven.map((e) => e.title)).toEqual(["A"]);
    expect(theory.map((e) => e.title)).toEqual(["B"]);
    expect(sanitizeLibrary("nope")).toEqual({ proven: [], theory: [] });
  });

  it("his word opens the body repair library — and the plain library keeps its own room", () => {
    expect(parseRoomCommand("open the body repair library")).toBe("body-repair-library");
    expect(parseRoomCommand("body repair")).toBe("body-repair-library");
    expect(parseRoomCommand("open body repair")).toBe("body-repair-library");
    expect(parseRoomCommand("library")).toBe("library");
    expect(parseRoomCommand("open the library")).toBe("library");
  });

  it("the deck panel stands with the read's counts — theory named as theory, never as fact", () => {
    // THE LIBRARY STANDS TWOFOLD (owner orders, voice
    // call 2026-12-15): on the front in the field — the
    // full set stands in every mode — and in its window
    // behind the deck menu's Body Repair Library door.
    // The counts stand in the window; the click takes the
    // menu's door by its own class, since the standing
    // panel's OPEN door carries the library's name too.
    const { container } = renderDeck({ bodyRepairRead: true, bodyRepairProven: 2, bodyRepairTheory: 1 });
    fireEvent.click(screen.getByRole("button", { name: /Deck menu/ }));
    fireEvent.click(
      screen
        .getAllByRole("button", { name: /Body Repair Library/ })
        .find((el) => el.classList.contains("office-deck__opt--window-door")) as HTMLElement,
    );
    const win = container.querySelector(".office-deck__stage-window") as HTMLElement;
    expect(win).toBeTruthy();
    expect(within(win).getByText(/2 proven entries stand/)).toBeTruthy();
    expect(within(win).getByText(/labeled THEORY/)).toBeTruthy();
    expect(within(win).getByRole("button", { name: /Open the Library/ })).toBeTruthy();
  });

  it("an unread library store says so on the deck panel — never a guessed empty", () => {
    const { container } = renderDeck({ bodyRepairRead: false });
    fireEvent.click(screen.getByRole("button", { name: /Deck menu/ }));
    fireEvent.click(
      screen
        .getAllByRole("button", { name: /Body Repair Library/ })
        .find((el) => el.classList.contains("office-deck__opt--window-door")) as HTMLElement,
    );
    const win = container.querySelector(".office-deck__stage-window") as HTMLElement;
    expect(win).toBeTruthy();
    expect(within(win).getByText(/library store did not answer/)).toBeTruthy();
  });

  it("the cleaner link comes from the server store only — http(s) or nothing", () => {
    expect(cleanerLinkFromEnv({})).toBeNull();
    expect(cleanerLinkFromEnv({ CLEANER_LINK_URL: "not a url" })).toBeNull();
    expect(cleanerLinkFromEnv({ CLEANER_LINK_URL: "ftp://x.invalid/c" })).toBeNull();
    expect(cleanerLinkFromEnv({ CLEANER_LINK_URL: "https://example.invalid/cleaner" })).toBe(
      "https://example.invalid/cleaner",
    );
  });
});

describe("the layout law (owner order 2026-12-14 ~14:56 CST)", () => {
  it("the window list stands behind the hamburger — no options panel in the grid", { timeout: 30000 }, () => {
    const { container } = renderDeck();
    expect(container.querySelector('[aria-label="Deck options"]')).toBeNull();
    // The options list itself stands nowhere on the front:
    // no window door of the menu's stands before the
    // hamburger is pressed. (Panels carry their own inline
    // doors on the front — the Notifications box's door,
    // the Update Status panel's working doors — owner
    // order 2026-12-15; they are the panels' doors, not
    // the options list.)
    expect(container.querySelector(".office-deck__opt--window-door")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: /Deck menu/ }));
    for (const label of ["This Device", "Display & Link", "Agamoss Security", "Construct Roster", "Sentinel Unit", "Event Log", "Notifications", "Settings"]) {
      expect(screen.getAllByRole("button", { name: new RegExp(label) }).length).toBeGreaterThan(0);
    }
  });

  it("a panel opens big inside the stage; minimize folds it to its chip; close returns the grid untouched", { timeout: 30000 }, () => {
    const { container } = renderDeck();
    const page = container.querySelector(".office-deck-page") as HTMLElement;
    expect(page.className).not.toContain("office-deck-page--aside");
    fireEvent.click(screen.getByRole("button", { name: "Open Defense Record big" }));
    const win = container.querySelector(".office-deck__stage-window") as HTMLElement;
    expect(win).toBeTruthy();
    // The opened box carries the task-manager face (owner
    // order 2026-12-14 ~16:35 CST): the totals on its face,
    // the detail behind its buttons.
    expect(win.textContent).toContain("Attempts");
    expect(win.textContent).toContain("35");
    expect(win.textContent).toContain("Penetrated");
    // The seat steps aside while the box stands.
    expect(page.className).toContain("office-deck-page--aside");
    // Minimize folds it to the chip; the chip reopens it whole.
    fireEvent.click(screen.getByRole("button", { name: "Minimize Defense Record" }));
    expect(container.querySelector(".office-deck__stage-window")).toBeNull();
    const chip = screen.getByRole("button", { name: /minimized/ });
    fireEvent.click(chip);
    expect(container.querySelector(".office-deck__stage-window")).toBeTruthy();
    // Close returns everything: no window, no aside.
    fireEvent.click(screen.getByRole("button", { name: "Close Defense Record" }));
    expect(container.querySelector(".office-deck__stage-window")).toBeNull();
    expect(page.className).not.toContain("office-deck-page--aside");
  });
});
