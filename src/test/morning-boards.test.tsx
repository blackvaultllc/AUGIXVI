import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import type { ComponentProps } from "react";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { OfficeCommandDeck } from "@/avatar/OfficeCommandDeck";
import type { GridWallView } from "@/avatar/grid/grid.server";
import {
  shapeHackReports,
  shapeLocalCheck,
  shapeSystemsBoard,
  type SystemsBoardExtras,
} from "@/avatar/morningBoards";

/**
 * THE MORNING BOARDS (owner order, voice call 2026-12-15
 * ~08:15 CST; the login order made exact in the same call):
 * the first things on his eyes at login are (1) the Hack
 * Reports, (2) the Local Hacking Check, (3) Systems All
 * Running — above the defense and offense charts. The
 * roster, the Study Shelf, the Body Repair Library, and
 * the Cleaner Link Monitor stand in his options behind the
 * deck menu. On the phone the K30 dock chip and the
 * Agamoss strip stand down entirely. Every light on the
 * readiness board tells the truth: no fake green.
 */

const root = process.cwd();
const deckCss = readFileSync(resolve(root, "src/avatar/office-command-deck.css"), "utf8");
const fixCss = readFileSync(resolve(root, "src/avatar/stage-fix-round.css"), "utf8");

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

function fixtureView(overrides: Record<string, unknown> = {}): GridWallView {
  const base = {
    authorized: true,
    available: true,
    sources: [
      { id: "ble-1", label: "Bluetooth presence", kind: "local", state: "fresh", words: "Reporting — the last sweep stands 20 seconds old", lastSeenMs: Date.now() },
      { id: "net-1", label: "Network watch", kind: "local", state: "fresh", words: "Reporting — the last sweep stands 40 seconds old", lastSeenMs: Date.now() },
      { id: "sector-watch", label: "Sector Watch", kind: "local", state: "fresh", words: "The camera record stands current", lastSeenMs: Date.now() },
      { id: "gate-log", label: "Gate log", kind: "local", state: "fresh", words: "The gate record stands current", lastSeenMs: Date.now() },
    ],
    ble: { devices: [] },
    wifi: { monitorPresent: false, words: "No monitor-mode adapter is fitted" },
    net: { inventory: [], dhcpServers: ["192.168.1.1"], gateway: "192.168.1.1", lastSeenMs: Date.now() },
    incidents: [],
    alerts: [],
    alertChannel: { configured: false, words: "" },
    killSwitch: { engaged: false, atMs: null },
    chain: { count: 21, lastVerify: { atMs: Date.now(), ok: true, breakSeq: null } },
    agents: [
      { id: "agamoss", name: "Agamoss", departmentLabel: "Security", mark: "AI AGENT", runs: "standing", cadenceWords: "always", state: "running", stateWords: "RUNNING — its last work stands 1 minute old" },
      { id: "nnwale", name: "Nnwale", departmentLabel: "Systems", mark: "AI AGENT", runs: "monthly", cadenceWords: "monthly", state: "waiting", stateWords: "WAITING — its next round stands 2027-01-01" },
    ],
    hackNews: {
      file: {
        producer: "core-side/grid/hack-news.mjs",
        agent: "Akụkọ",
        ranAt: "2026-12-15T13:00:00Z",
        summary: "10 of 12 sources answered",
        sources: [
          {
            id: "cisa", name: "CISA", standing: "government", state: "ok", reason: null,
            items: [{ title: "CISA adds one vulnerability to the KEV catalog", link: "https://example.invalid/1", at: "2026-12-15T10:00:00Z", fresh: true }],
          },
          {
            id: "bleeping", name: "BleepingComputer", standing: "top trade", state: "ok", reason: null,
            items: [{ title: "A ransomware crew names new victims", link: "https://example.invalid/2", at: "2026-12-15T09:00:00Z", fresh: false }],
          },
          { id: "threatpost", name: "Threatpost", standing: "ceased", state: "ceased", reason: "publication ceased", items: [] },
        ],
      },
      okCount: 10,
      totalCount: 12,
      headlineCount: 2,
    },
    ...overrides,
  };
  return base as unknown as GridWallView;
}

