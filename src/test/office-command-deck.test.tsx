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
    const { container } = renderDeck();
    expect(screen.getByTestId("the-seat")).toBeTruthy();
    expect(screen.getByText("King Zero · The Center")).toBeTruthy();
    // THE PLATE (his ruling 2026-12-11 ~11:09 CST): K30
    // and the time — no "THE KING · CENTER CORE" line, no
    // outline box around it.
    // K30 stands twice on the deck: the plate under his
    // circle, and the phone form's top-center name.
    expect(screen.getAllByText("K30").length).toBe(2);
    expect(screen.queryByText(/CENTER CORE/)).toBeNull();
    expect(screen.getByText("Osiris · The Speaking Seat")).toBeTruthy();
    expect(screen.queryByText(/OSIRIS · MATRIX WINDOW/)).toBeNull();
    expect(screen.getByText(/Osiris holds the speaking seat at his post/)).toBeTruthy();
    // THE MODE LABEL STANDS (his ruling ~10:54 CST): the
    // pill names the current mode from the stance.
    expect(screen.getByText("MODE · NORMAL OPS")).toBeTruthy();
    // THE KING'S FIGURE STANDS IN HIS CIRCLE — his still
    // beneath his clips, the presence component mounted.
    expect(container.querySelector(".king-zero-presence")).toBeTruthy();
    expect(container.querySelector(".king-rain")).toBeTruthy();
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
    expect(screen.queryByRole("button", { name: /Return to the King/ })).toBeNull();
  });

  it("clicking a god opens their view — the King smaller at its left — and Return lands on the King", () => {
    renderDeck();
    fireEvent.click(screen.getByRole("button", { name: /Judge of the dead/ }));
    // THE WAY BACK (ruling 2026-12-11 ~11:27 CST): his own
    // seat is the return control — one button, labeled
    // with his seat name K30.
    const wayBack = screen.getByRole("button", { name: /Return to the King — his seat, K30/ });
    expect(wayBack).toBeTruthy();
    expect(screen.getByText("The King stands with you")).toBeTruthy();
    expect(screen.getByText("NOTHING ON RECORD")).toBeTruthy();
    fireEvent.click(wayBack);
    expect(screen.queryByRole("button", { name: /Return to the King/ })).toBeNull();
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
    // The seat's own record stands exactly as it was —
    // Osiris's assets are his, on his paths.
    for (const asset of Object.values(PRESENCE_ASSETS)) {
      expect(asset.image.startsWith("/augie-presence/matted/")).toBe(true);
    }
    // The mode faces retired with the generated set: at
    // rest, one idle face stands in every mode.
    expect(kingClipFor("idle", "battle", 0)).toBe(K30_CYBER_ASSETS.idle.image);
    expect(kingClipFor("idle", "converse", 0)).toBe(K30_CYBER_ASSETS.idle.image);
    expect(kingClipFor("idle", "normal", 0)).toBe(K30_CYBER_ASSETS.idle.image);
    // The rendered figure names K30 — never Osiris.
    const { container } = renderDeck();
    const figure = container.querySelector(".king-zero-presence");
    expect(figure?.getAttribute("aria-label")).toContain("K30");
    expect(figure?.getAttribute("aria-label")).not.toContain("Osiris");
    const img = figure?.querySelector("img");
    expect(img?.getAttribute("src")).toBe(K30_CYBER_ASSETS.idle.image);
  });

  it("his voice is his own — a neural voice no other god holds", () => {
    expect(edgeVoiceForGod("king-zero")?.voice).toBe("en-US-RogerNeural");
    expect(edgeVoiceForGod("king-zero")?.voice).not.toBe(edgeVoiceForGod("osiris")?.voice);
    expect(edgeVoiceForGod("king-zero")?.voice).not.toBe(edgeVoiceForGod("maat")?.voice);
  });

  it("every god on the roster carries their PICTURE — and a Notifications door stands", () => {
    const { container } = renderDeck();
    const imgs = container.querySelectorAll(".office-deck__god-img");
    // King Zero, Amun-Ra, Ma'at, Osiris, Anubis, Montu,
    // Agamoss, Ptah, Hathor, Heka — ten pictures; God's
    // row carries none (no portrait of Him stands in any
    // record), and the beasts carry their record portraits.
    expect(imgs.length).toBeGreaterThanOrEqual(10);
    expect(screen.getAllByRole("button", { name: /Notifications/ }).length).toBeGreaterThan(0);
  });

  it("LOCKED (the phone form): the presence and the seat stand — the options do not", () => {
    renderDeck({ locked: true });
    expect(screen.getByText("King Zero · The Center")).toBeTruthy();
    expect(screen.getByTestId("the-seat")).toBeTruthy();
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
    // The name stands twice since the phone window doors
    // (2026-12-12): the panel's heading and the menu's
    // door to the same surface. Both are the one surface.
    expect(screen.getAllByText("Cleaner Intelligence").length).toBeGreaterThan(0);
    expect(screen.getByText(/No findings stand yet/)).toBeTruthy();
    expect(screen.getByText(/The cleaner link is not set yet/)).toBeTruthy();
    expect((screen.getByRole("button", { name: /Copy the Cleaner Link/ }) as HTMLButtonElement).disabled).toBe(true);
    expect((screen.getByRole("button", { name: /Open the Cleaner/ }) as HTMLButtonElement).disabled).toBe(true);
  });

  it("an unread store says so — never a guessed empty", () => {
    renderDeck({ cleanerIntelRead: false });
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
    // The doors stand in the options list.
    for (const label of ["Deck State", "His Ground", "Cleaner Intelligence"]) {
      expect(screen.getByRole("button", { name: new RegExp(label) })).toBeTruthy();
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
    // The His Ground door opens the map in its window.
    fireEvent.click(screen.getByRole("button", { name: /His Ground/ }));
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

  it("ONE FIGURE ON THE DECK (owner order 2026-12-12 ~09:39 CST): the seat stage stands down on the phone deck — the King stands alone, the bar at the foot", () => {
    // His screenshot of the unlocked deck carried TWO
    // figures again — the King at the top and the seat
    // stage stood up under him by the unlocked-menu pass.
    // His word: "Get rid of one keep one there... We only
    // need one AI there." The phone-only section of the
    // stylesheet carries the standing: the seat's center,
    // his icon row's keys, and the voice cluster stand
    // down in both states; the unlocked column re-orders
    // to King, menu, bar; the explainer note stands down.
    const section = deckCss.slice(
      deckCss.indexOf("ONE FIGURE ON THE DECK"),
      deckCss.indexOf("THE PHONE FORM (owner corrections"),
    );
    expect(section).toContain(".office-deck-page .avatar-stage .stage-osiris-center");
    expect(section).toContain(".office-deck-page .avatar-stage .stage-top-bar__button");
    expect(section).toContain(".office-deck-page .avatar-stage .voice-cluster__show");
    expect(section).toContain(".office-deck__col--left .office-deck__note");
    expect(section).toContain(
      ".office-deck__grid:not(.office-deck__grid--locked) .office-deck__col--left",
    );
    expect(section).toContain("order: 2");
    expect(section).toContain(
      ".office-deck__grid:not(.office-deck__grid--locked) .office-deck__stage-panel",
    );
    expect(section).toContain("order: 3");
    expect(section).toContain(
      ".office-deck__grid:not(.office-deck__grid--locked) .office-deck__stage-frame",
    );
    expect(section).toContain("height: 76px");
    // The section's rules stand inside the phone measure —
    // the desktop form is untouched by them.
    expect(section.indexOf("@media (max-width: 860px)")).toBeGreaterThan(-1);
    expect(section.indexOf("@media (max-width: 860px)")).toBeLessThan(
      section.indexOf(".office-deck-page .avatar-stage .stage-osiris-center"),
    );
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
    renderDeck({ bodyRepairRead: true, bodyRepairProven: 2, bodyRepairTheory: 1 });
    expect(screen.getByText("Body Repair Library")).toBeTruthy();
    expect(screen.getByText(/2 proven entries stand/)).toBeTruthy();
    expect(screen.getByText(/labeled THEORY/)).toBeTruthy();
    expect(screen.getByRole("button", { name: /Open the Library/ })).toBeTruthy();
  });

  it("an unread library store says so on the deck panel — never a guessed empty", () => {
    renderDeck({ bodyRepairRead: false });
    expect(screen.getByText("Body Repair Library")).toBeTruthy();
    expect(screen.getByText(/library store did not answer/)).toBeTruthy();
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