const extras: SystemsBoardExtras = {
  coreLabel: "CONNECTED",
  coreLive: true,
  aiOffline: false,
  phoneBrainLabel: "PHONE BRAIN LIVE",
  phoneBrainLive: true,
  defenseWords: "35 attempts · 19 blocked · 16 detected · 0 penetrated — the standing register",
  cleanerWords: "3 findings stand on the desk",
  cleanerLive: true,
  cleanerLinkWords: "UNAVAILABLE — THE LINK FLOW DOES NOT STAND YET",
};

describe("the hack reports — ranked, top to least", () => {
  it("carries the filed round in its standing order, the ceased source labeled", () => {
    const shape = shapeHackReports(fixtureView());
    expect(shape.lines.map((l) => l.title)).toEqual([
      "CISA adds one vulnerability to the KEV catalog",
      "A ransomware crew names new victims",
    ]);
    expect(shape.standing).toContain("10 of 12 sources answered");
    expect(shape.sourceLines.join(" ")).toMatch(/CEASED/);
  });

  it("an unanswered read says UNAVAILABLE — no invented headlines", () => {
    const shape = shapeHackReports(null);
    expect(shape.standing).toContain("UNAVAILABLE");
    expect(shape.lines).toEqual([]);
  });
});

describe("the local hacking check — a plain verdict from real legs", () => {
  it("quiet legs read LOCAL AREA QUIET; the WiFi leg names its hardware wait, never green", () => {
    const shape = shapeLocalCheck(fixtureView());
    expect(shape.verdict).toBe("LOCAL AREA QUIET");
    expect(shape.light).toBe("on");
    const wifi = shape.rows.find((r) => r.key === "wifi");
    expect(wifi?.state).toContain("HARDWARE WAIT");
    expect(wifi?.light).toBe("off");
  });

  it("a flagged presence is named — the verdict turns", () => {
    const view = fixtureView({
      ble: {
        devices: [
          { addrHash: "x", name: "Unknown tracker", uuids: [], hasManufacturerData: true, rssi: -50, firstSeenMs: 1, lastSeenMs: 2, visits: 3, score: 80, signals: [], suspect: true, signature: "follows the house pattern" },
        ],
      },
    });
    const shape = shapeLocalCheck(view);
    expect(shape.verdict).toBe("ACTIVITY — NAMED BELOW");
    expect(shape.activity.join(" ")).toContain("Unknown tracker");
  });

  it("no read, no verdict — UNAVAILABLE", () => {
    expect(shapeLocalCheck(null).verdict).toBe("UNAVAILABLE");
  });
});

describe("systems all running — no fake green", () => {
  it("the unconfigured alert road reads NOT CONFIGURED with a grey light", () => {
    const shape = shapeSystemsBoard(fixtureView(), extras);
    const roads = shape.sections.find((s) => s.key === "roads");
    const channel = roads?.rows.find((r) => r.key === "alert-channel");
    expect(channel?.state).toContain("NOT CONFIGURED");
    expect(channel?.light).toBe("off");
    const wifi = roads?.rows.find((r) => r.key === "wifi-leg");
    expect(wifi?.state).toContain("HARDWARE WAIT");
    expect(wifi?.light).toBe("off");
  });

  it("Protocol X reads SEALED and never green; running agents read green", () => {
    const shape = shapeSystemsBoard(fixtureView(), extras);
    const tools = shape.sections.find((s) => s.key === "tools");
    const px = tools?.rows.find((r) => r.key === "protocol-x");
    expect(px?.state).toContain("SEALED");
    expect(px?.light).toBe("off");
    const watch = shape.sections.find((s) => s.key === "watch");
    expect(watch?.rows[0]?.light).toBe("on");
    expect(watch?.rows[1]?.light).toBe("off");
  });

  it("a broken chain reads DOWN and counts", () => {
    const view = fixtureView({ chain: { count: 21, lastVerify: { atMs: 1, ok: false, breakSeq: 11 } } });
    const shape = shapeSystemsBoard(view, extras);
    expect(shape.downCount).toBeGreaterThan(0);
    const roads = shape.sections.find((s) => s.key === "roads");
    expect(roads?.rows.find((r) => r.key === "chain")?.light).toBe("bad");
  });
});

describe("the deck's opening view — the morning order stands", () => {
  it("the band leads in his exact order, above the seat; the roster and library panels stand down", { timeout: 30000 }, () => {
    const { container } = renderDeck();
    const band = container.querySelector(".office-deck__morning");
    expect(band).toBeTruthy();
    const order = Array.from(band!.querySelectorAll("[data-morning]")).map((el) => el.getAttribute("data-morning"));
    expect(order).toEqual(["hack-reports", "local-check", "systems-board"]);
    const seat = container.querySelector(".office-deck__stage-panel");
    expect(band!.compareDocumentPosition(seat!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    // Off the front: no standing roster panel, no shelf,
    // no library panel, no link monitor panel.
    expect(container.querySelector('[aria-label="The full roster of the system"]')).toBeNull();
    expect(container.querySelector(".office-deck__panel--shelf")).toBeNull();
    expect(container.querySelector(".office-deck__panel--library")).toBeNull();
    expect(container.querySelector('[aria-label="Cleaner Link Monitor — the device cleaner link program"]')).toBeNull();
    // The instruments band in the HOME set (owner orders,
    // voice call 2026-12-15 — the moves): the Instruments
    // lead — moved up where he can see them — then the
    // Defense Record and the Radar. Gate Activity stands
    // in the left rail now, and the rail's old readouts,
    // the Brain Path, and His Ground stand down from the
    // front into his options.
    const instruments = Array.from(container.querySelectorAll(".office-deck__instruments .office-deck__panel")).map((el) => el.getAttribute("aria-label"));
    expect(instruments[0]).toMatch(/Instruments/);
    expect(instruments[1]).toMatch(/Defense record/);
    expect(instruments[2]).toMatch(/Radar/);
    const rail = container.querySelector(".office-deck__col--left");
    expect(rail?.querySelector('[aria-label="Gate activity — the knocks at the gate"]')).toBeTruthy();
    expect(container.querySelector('[aria-label="Deck tiles — the standing readouts"]')).toBeNull();
    expect(container.querySelector('[aria-label="Map — his ground"]')).toBeNull();
    expect(container.querySelector('[aria-label="Brain path — the order the brain answers in"]')).toBeNull();
  });

  it("the panel set switcher swaps the whole set around the seat — home, combat, educational", { timeout: 30000 }, () => {
    const { container } = renderDeck();
    const bandLabels = () =>
      Array.from(container.querySelectorAll(".office-deck__instruments .office-deck__panel")).map((el) =>
        el.getAttribute("aria-label"),
      );
    // HOME stands first: the Instruments lead the band.
    expect(bandLabels()[0]).toMatch(/Instruments/);
    // COMBAT: the defense record leads, the algorithms
    // and the wall's material stand in the band, the Radar
    // closes it. The defensive tools stand in the RIGHT
    // RAIL under his Notifications (owner order, voice
    // call 2026-12-15 — the gap fill pass: the rail stood
    // black and empty under his box, and his word moved
    // the tools into the black area).
    fireEvent.click(screen.getByRole("button", { name: /Panel set COMBAT/ }));
    const combat = bandLabels();
    expect(combat[0]).toMatch(/Defense record/);
    expect(combat.some((l) => /Defensive tools/.test(l ?? ""))).toBe(false);
    expect(combat.some((l) => /Algorithms by hack class/.test(l ?? ""))).toBe(true);
    expect(combat.some((l) => /Grid Command Wall/.test(l ?? ""))).toBe(true);
    expect(combat[combat.length - 1]).toMatch(/Radar/);
    const rightRail = container.querySelector(".office-deck__col--right");
    expect(rightRail?.querySelector('[aria-label="Notifications — his box"]')).toBeTruthy();
    expect(rightRail?.querySelector('[aria-label="Defensive tools — the wall and the watch"]')).toBeTruthy();
    // Gate Activity holds the rail in combat too, with the
    // offensive tools standing under it.
    const rail = container.querySelector(".office-deck__col--left");
    expect(rail?.querySelector('[aria-label="Gate activity — the knocks at the gate"]')).toBeTruthy();
    expect(rail?.querySelector('[aria-label="Offensive tools — the construct\'s working doors"]')).toBeTruthy();
    // EDUCATIONAL: the Study Shelf leads, the Body Repair
    // Library beside it.
    fireEvent.click(screen.getByRole("button", { name: /Panel set EDUCATIONAL/ }));
    const edu = bandLabels();
    expect(edu[0]).toMatch(/Study Shelf/);
    expect(edu[1]).toMatch(/Body Repair/);
    // The seat never moved or doubled through the swaps.
    expect(container.querySelectorAll('[data-testid="the-seat"]')).toHaveLength(1);
    // HOME returns whole.
    fireEvent.click(screen.getByRole("button", { name: /Panel set HOME/ }));
    expect(bandLabels()[0]).toMatch(/Instruments/);
    expect(container.querySelectorAll('[data-testid="the-seat"]')).toHaveLength(1);
  });

  it("every moved panel stands behind the deck menu — two taps, the same as any window", { timeout: 30000 }, () => {
    const { container } = renderDeck();
    fireEvent.click(screen.getByRole("button", { name: /Deck menu/ }));
    for (const door of [
      "The Hack Reports",
      "Local Hacking Check",
      "Systems All Running",
      "Agamoss — On Watch",
      "Defense Record",
      "Algorithms by Hack Class",
      "Grid Command Wall",
      "Radar",
      "Standing Readouts",
      "Brain Path",
      "Gate Activity",
      "His Ground",
      "Grid-Down Readiness",
      "The Full Roster",
      "The Study Shelf",
      "Cleaner Link Monitor",
      "Body Repair Library",
    ]) {
      expect(screen.getAllByRole("button", { name: new RegExp(door) }).length).toBeGreaterThan(0);
    }
    fireEvent.click(screen.getByRole("button", { name: /The Study Shelf/ }));
    const win = container.querySelector(".office-deck__stage-window");
    expect(win?.getAttribute("aria-label")).toBe("The Study Shelf");
  });

  it("the link monitor's window keeps its honest UNAVAILABLE face", { timeout: 30000 }, () => {
    renderDeck();
    fireEvent.click(screen.getByRole("button", { name: /Deck menu/ }));
    fireEvent.click(screen.getByRole("button", { name: /Cleaner Link Monitor/ }));
    const win = screen.getByRole("dialog", { name: /Cleaner Link Monitor/ });
    expect(within(win).getAllByText(/THE LINK FLOW DOES NOT STAND YET/).length).toBeGreaterThan(0);
  });

  it("the phone stand-downs are in the dress: no dock chip, no Agamoss strip, no dead padding", () => {
    const phoneBlock = deckCss.slice(deckCss.indexOf("THE PHONE STAND-DOWNS"));
    expect(phoneBlock).toContain(".office-deck__dock");
    expect(phoneBlock).toContain("display: none");
    expect(phoneBlock).toContain(".office-deck__stage-panel .office-deck__agamoss-front");
    expect(deckCss).toContain("padding: 10px 10px 24px");
    expect(deckCss).not.toContain("padding: 10px 10px 104px");
  });

  it("the seat's menu hangs under its button: the anchored dress stands in the fix sheet", () => {
    expect(fixCss).toContain(".osiris-medallion__menu-stack--anchored");
  });

  it("THE COMBAT GAP FILL stands in the dress (owner order, voice call 2026-12-15): the seat's column is the seat's own measure, the rails and the band fill their height", () => {
    const fill = deckCss.slice(deckCss.indexOf("THE COMBAT GAP FILL"));
    // The center column is capped at the seat's measure —
    // the rails take the ground it gave up, so no black
    // strips stand at the seat's sides.
    expect(fill).toContain(".office-deck-page--combat .office-deck__grid");
    expect(fill).toContain("minmax(0, 640px)");
    // The right rail's combat panel stretches to the
    // rail's foot under his Notifications.
    expect(fill).toContain(".office-deck-page--combat .office-deck__col--right .office-deck__panel--combat");
    expect(fill).toContain("flex: 1 1 auto");
    // The band's panels share the column's whole height.
    expect(fill).toContain(".office-deck-page--combat .office-deck__instruments .office-deck__panel");
    // The fill is combat-scoped and desktop-scoped: the
    // seat's square and the phone form stand untouched.
    expect(fill).toContain("@media (min-width: 861px)");
  });
});
