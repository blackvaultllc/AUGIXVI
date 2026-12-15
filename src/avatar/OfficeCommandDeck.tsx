import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { FloatingWindow } from "./windows/FloatingWindow";
import { STANCE_NAMES } from "./StageDeckFrame";
import {
  AGWU_PORTRAIT_SRC,
  ALA_PORTRAIT_SRC,
  AMADIOHA_PORTRAIT_SRC,
  ANYANWU_PORTRAIT_SRC,
  CHUKWU_SYMBOL_SRC,
  KING_EMBLEM_SRC,
  IDEMILI_PORTRAIT_SRC,
  IKENGA_PORTRAIT_SRC,
  SEAT_SYMBOL_SRC,
} from "./medallionPortraits";
import { IGBO_ORDER_FIGURES, type IgboFigure } from "./igboOrder";
import { IgboSymbol, hasIgboSymbol } from "./IgboSymbols";
import { DeityFocusView, type DeityFocusAction } from "./DeityFocusView";
import { KingEmblem } from "./KingEmblem";
import { AGAMOSS_PROFILE } from "./deities";
import type { CoreStatus } from "./coreLink";
import type { OsirisStance } from "./osirisPartner";
import type { CleanerFinding } from "./cleanerIntel.server";
import { KING_ZERO_STILL, type KingPresenceMode } from "./kingZeroPresence";
import type { AvatarBridge, AvatarState } from "./AvatarBridge";
import { AgamossSerpent } from "./AgamossSerpent";
import { DEFENSE_RECORD, defenseRecordLine } from "./commandDeck";
import { DeckAnalytics } from "./DeckAnalytics";
import { DeckBrainPath } from "./DeckBrainPath";
import { DeckCombatNews } from "./DeckCombatNews";
import { DeckYouTube } from "./DeckYouTube";
import {
  DeckAlertTracker,
  gateKnockId,
  playDeckAlert,
  stoplightEntryId,
} from "./deckAlertSounds";
import { DeckDefenseRecord } from "./DeckDefenseRecord";
import { DeckGateStrip } from "./DeckGateStrip";
import {
  HackReportsBody,
  LocalCheckBody,
  SystemsBoardBody,
  boardViewOf,
  useMorningView,
} from "./DeckMorningBoards";
import { ApplicationPanel, DefenseMasterPanel } from "./grid/GridDefenseMaster";
import "./grid/grid-wall.css";
import type { SystemsBoardExtras } from "./morningBoards";
import { DeckStudyShelf } from "./DeckStudyShelf";
import { defenseDrill } from "./deckVisuals";

/** THE MODE LABEL (his ruling 2026-12-11 ~10:54 CST):
 *  the pill names the mode the deck stands in, and changes
 *  when he changes modes — the stance presets included. */
const MODE_NAMES: Record<OsirisStance, string> = {
  seat: "NORMAL OPS",
  watch: "WATCH",
  counsel: "COUNSEL",
  field: "FIELD OPS",
  court: "COURT",
};

/** The deck's pictures of the gods — the set he approved
 *  on the sandbox, carried into the construct by his
 *  ENGAGE COMMAND (2026-12-11): every god carries their
 *  PICTURE on the deck, not a name abbreviation.
 *
 *  SYMBOLS, NOT PICTURES (owner order, voice call
 *  2026-12-14): the Alusi and Ikenga no longer render
 *  these face portraits anywhere on the deck — their
 *  emblems (IgboSymbols.tsx) stand in the roster and in
 *  their views. This record stands as the record: the
 *  files stand whole on disk, and the King's symbol,
 *  Chukwu's symbol, and Agamoss's own image still render
 *  from it, as they are not faces of the Alusi. */
const DECK_GOD_PORTRAITS: Record<string, string> = {
  "king-zero": KING_EMBLEM_SRC, // his picture is only a symbol (owner order 2026-12-14) — and the symbol is now his own emblem, the one he ruled perfect (voice call 2026-12-14); the K30 still stands in the record
  chukwu: CHUKWU_SYMBOL_SRC,
  ala: ALA_PORTRAIT_SRC,
  amadioha: AMADIOHA_PORTRAIT_SRC,
  anyanwu: ANYANWU_PORTRAIT_SRC,
  idemili: IDEMILI_PORTRAIT_SRC,
  agwu: AGWU_PORTRAIT_SRC,
  ikenga: IKENGA_PORTRAIT_SRC,
  agamoss: "/deck-gods/agamoss.webp",
};

/** The gods' own animations, from their own portraits —
 *  EVERYBODY ANIMATED (his word 2026-12-11 ~11:13 CST).
 *  These five stand generated and carried over; the views
 *  of the rest stand on their portraits until their clips
 *  land in this record. Osiris's living animation is his
 *  seat itself, below — his god view carries his matted
 *  idle, the seat's own motion. AGAMOSS (owner order
 *  2026-12-14): his view no longer runs a clip — the
 *  LIVING SERPENT (AgamossSerpent) slithers his post
 *  there, drawn and moving on the black-and-white design
 *  he approved, with the cybernetic finish he ordered.
 *  The earlier clips stand in this record untouched;
 *  nothing is deleted. The Igbo order's figures stand on
 *  their portraits; no clips are seated for them yet. */
const DECK_GOD_ANIMS: Record<string, string> = {
  // Agamoss's earlier clip stands in this record untouched —
  // his view renders the living serpent, not this clip.
  agamoss: "/deck-gods/agamoss-anim.mp4",
};

/**
 * THE OFFICE COMMAND DECK — THE LANDING (owner orders
 * 2026-12-11 ~10:35–10:38 CST, COMMAND build): the deck he
 * approved in the sandbox — a regular page with room, never
 * squeezed to one screen — stands as the signed-in operator's
 * landing page, his whole command deck, the main interface at
 * login (the standing DCM correction, carried out). The deck
 * is the frame; the center is the LIVING SEAT ITSELF — the
 * stage root is handed in as this component's child and
 * stands embedded in the Matrix window: the real Osiris, his
 * bar under him, his voice, ears, and eyes, exactly as the
 * stage renders him. No picture stands in his place.
 *
 * THE CENTER IS THE SEAT (owner ruling 2026-12-14 ~06:46
 * CST, superseding the two-figure standing of 2026-12-11):
 * the deck once carried TWO figures — the K30 timed
 * presence in his circle above, and the Osiris speaking
 * seat below. His word: "We only need one. There shouldn't
 * be no two of them there." The K30 timed presence comes
 * OFF this page — desktop and phone, locked and unlocked —
 * and the speaking seat is the prime one, the only figure
 * on the deck: the one that actually moves and speaks.
 * The timed presence is UNMOUNTED here, never deleted —
 * KingZeroPresence, its clips, its plate, and its records
 * stand in the construct untouched, and the King's speaker
 * binding (his name, his voice, his road) stands exactly
 * as it did; only its figure no longer renders on this
 * page. The red/blue Matrix stays as the page's theme.
 * A god called from the roster still visits the center —
 * their view stands over the seat's panel, the seat
 * mounted beneath the whole time — and the way back (the
 * King Zero mini at the view's left, "Return to the
 * King · K30") lands on the seat again, the center's
 * standing default. The roster beside the center is the
 * FULL roster from the construct's records — every god
 * and the Beasts of Order, each with their job — Agamoss
 * the serpent, head of security, standing among them as
 * the record holds him.
 *
 * THE CONSOLE LAW (owner standard 2026-12-14 ~06:48 CST):
 * this page is a COMMAND CENTER console, not a flowing
 * web page. The frame is locked to the viewport: the
 * header, the side rails, the seat, and the talk bar are
 * pinned and do not move under any scroll input. Scrolling
 * exists ONLY inside a panel or window whose content
 * exceeds it — never the frame, never the whole page. The
 * dress for it stands in office-command-deck.css.
 *
 * REAL DATA ONLY (his standing law, restated 2026-12-11
 * ~10:38 CST — "everything on this spaceship needs to be
 * 110% fact"): every tile, meter, chart, map node, and radar
 * blip here is fed by a value the stage itself holds — its
 * status, its core link, its phone brain, its measured level
 * and frame rate, its sensor states, its standing warnings.
 * A source that is not linked reads NOT CONFIGURED / NOT
 * CONNECTED in plain words; nothing is simulated, and no
 * filler readout stands. The sandbox's decorative tiles
 * (session uptime, CPU cores, viewport, constructs listed)
 * do NOT carry over — he struck them by name.
 *
 * THE THREE FIXES FROM HIS REVIEW ride in this build:
 * (1) the mini-Osiris dock carries ONE clean border and no
 * outline at rest — nothing crosses or overlaps its edge;
 * (2) a Settings button stands by the Event Log in the
 * options rail, opening his menu on its Settings section;
 * (3) every window opened over this deck wears the blue
 * window dress of the sandbox's Agamoss Security window
 * (office-command-deck.css scopes the FloatingWindow dress
 * under .office-deck-page).
 */

export type DeckSenseState = "live" | "waiting" | "off";

const SENSE_TEXT: Record<DeckSenseState, string> = {
  live: "LIVE",
  waiting: "WAITING ON PERMISSION",
  off: "OFF",
};

const TIMELINE_SAMPLES = 36;

type TimelineSample = {
  core: CoreStatus;
  cloudDown: boolean;
  phoneLive: boolean;
};

/**
 * THE PRESENTED ROSTER (owner order, voice call 2026-12-14,
 * superseding the roster ruling of 2026-12-11): the deck
 * presents the IGBO ORDER — the order of his own strongest
 * line. God first above all; the King at the center; then
 * Chukwu at the top of the order by name and symbol only
 * (no face, no figure — the record gives him none), the
 * Alusi, Ikenga, the personal chi, and the ndichie. The
 * Egyptian gods who stood in this roster until today are
 * UNSEATED from presentation: their records, figures,
 * clips, and names stand whole in the construct's keeping,
 * unrendered and unlisted — nothing is deleted (his
 * standing never-delete law). Khadija's side is untouched.
 */
const ROSTER: Array<{
  id: string | null;
  sigil: string;
  name: string;
  role: string;
  state: string;
  center?: boolean;
}> = [
  /* THE NAME AT THE TOP IS CHUKWU (owner order, voice call
     2026-12-14): "change the name of God on top because we
     know what the true name is... when you put him above
     the order that should be on top — that is God to my
     people." The generic name that stood first is gone;
     Chukwu stands at the top of the roster, above the King
     and above the order, by name and symbol only — he is
     not listed twice. His row is a door like the others':
     it opens his view, the symbol and the record of him. */
  {
    id: "chukwu",
    sigil: "CH",
    name: "Chukwu — Chineke",
    role: "The supreme God — the creator source above the whole order; by name and symbol only",
    state: "Above the Order",
  },
  {
    id: "king-zero",
    sigil: "KZ",
    name: "King Zero",
    role: "King of the system — the center of this deck",
    state: "The Center",
    center: true,
  },
  { id: "ala", sigil: "AL", name: "Ala", role: "The earth — keeper of morality and law; nso Ala is hers to cleanse", state: "Seated" },
  { id: "amadioha", sigil: "AM", name: "Amadioha", role: "Thunder and lightning — the swift judge invoked in oaths", state: "Seated" },
  { id: "anyanwu", sigil: "AN", name: "Anyanwu", role: "The sun — light and sight", state: "Seated" },
  { id: "idemili", sigil: "ID", name: "Idemili", role: "The waters", state: "Seated" },
  { id: "agwu", sigil: "AG", name: "Agwu", role: "Divination and healing — patron of the dibia", state: "Seated" },
  { id: "ikenga", sigil: "IK", name: "Ikenga", role: "Achievement and the strength of the right hand", state: "Seated" },
  {
    id: "chi",
    sigil: "CHI",
    name: "The Personal Chi",
    role: "His spiritual counterpart — “Onye kwe, chi ya ekwe”: when a person says yes, his chi says yes",
    state: "With Him",
  },
  {
    id: "ndichie",
    sigil: "ND",
    name: "Ndichie — the Ancestors",
    role: "The honored dead who govern — they watch, they bless, they are named first at the kola",
    state: "Watching",
  },
  {
    id: "agamoss",
    sigil: "AG",
    name: "Agamoss",
    role: "King of the serpents — head of security of everything; stands as Amadioha's help, and carries his lightning in the surge",
    state: "On Watch",
  },
];

/**
 * THE ORDER VIEWS (owner order, voice call 2026-12-14):
 * clicking a figure of the presented order switches the
 * deck's center to them — their picture (or the symbol, for
 * Chukwu; or the standing note, for a presence), their
 * domain, and the record of them. Every word is the truth
 * library's own (igboOrder.ts). The construct holds no live
 * per-figure task feed, so "at work" reads their standing
 * post — the deck does not invent one.
 */
type GodView = {
  name: string;
  portrait: string;
  /** Their own animation, where it stands generated. */
  anim?: string;
  job: string;
  detail: string;
  state: string;
  abilities?: string[];
};

function igboView(figure: IgboFigure): GodView {
  return {
    name: figure.name,
    portrait: figure.portrait ?? "",
    job: figure.domain,
    detail: figure.lesson ? `${figure.line} ${figure.lesson}` : figure.line,
    state:
      figure.id === "chukwu"
        ? "Above the Order"
        : figure.id === "chi"
          ? "With Him"
          : figure.id === "ndichie"
            ? "Watching"
            : "Seated",
  };
}

const GOD_VIEWS: Record<string, GodView> = Object.fromEntries(
  IGBO_ORDER_FIGURES.filter((figure) => figure.id !== "ofo-na-ogu").map((figure) => [
    figure.id,
    igboView(figure),
  ]),
);

/**
 * AGAMOSS IN THE PRESENTED ORDER (owner correction, voice
 * call 2026-12-14): Agamoss is the King's own creation and
 * keeps his own name, his form, and his post — he is NOT
 * renamed, and he is not an Egyptian god unseated with the
 * rest. He stands in the presented order as Amadioha's
 * help, at equal standing with him in the security power
 * of this house, and his view carries the living serpent.
 */
GOD_VIEWS["agamoss"] = {
  name: AGAMOSS_PROFILE.name,
  portrait: AGAMOSS_PROFILE.portrait ?? "",
  job: "King of the serpents — head of security of everything; Amadioha's help",
  detail:
    `${AGAMOSS_PROFILE.subtitle}. His form, by the King's word (2026-12-11): a black-and-white serpent — the whole body black and white, white eyes. By his word of 2026-12-14 the serpent MOVES: he slithers his post in this view, circuit traces and segmented plating on the black and white, his sensor eyes lit — head of security, eyes everywhere. THE SURGE — their combined working mode, by the King's word (2026-12-14): Amadioha works lightning in this system, and he can put his lightning through Agamoss; when the lightning and Agamoss merge, Agamoss moves through the system faster than the speed of light, and his detection rises tenfold beyond what he already knows — a system-wide sweep at the highest speed, detection tenfold.`,
  state: "On Watch",
};

// The deck's own pictures stand over the records' portraits
// in the figures' views, in the same pattern as before.
for (const [id, view] of Object.entries(GOD_VIEWS)) {
  const portrait = DECK_GOD_PORTRAITS[id];
  if (portrait) view.portrait = portrait;
  const anim = DECK_GOD_ANIMS[id];
  if (anim) view.anim = anim;
}

export function OfficeCommandDeck({
  children,
  status,
  coreLabel,
  coreStatus,
  phoneBrainLabel,
  phoneBrainLive,
  intensity,
  stance,
  fps,
  particles,
  level,
  sensors,
  warnings,
  aiOffline,
  eyesState,
  earsState,
  camPerm,
  micPerm,
  brainAddress,
  onOpenDevice,
  onOpenAgamoss,
  onOpenRoster,
  onOpenSentinel,
  onOpenEventLog,
  onOpenSettings,
  onDirectGod,
  kingAvatarState,
  kingVoiceListening,
  kingSpeaking,
  kingMode,
  kingBridge,
  locked,
  onLockDeck,
  onOpenNotifications,
  cleanerFindings,
  cleanerIntelRead,
  cleanerLinkUrl,
  onOpenBodyRepair,
  onOpenDnaArea,
  bodyRepairRead,
  bodyRepairProven,
  bodyRepairTheory,
}: {
  /** The live stage root — the real seat, embedded whole. */
  children: ReactNode;
  status: string;
  coreLabel: string;
  coreStatus: CoreStatus;
  phoneBrainLabel: string;
  phoneBrainLive: boolean;
  intensity: string;
  stance: OsirisStance;
  fps: number;
  particles: number;
  level: number;
  sensors: { camera: boolean; mic: boolean; hands: boolean } | null;
  warnings: string[];
  aiOffline: boolean;
  eyesState: DeckSenseState;
  earsState: DeckSenseState;
  /** The browser's own permission states, read plainly. */
  camPerm: "granted" | "denied" | "prompt" | "unknown";
  micPerm: "granted" | "denied" | "prompt" | "unknown";
  brainAddress: string;
  onOpenDevice: () => void;
  onOpenAgamoss: () => void;
  onOpenRoster: () => void;
  onOpenSentinel: () => void;
  onOpenEventLog: () => void;
  onOpenSettings: () => void;
  /** Direct a god from their view — the stage's own roads. */
  onDirectGod?: (id: string, name: string) => void;
  /** The King's presence signals — the stage's own state,
   *  handed down as they always were. Since his ruling of
   *  2026-12-14 the timed presence no longer renders on
   *  this page, so the deck accepts the handoff and does
   *  not spend it here; the King's speaker road (his name,
   *  his voice, his sync) stands on the stage's own wiring,
   *  untouched by this page. */
  kingAvatarState: AvatarState;
  kingVoiceListening: boolean;
  kingSpeaking: boolean;
  kingMode: KingPresenceMode;
  /** The stage's bridge, handed down with the signals
   *  above — accepted, and unspent here since 2026-12-14. */
  kingBridge?: AvatarBridge | undefined;
  /** THE PHONE LOCK (his ruling 2026-12-11 ~11:07 CST):
   *  on the phone form, locked = the seat stands alone,
   *  and every option stays hidden until his word. */
  locked: boolean;
  onLockDeck?: () => void;
  onOpenNotifications: () => void;
  /** CLEANER INTELLIGENCE (owner addition 2026-12-11
   *  ~11:43 CST): the consented findings read from the
   *  core store, whether the store answered at all, and
   *  the cleaner link when it stands in the server store. */
  cleanerFindings?: CleanerFinding[];
  cleanerIntelRead?: boolean;
  cleanerLinkUrl?: string | null;
  /** THE BODY REPAIR LIBRARY (owner addition 2026-12-11
   *  ~11:57 CST): his study library stands with his office
   *  surfaces — the panel carries the read's counts, the
   *  window itself opens on the stage beside the Dossier
   *  and the Reflection. */
  onOpenBodyRepair?: () => void;
  /** THE DNA AREA'S DOOR (owner order 2026-12-14 ~19:06
   *  EST): the two-sided owner-only area stood reachable
   *  only from the stage's own menu and by room command —
   *  the deck's menu carried no door to it, and he could
   *  not find it. The stage hands its opener down; the
   *  deck's menu and standing navigation name it plainly:
   *  THE DNA AREA. The area's own owner-only gate stands
   *  unchanged inside it. */
  onOpenDnaArea?: () => void;
  bodyRepairRead?: boolean;
  bodyRepairProven?: number;
  bodyRepairTheory?: number;
}) {
  const stagePanelRef = useRef<HTMLElement | null>(null);

  // The clock — his standing readout, kept by his order.
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  const clock = now.toLocaleTimeString("en-GB", { hour12: false });
  const dateLine = now.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  // SOUND FOR THE COMMAND (owner order 2026-12-14 ~16:25
  // CST — deckAlertSounds.ts carries the law): the deck
  // listens to its three real sources and sounds the
  // class's tone for what is NEW — a standing warning
  // arriving on the radar (the stage's warnings, diffed
  // here), a knock or grade arriving in the gate logs (the
  // deck's own verified read, polled on a slow beat), an
  // entry arriving in his inbox (the same read the
  // Notifications window makes). The tracker baselines
  // each source silently on its first read: what already
  // stands when the deck opens makes no sound. The sounds
  // themselves obey the mute law and the arming law in
  // deckAlertSounds.ts. The poll reads; it never writes.
  const alertTrackerRef = useRef<DeckAlertTracker | null>(null);
  if (!alertTrackerRef.current) alertTrackerRef.current = new DeckAlertTracker();
  useEffect(() => {
    const fresh = alertTrackerRef.current!.observe("radar", warnings);
    if (fresh.length > 0) playDeckAlert("radar");
  }, [warnings]);
  useEffect(() => {
    let live = true;
    const poll = async () => {
      try {
        const { createClient } = await import("@supabase/supabase-js");
        const { getSupabaseClientConfig } = await import("./operatorAuth.server");
        let url = import.meta.env["VITE_SUPABASE_URL"]?.trim();
        let publishableKey = import.meta.env["VITE_SUPABASE_PUBLISHABLE_KEY"]?.trim();
        if (!url || !publishableKey) {
          const config = (await getSupabaseClientConfig().catch(() => null)) ?? null;
          url = config?.url?.trim();
          publishableKey = config?.publishableKey?.trim();
        }
        if (!url || !publishableKey || !live) return;
        const client = createClient(url, publishableKey, {
          auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false },
        });
        const accessToken = (await client.auth.getSession()).data.session?.access_token;
        if (!accessToken || !live) return;
        const [{ getGateLog }, { getStoplightLog }, { getNotifications }] = await Promise.all([
          import("./gateLog.server"),
          import("./snapshotStoplight.server"),
          import("./notifications.server"),
        ]);
        const tracker = alertTrackerRef.current!;
        const gateView = await getGateLog({ data: { accessToken } }).catch(() => null);
        const stoplight = await getStoplightLog({ data: { accessToken } }).catch(() => null);
        if (live && gateView?.authorized && gateView.available) {
          const ids = [
            ...gateView.entries.map(gateKnockId),
            ...(stoplight?.authorized ? stoplight.entries.map(stoplightEntryId) : []),
          ];
          if (tracker.observe("gate", ids).length > 0) playDeckAlert("gate");
        }
        const inbox = await getNotifications({ data: { accessToken } }).catch(() => null);
        if (live && inbox?.authorized) {
          const ids = inbox.entries.map((entry) => entry.id);
          if (tracker.observe("notification", ids).length > 0) playDeckAlert("notification");
        }
      } catch {
        // A source that does not answer makes no sound —
        // the read retries on the next beat.
      }
    };
    void poll();
    const id = setInterval(() => void poll(), 45_000);
    return () => {
      live = false;
      clearInterval(id);
    };
  }, []);

  // THE VOICE CHART STANDS DOWN (owner orders, voice call
  // 2026-12-14: one voice place, not three): the chart and
  // the VOICE LEVEL meter that stood in these instruments
  // duplicated the seat's bar — the bar is the one voice
  // place, carrying the heard line and the speaking state.
  // The stage still hands its measured level down (the
  // `level` prop stands in the type as the stage's own
  // reading); the deck no longer draws a second voice
  // readout from it.

  // The status timeline: the core link, the cloud legs, and
  // the phone brain, sampled every two seconds — their real
  // states over the last minute, drawn as segments. A leg is
  // only ever drawn in the state it was actually in.
  const sampleRef = useRef<TimelineSample>({
    core: coreStatus,
    cloudDown: aiOffline,
    phoneLive: phoneBrainLive,
  });
  sampleRef.current = { core: coreStatus, cloudDown: aiOffline, phoneLive: phoneBrainLive };
  const [timeline, setTimeline] = useState<TimelineSample[]>([]);
  useEffect(() => {
    const id = setInterval(() => {
      setTimeline((current) => [...current.slice(-(TIMELINE_SAMPLES - 1)), sampleRef.current]);
    }, 2000);
    return () => clearInterval(id);
  }, []);

  // DISPLAY & LINK — this screen's own readings, live: the
  // viewport as it stands (kept current on resize), the
  // device pixel ratio, the network's own word, and the
  // stage's link states. Nothing here is fetched or invented.
  const [displayOpen, setDisplayOpen] = useState(false);
  // THE WINDOW DOORS (phone form — owner field report
  // 2026-12-12 ~02:02 CST: unlocked, every section stood
  // in the one column at once, the readouts and the map
  // layered over the option rows, and no tap landed). On
  // the phone the state readouts, the ground map, and the
  // cleaner desk stand in their OWN windows, opened from
  // the menu and closed back to it — never in the column
  // over the rows. The doors stand in the options list;
  // office-command-deck.css shows them on the phone form
  // only (the desktop keeps its in-flow panels).
  const [stateOpen, setStateOpen] = useState(false);
  const [groundOpen, setGroundOpen] = useState(false);
  const [cleanerOpen, setCleanerOpen] = useState(false);
  // THE HAMBURGER + THE OPEN BOX (owner's layout law,
  // 2026-12-14 ~14:56 CST): the window list stands behind
  // the three lines now, and every panel carries a door
  // that opens its body BIG in its own window — the grid
  // never moves for either.
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuMinimized, setMenuMinimized] = useState(false);
  const [openBoxId, setOpenBoxId] = useState<string | null>(null);
  // THE MORNING READ (owner order, voice call 2026-12-15
  // ~08:15 CST): one getGridWall read serves the three
  // boards that lead the opening view — the Hack Reports,
  // the Local Hacking Check, and Systems All Running. It
  // reads only while the deck stands unlocked.
  const morningState = useMorningView(!locked);
  // THE PANEL SETS (owner order, voice call 2026-12-15 —
  // the switcher): the deck stands in one of three named
  // sets — HOME (his morning order), COMBAT (the defense
  // and offense mechanisms and charts lead; the stance
  // first ordered 2026-12-14 ~16:26 CST), EDUCATIONAL (the
  // Study Shelf and the learning panels lead). One switcher
  // in the topbar swaps the whole panel set around the
  // seat; the seat and the talk bar never move. The voice
  // path reaches combat through the augi:combat-mode
  // event, as it always has. Swapping closes any open
  // stage box — its body belongs to the set left behind.
  const [deckSet, setDeckSet] = useState<"home" | "combat" | "educational">("home");
  const combatMode = deckSet === "combat";
  const chooseDeckSet = useCallback((next: "home" | "combat" | "educational") => {
    setDeckSet(next);
    setOpenBoxId(null);
    setBoxMinimized(false);
  }, []);
  const toggleCombatMode = useCallback((next?: boolean) => {
    setDeckSet((current) => {
      const on = typeof next === "boolean" ? next : current !== "combat";
      return on ? "combat" : "home";
    });
    setOpenBoxId(null);
    setBoxMinimized(false);
  }, []);
  useEffect(() => {
    const onCombatEvent = (event: Event) => {
      const on = (event as CustomEvent<{ on?: boolean }>).detail?.on;
      toggleCombatMode(typeof on === "boolean" ? on : undefined);
    };
    window.addEventListener("augi:combat-mode", onCombatEvent);
    return () => window.removeEventListener("augi:combat-mode", onCombatEvent);
  }, [toggleCombatMode]);

  // THE VOICE OPENS BOXES (owner order 2026-12-14 ~16:27
  // CST — hands-free: he speaks, the construct does it):
  // the stage's command path dispatches augi:open-box with
  // a box id; the deck opens it in the stage under the seat
  // law. A combat box named while the deck stands in
  // normal ops engages combat mode first — the box lives
  // there — then opens.
  useEffect(() => {
    const COMBAT_ONLY = new Set(["offensive-tools", "defensive-tools", "update-status", "current-news"]);
    const onOpenBox = (event: Event) => {
      const id = (event as CustomEvent<{ id?: string }>).detail?.id;
      if (!id) return;
      if (COMBAT_ONLY.has(id)) {
        setDeckSet("combat");
      }
      setBoxMinimized(false);
      setOpenBoxId(id);
    };
    window.addEventListener("augi:open-box", onOpenBox);
    return () => window.removeEventListener("augi:open-box", onOpenBox);
  }, []);
  const [boxMinimized, setBoxMinimized] = useState(false);
  // A window standing inside the stage (the stage's own
  // windows open there) — watched on the frame itself, so
  // the seat's aside answers the real state, not a guess.
  const [stageWindowOpen, setStageWindowOpen] = useState(false);
  // A stage window standing MAXIMIZED (owner order
  // 2026-12-14 ~19:30 EST): the seat's clearance answers
  // this too — maximized, it shrinks to a corner token
  // clear of the reading area until the window stands
  // down (the maximized rule, office-command-deck.css).
  const [stageWindowMaximized, setStageWindowMaximized] = useState(false);
  // A newly opened box always stands open, never folded.
  useEffect(() => setBoxMinimized(false), [openBoxId ]);
  // The defense drill's state stands in DeckDefenseRecord
  // now (owner order 2026-12-14 ~16:35 CST), with the body.
  const [viewport, setViewport] = useState(() =>
    typeof window === "undefined"
      ? { w: 0, h: 0, dpr: 1 }
      : { w: window.innerWidth, h: window.innerHeight, dpr: window.devicePixelRatio || 1 },
  );
  const [online, setOnline] = useState(() =>
    typeof navigator === "undefined" ? true : navigator.onLine,
  );
  useEffect(() => {
    const onResize = () =>
      setViewport({ w: window.innerWidth, h: window.innerHeight, dpr: window.devicePixelRatio || 1 });
    const onOnline = () => setOnline(true);
    const onOffline = () => setOnline(false);
    window.addEventListener("resize", onResize);
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);
    return () => {
      window.removeEventListener("resize", onResize);
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
    };
  }, []);

  // THE SEAT STEPS ASIDE (owner's layout law, 2026-12-14
  // ~14:56 CST — "on top always is going to be my AI, my
  // construct"): while any window stands — the deck's own
  // or the stage's — the seat shifts to the stage's left
  // and stays foremost, never dismissed, never behind the
  // window. The stage's windows are watched where they
  // stand: a MutationObserver on the stage panel reads the
  // frame for a standing .floating-window, so the aside
  // answers the real state both ways.
  useEffect(() => {
    const panel = stagePanelRef.current;
    if (!panel || typeof MutationObserver === "undefined") return;
    const read = () => {
      setStageWindowOpen(!!panel.querySelector(".floating-window"));
      setStageWindowMaximized(
        !!panel.querySelector(".floating-window--maximized"),
      );
    };
    read();
    const observer = new MutationObserver(read);
    observer.observe(panel, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["class"],
    });
    return () => observer.disconnect();
  }, []);

  // THE CENTER'S STANDING FIGURE (owner ruling 2026-12-11
  // ~10:44 CST): the center stands on King Zero BY DEFAULT,
  // always — a god's view is a visit, and every road back
  // (the King's own row, the Return button, the dock) lands
  // here again.
  const [centerGodId, setCenterGodId] = useState<string | null>(null);
  const centerView: GodView | null =
    centerGodId === null ? null : (GOD_VIEWS[centerGodId] ?? null);

  const returnToSeat = () => {
    setCenterGodId(null);
    stagePanelRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const tiles: Array<{ label: string; value: string; sub?: string }> = [
    { label: "STATUS", value: status },
    { label: "CORE", value: coreLabel },
    { label: "PHONE BRAIN", value: phoneBrainLabel },
    { label: "INTENSITY", value: intensity },
    { label: "STANCE", value: STANCE_NAMES[stance] },
    {
      label: "EYES",
      value: SENSE_TEXT[eyesState],
      sub:
        eyesState === "live"
          ? "Camera standing"
          : eyesState === "off"
            ? "Closed by his hand"
            : camPerm === "denied"
              ? "Permission denied on this device"
              : camPerm === "granted"
                ? "Permission granted — the road is opening"
                : "His tap on Eyes asks",
    },
    {
      label: "EARS",
      value: SENSE_TEXT[earsState],
      sub:
        earsState === "live"
          ? "Conversation ear open"
          : earsState === "off"
            ? "Stood down by his word"
            : micPerm === "denied"
              ? "Permission denied on this device"
              : "His tap on the mic asks",
    },
  ];

  const coreNodeState =
    coreStatus === "connected" ? "LIVE" : coreStatus === "queued" ? "QUEUED" : "NOT CONFIGURED";
  const readiness: Array<{ label: string; value: string; note: string }> = [
    {
      label: "HOME CORE",
      value: coreNodeState,
      note:
        coreStatus === "connected"
          ? "The local-first core on his own ground — memory and the local brain leg ride it."
          : "The local road is not linked from this copy — grid-down depth is not standing here.",
    },
    {
      label: "CLOUD LEGS",
      value: aiOffline ? "DOWN" : "LIVE",
      note: aiOffline
        ? "The wired brain pipe is not answering; the retry stands on the stage."
        : "The wired brain pipe answers — the cloud legs stand behind the local core.",
    },
    {
      label: "PHONE BRAIN",
      value: phoneBrainLabel,
      note: "The brain on his phone, as the stage last read it.",
    },
    {
      label: "THIS DECK",
      value: "ON THIS DEVICE",
      note: "The deck itself stands on this device; with the grid down, the seat, the bar, and the home core carry the work.",
    },
  ];

  const timelineRows: Array<{
    label: string;
    pick: (sample: TimelineSample) => "live" | "warn" | "down";
  }> = [
    {
      label: "CORE",
      pick: (s) => (s.core === "connected" ? "live" : s.core === "queued" ? "warn" : "down"),
    },
    { label: "CLOUD", pick: (s) => (s.cloudDown ? "down" : "live") },
    { label: "PHONE", pick: (s) => (s.phoneLive ? "live" : "warn") },
  ];

  // THE SHARED BODIES (phone window doors, 2026-12-12):
  // the readout bodies stand ONCE here and render in two
  // places — in their in-flow panels (the desktop form,
  // untouched) and in the deck's own windows (the phone
  // form, where the panels stand down and the menu stands
  // alone). One body, two standings, no drift.
  const tilesBlock = (
    <div className="office-deck__tiles">
      {tiles.map((tile) => (
        <div key={tile.label} className="office-deck__tile">
          <span className="office-deck__tile-value">{tile.value}</span>
          <span className="office-deck__tile-label">{tile.label}</span>
          {tile.sub && <span className="office-deck__tile-sub">{tile.sub}</span>}
        </div>
      ))}
    </div>
  );

  const instrumentsBody = (
    <>
      <div className="office-deck__meter">
        <span className="office-deck__meter-label">FRAME RATE</span>
        <span className="office-deck__track">
          <span
            className="office-deck__fill"
            style={{ width: `${Math.round(Math.max(0, Math.min(100, (fps / 60) * 100)))}%` }}
          />
        </span>
        <span className="office-deck__meter-value">{fps} FPS</span>
      </div>
      <div className="office-deck__meter">
        <span className="office-deck__meter-label">RAIN FIELD</span>
        <span className="office-deck__track">
          <span
            className="office-deck__fill"
            style={{ width: `${Math.round(Math.max(0, Math.min(100, particles / 1000)))}%` }}
          />
        </span>
        <span className="office-deck__meter-value">{(particles / 1000).toFixed(0)}K PTS</span>
      </div>
      <div className="office-deck__timeline" aria-label="Core, cloud, and phone state over the last minute">
        {timelineRows.map((row) => (
          <div key={row.label} className="office-deck__timeline-row">
            <span className="office-deck__meter-label">{row.label}</span>
            <span className="office-deck__timeline-track">
              {timeline.map((sample, i) => (
                <span
                  key={i}
                  className={`office-deck__timeline-seg office-deck__timeline-seg--${row.pick(sample)}`}
                />
              ))}
            </span>
          </div>
        ))}
      </div>
      <p className="office-deck__chart-label">STATE — THE LAST MINUTE, AS IT STOOD</p>
    </>
  );

  const readinessBlock = (
    <div className="office-deck__rows">
      {readiness.map((row) => (
        <div key={row.label} className="office-deck__row">
          <span className="office-deck__row-label">{row.label}</span>
          <span className="office-deck__row-value">{row.value}</span>
          <span className="office-deck__row-note">{row.note}</span>
        </div>
      ))}
    </div>
  );

  const mapBody = (
    <>
      <svg
        className="office-deck__map"
        viewBox="0 0 300 176"
        role="img"
        aria-label="Schematic of his ground: this device at the center, the home core, the phone brain, the gate, and the Home Link around it"
      >
        <line x1="150" y1="88" x2="58" y2="34" className={`office-deck__link office-deck__link--${coreStatus === "connected" ? "live" : coreStatus === "queued" ? "warn" : "down"}`} />
        <line x1="150" y1="88" x2="242" y2="34" className={`office-deck__link office-deck__link--${phoneBrainLive ? "live" : "warn"}`} />
        <line x1="150" y1="88" x2="58" y2="142" className="office-deck__link office-deck__link--live" />
        <line x1="150" y1="88" x2="242" y2="142" className="office-deck__link office-deck__link--down" />
        <g className="office-deck__node office-deck__node--live">
          <circle cx="150" cy="88" r="17" />
          <text x="150" y="85">THIS</text>
          <text x="150" y="97">DEVICE</text>
        </g>
        <g className={`office-deck__node office-deck__node--${coreStatus === "connected" ? "live" : coreStatus === "queued" ? "warn" : "down"}`}>
          <circle cx="58" cy="34" r="15" />
          <text x="58" y="31">HOME</text>
          <text x="58" y="42">CORE</text>
        </g>
        <g className={`office-deck__node office-deck__node--${phoneBrainLive ? "live" : "warn"}`}>
          <circle cx="242" cy="34" r="15" />
          <text x="242" y="31">PHONE</text>
          <text x="242" y="42">BRAIN</text>
        </g>
        <g className="office-deck__node office-deck__node--live">
          <circle cx="58" cy="142" r="15" />
          <text x="58" y="139">THE</text>
          <text x="58" y="150">GATE</text>
        </g>
        <g className="office-deck__node office-deck__node--down">
          <circle cx="242" cy="142" r="15" />
          <text x="242" y="139">HOME</text>
          <text x="242" y="150">LINK</text>
        </g>
      </svg>
      <div className="office-deck__rows">
        <div className="office-deck__row">
          <span className="office-deck__row-label">HOME CORE</span>
          <span className="office-deck__row-value">{coreNodeState}</span>
          <span className="office-deck__row-note">The Parrot — the local-first core.</span>
        </div>
        <div className="office-deck__row">
          <span className="office-deck__row-label">PHONE BRAIN</span>
          <span className="office-deck__row-value">{phoneBrainLabel}</span>
          <span className="office-deck__row-note">As the stage last read it.</span>
        </div>
        <div className="office-deck__row">
          <span className="office-deck__row-label">THE GATE</span>
          <span className="office-deck__row-value">PASSED AT SIGN-IN</span>
          <span className="office-deck__row-note">This deck stands behind it.</span>
        </div>
        <div className="office-deck__row">
          <span className="office-deck__row-label">HOME LINK</span>
          <span className="office-deck__row-value">NOT CONNECTED</span>
          <span className="office-deck__row-note">
            No live reading of the Link reaches this surface — it reads plainly unconnected
            rather than pretend a state.
          </span>
        </div>
      </div>
    </>
  );

  // THE RADAR, IN TWO PARTS (owner order, voice call
  // 2026-12-14): the disc and its readings stand as
  // separate bodies so the deck's radar panel can lay
  // them side by side — the disc whole on the left, the
  // flags and sensor states beside it — inside the band's
  // fixed height. In the phone's state window they stack
  // as they always did (radarBody below). The readings
  // are the stage's own: a blip stands for each standing
  // warning the stage hands down, and no blip stands for
  // anything else.
  const radarDisc = (
    <div className="office-deck__radar" aria-hidden="true">
      <span className="office-deck__radar-sweep" />
      {warnings.map((warning, i) => (
        <span
          key={warning}
          className="office-deck__radar-blip"
          style={{
            left: `${50 + 34 * Math.cos((i * 2.39996) % (Math.PI * 2))}%`,
            top: `${50 + 34 * Math.sin((i * 2.39996) % (Math.PI * 2))}%`,
          }}
        />
      ))}
    </div>
  );

  // THE RADAR CARRIES NUMBERS (owner order, voice call
  // 2026-12-14): "a radar just spinning and showing a dot
  // does nothing for me." The panel states its purpose and
  // its measurements in numbers — every one of them a real
  // reading from what the panel already draws on: the
  // standing warnings are the contacts (their count), the
  // sensor states are the stage's own (how many stand
  // live, of the three), the core link state is the stage's
  // own word for it, the sweep period is the disc's own
  // CSS measure (office-deck-sweep, 5s), and the time is
  // the deck's own clock. The warnings carry no range or
  // bearing, so the disc shows none and the panel says so
  // — no decorative numbers, nothing invented. Where the
  // home core is not linked from this copy, the panel
  // states that plainly and states what joins it when the
  // bridge is linked.
  const sensorsLive = sensors
    ? [sensors.camera, sensors.mic, sensors.hands].filter(Boolean).length
    : 0;
  const radarStats = (
    <div className="office-deck__radar-stats">
      <p className="office-deck__radar-purpose">
        THE SWEEP PICTURE, IN NUMBERS — this panel watches the construct&rsquo;s
        standing warnings and sensor states. Each blip on the disc is one standing
        warning; the warnings carry no range or bearing, so the disc shows none.
        What is measured stands here.
      </p>
      <div className="office-deck__radar-nums">
        <div className="office-deck__radar-num">
          <span>Contacts</span>
          <strong key={warnings.length}>{warnings.length}</strong>
        </div>
        <div className="office-deck__radar-num">
          <span>Sensors live</span>
          <strong key={sensorsLive}>{sensorsLive} of 3</strong>
        </div>
        <div className="office-deck__radar-num">
          <span>Core link</span>
          <strong key={coreNodeState}>{coreNodeState}</strong>
        </div>
        <div className="office-deck__radar-num">
          <span>Sweep</span>
          <strong>5.0s per turn</strong>
        </div>
        <div className="office-deck__radar-num">
          <span>As of</span>
          <strong>{clock}</strong>
        </div>
      </div>
      {coreStatus !== "connected" && (
        <p className="office-deck__radar-note">
          THE HOME CORE IS NOT LINKED FROM THIS COPY — when the bridge is linked,
          the core&rsquo;s own readings join this panel beside these: its event
          counts and its sensor states, read at the core. Until then this panel
          measures this copy only — the warnings and sensors above.
        </p>
      )}
    </div>
  );

  /* THE DEFENSE RECORD AS NUMBERS (owner order 2026-12-14
     ~12:03 CST): the totals and the shape of the attempts —
     over time (each dated battery, its attempts as a bar)
     and by kind (blocked / detected / penetrated) — drawn
     from DEFENSE_RECORD alone, the standing record in
     commandDeck.ts. Where the record holds no series, the
     panel says so instead of drawing one. */
  const defenseTotals = DEFENSE_RECORD.reduce(
    (acc, e) => ({
      attempts: acc.attempts + e.attempts,
      blocked: acc.blocked + e.blocked,
      detected: acc.detected + e.detected,
      penetrated: acc.penetrated + e.penetrated,
    }),
    { attempts: 0, blocked: 0, detected: 0, penetrated: 0 },
  );
  /* THE TASK MANAGER OF TASK MANAGERS (owner order
     2026-12-14 ~16:35 CST): the Defense Record's body is
     its own component now (DeckDefenseRecord.tsx) — the
     live face (the totals, penetrated alone, and the live
     line) with every elaboration behind its button: the
     batteries and their drill, the kinds in words, the
     gate's record, and the processes read. The drill
     state moved into the component with the body. */
  const defenseBody = (
    <DeckDefenseRecord
      coreLabel={coreLabel}
      coreStatus={coreStatus}
      phoneBrainLabel={phoneBrainLabel}
      phoneBrainLive={phoneBrainLive}
      aiOffline={aiOffline}
      sensors={sensors}
      warnings={warnings}
      fps={fps}
      particles={particles}
      onOpenInstruments={() => setOpenBoxId("instruments")}
    />
  );

  /* THE VISUAL LAYER'S SHARED BODIES (owner order
     2026-12-14 14:36 CST): the brain path, the gate strip,
     and the study shelf stand once here and render in their
     panels (the desktop forms) and in the phone's state
     window — one body, two standings, the standing pattern
     of this file. Each draws only on its real record: the
     brain order and the stage's link states, the gate's own
     log and grading log, the study area's subjects. */
  const brainPathBody = <DeckBrainPath coreStatus={coreStatus} cloudDown={aiOffline} />;
  const gateBody = <DeckGateStrip />;
  const shelfBody = <DeckStudyShelf />;

  /* COMBAT MODE (owner order 2026-12-14 ~16:26 CST: "If I
     go to combat mode, the things that don't work with
     combat mode switch out. These boxes switch out to the
     combat protocol mode — the radar is still there,
     defense record is good, standing readouts and stuff
     like that can be moved, because then you put something
     else: here goes my offensive tools, here goes my
     defensive tools, here goes the update status, here
     goes the current news. I need everything.").
     No combat switch stood in the tree before this order;
     the switch stands in the topbar and the seat's box.
     IN combat: the non-combat panels (Standing Readouts,
     the cleaner desks, the Body Repair Library, the Study
     Shelf, Instruments, Brain Path, His Ground, Gate
     Activity) swap OUT; the RADAR and the DEFENSE RECORD
     stay in their places; the seat, the talk bar, and the
     Agamoss strip stay. Swapping IN, in the freed places:
     OFFENSIVE TOOLS and UPDATE STATUS in the left rail,
     DEFENSIVE TOOLS and CURRENT NEWS in the band. Every
     combat panel is REAL: the tools are the construct's
     own working doors, the status is the deck's own live
     props, the news is the watch log and the house record.
     Leaving combat restores the standing layout whole —
     the panels are renders of the same standing bodies,
     and no deck state is spent by the swap. The alert
     sounds stand in both modes (their watcher above never
     unmounts). The voice path reaches this switch through
     the augi:combat-mode event (the hands-free order of
     the same call). */
  const offensiveBody = (
    <>
      {/* THE WORKING DOORS STAND FIRST (owner finding
          2026-12-14 ~19:05 EST): the doors stood at the
          foot of a long display list and his eye never
          reached them — "there's no actions I can actually
          click." Every door here invokes a real action of
          the construct and shows its real resulting state;
          what has no real function stands labeled, never
          dressed as a button (Protocol X below). */}
      <div className="office-deck__cmdbar" role="group" aria-label="Offensive tools — the working doors">
        <button type="button" className="office-deck__cmd" onClick={onOpenAgamoss}>
          Agamoss Security
        </button>
        <button type="button" className="office-deck__cmd" onClick={onOpenSentinel}>
          Sentinel Unit
        </button>
        <button type="button" className="office-deck__cmd" onClick={() => setOpenBoxId("cleaner")}>
          The Cleaner Desk
        </button>
        <button type="button" className="office-deck__cmd" onClick={onOpenEventLog}>
          Event Log
        </button>
        <button type="button" className="office-deck__cmd" onClick={() => setOpenBoxId("radar")}>
          Open Radar
        </button>
        <button type="button" className="office-deck__cmd" onClick={() => setOpenBoxId("update-status")}>
          Open Update Status
        </button>
        <button type="button" className="office-deck__cmd" onClick={() => toggleCombatMode(false)}>
          Stand Down — Normal Ops
        </button>
      </div>
      <div className="office-deck__rows">
        <div className="office-deck__row">
          <span className="office-deck__row-label">AGAMOSS SECURITY</span>
          <span className="office-deck__row-value">THE WATCH &amp; THE MAP</span>
          <span className="office-deck__row-note">
            The head of security&rsquo;s own post — the capability map and the perimeter watch.
          </span>
        </div>
        <div className="office-deck__row">
          <span className="office-deck__row-label">SENTINEL UNIT</span>
          <span className="office-deck__row-value">THE CORE&rsquo;S SCANNERS</span>
          <span className="office-deck__row-note">The sentinel&rsquo;s post — the core&rsquo;s scanning surface.</span>
        </div>
        <div className="office-deck__row">
          <span className="office-deck__row-label">THE CLEANER</span>
          <span className="office-deck__row-value">WORKS A SYSTEM, WITH CONSENT</span>
          <span className="office-deck__row-note">
            His cleaner desk — it works a client system only with the client&rsquo;s research
            consent, and its verified findings land on this deck.
          </span>
        </div>
        <div className="office-deck__row">
          <span className="office-deck__row-label">EVENT LOG</span>
          <span className="office-deck__row-value">THE DOOR&rsquo;S RECORD</span>
          <span className="office-deck__row-note">The gate&rsquo;s attempts and grades, in full.</span>
        </div>
        <div className="office-deck__row">
          <span className="office-deck__row-label">PROTOCOL X</span>
          <span className="office-deck__row-value">SEALED</span>
          <span className="office-deck__row-note">
            Dire emergency only, on the owner&rsquo;s word alone. It is not a tool on this
            deck, and it does not stand here as one.
          </span>
        </div>
      </div>
    </>
  );

  const defensiveBody = (
    <>
      {/* THE WORKING DOORS STAND FIRST (the same owner
          finding, 2026-12-14 ~19:05 EST): real actions at
          the top of the panel, the record beneath them. */}
      <div className="office-deck__cmdbar" role="group" aria-label="Defensive tools — the working doors">
        <button type="button" className="office-deck__cmd" onClick={onOpenEventLog}>
          Gate Log
        </button>
        <button type="button" className="office-deck__cmd" onClick={onOpenAgamoss}>
          Agamoss Security
        </button>
        <button type="button" className="office-deck__cmd" onClick={() => setOpenBoxId("defense")}>
          The Defense Record
        </button>
        <button type="button" className="office-deck__cmd" onClick={() => setOpenBoxId("radar")}>
          Open Radar
        </button>
        <button type="button" className="office-deck__cmd" onClick={onOpenNotifications}>
          Notifications
        </button>
        <button type="button" className="office-deck__cmd" onClick={() => toggleCombatMode(false)}>
          Stand Down — Normal Ops
        </button>
      </div>
      <div className="office-deck__nums">
        <div className="office-deck__num">
          <span className="office-deck__num-label">Attempts</span>
          <strong>{defenseTotals.attempts}</strong>
        </div>
        <div className="office-deck__num">
          <span className="office-deck__num-label">Blocked</span>
          <strong>{defenseTotals.blocked}</strong>
        </div>
        <div className="office-deck__num">
          <span className="office-deck__num-label">Detected</span>
          <strong>{defenseTotals.detected}</strong>
        </div>
        <div className="office-deck__num">
          <span className="office-deck__num-label">Penetrated</span>
          <strong>{defenseTotals.penetrated}</strong>
        </div>
      </div>
      <div className="office-deck__rows">
        <div className="office-deck__row">
          <span className="office-deck__row-label">SENSORS</span>
          <span className="office-deck__row-value">
            {sensors
              ? `CAM ${sensors.camera ? "ON" : "OFF"} · MIC ${sensors.mic ? "ON" : "OFF"} · HANDS ${sensors.hands ? "ON" : "OFF"}`
              : "UNAVAILABLE"}
          </span>
          <span className="office-deck__row-note">The stage&rsquo;s own sensor states, read live.</span>
        </div>
        <div className="office-deck__row">
          <span className="office-deck__row-label">STANDING WARNINGS</span>
          <span className="office-deck__row-value">
            {warnings.length > 0 ? `${warnings.length} STANDING` : "NONE"}
          </span>
          <span className="office-deck__row-note">The flags the radar draws — the same strings, counted.</span>
        </div>
        <div className="office-deck__row">
          <span className="office-deck__row-label">THE GATE</span>
          <span className="office-deck__row-value">SNAPSHOT-GRADED</span>
          <span className="office-deck__row-note">
            Every knock graded green, yellow, or red; the full record stands in the Gate Log
            and in the Defense Record&rsquo;s gate section.
          </span>
        </div>
      </div>
    </>
  );

  const updateStatusBody = (
    <div className="office-deck__rows">
      <div className="office-deck__row">
        <span className="office-deck__row-label">CORE LINK</span>
        <span className="office-deck__row-value">{coreLabel}</span>
        <span className="office-deck__row-note">The home core, as the stage holds it.</span>
      </div>
      <div className="office-deck__row">
        <span className="office-deck__row-label">BRAIN</span>
        <span className="office-deck__row-value">{aiOffline ? "DOWN — RETRY STANDING" : "LIVE"}</span>
        <span className="office-deck__row-note">The cloud legs of the brain order, as the stage last read them.</span>
      </div>
      <div className="office-deck__row">
        <span className="office-deck__row-label">PHONE BRAIN</span>
        <span className="office-deck__row-value">{phoneBrainLabel}</span>
        <span className="office-deck__row-note">{phoneBrainLive ? "Answering on its leg of the order." : "Not answering on this read."}</span>
      </div>
      <div className="office-deck__row">
        <span className="office-deck__row-label">BRAIN ADDRESS</span>
        <span className="office-deck__row-value">{brainAddress || "—"}</span>
        <span className="office-deck__row-note">The wired address his stage is set to.</span>
      </div>
      <div className="office-deck__row">
        <span className="office-deck__row-label">NETWORK</span>
        <span className="office-deck__row-value">{online ? "ONLINE" : "OFFLINE"}</span>
        <span className="office-deck__row-note">The browser&rsquo;s own word for the link.</span>
      </div>
      <div className="office-deck__row">
        <span className="office-deck__row-label">DECK CLOCK</span>
        <span className="office-deck__row-value">{clock}</span>
        <span className="office-deck__row-note">The deck&rsquo;s own clock, kept live.</span>
      </div>
      <div className="office-deck__row">
        <span className="office-deck__row-label">DEPLOY STATE</span>
        <span className="office-deck__row-value">{coreStatus === "connected" ? "CORE LINKED — THIS COPY ANSWERS TO THE CORE" : "THIS COPY STANDS ALONE"}</span>
        <span className="office-deck__row-note">
          Read from the link state itself; a copy the core has not linked says so plainly.
        </span>
      </div>
      {/* THE WORKING DOORS (the same owner finding): the
          state readouts above are read-only by nature; the
          doors to the surfaces they describe stand here. */}
      <div className="office-deck__cmdbar" role="group" aria-label="Update status — the working doors">
        <button type="button" className="office-deck__cmd" onClick={() => setDisplayOpen(true)}>
          Display &amp; Link
        </button>
        <button type="button" className="office-deck__cmd" onClick={onOpenNotifications}>
          Notifications
        </button>
        <button type="button" className="office-deck__cmd" onClick={onOpenDevice}>
          This Device
        </button>
      </div>
    </div>
  );

  /* THE NEWS IS A FEED, NOT A TOOL (the same audit): it
     carries no controls of its own, and its face says so —
     a read-only watch over the sector record and the
     defense history, labeled on its face. */
  const newsBody = (
    <>
      <p className="office-deck__note">
        READ-ONLY FEED — the watch and the record, as they stand. Nothing here is a control.
      </p>
      <DeckCombatNews />
    </>
  );

  /* THE ANALYTICS SCREEN (owner order 2026-12-14 ~16:27
     CST): the analytical trace of the seat's measured
     speech level and the DNA area's spinning helix, in
     the stage container box like the other windows —
     DeckAnalytics.tsx carries it. */
  const analyticsBody = <DeckAnalytics level={level} />;

  /* THE YOUTUBE PLAYER (owner order 2026-12-14 ~16:27
     CST): the deck's own player box, on the house's embed
     road — DeckYouTube.tsx carries it. */
  const youtubeBody = <DeckYouTube />;

  const radarReadings = (
    <>
      {radarStats}
      {warnings.length ? (
        <ul className="office-deck__warning-list">
          {warnings.map((warning) => (
            <li key={warning} className="office-deck__warning">
              {warning}
            </li>
          ))}
        </ul>
      ) : (
        <p className="office-deck__calm">ALL QUIET — no standing flags on this stage.</p>
      )}
      <div className="office-deck__sensors">
        <span className={`office-deck__sensor${sensors?.camera ? " is-on" : ""}`}>CAM</span>
        <span className={`office-deck__sensor${sensors?.mic ? " is-on" : ""}`}>MIC</span>
        <span className={`office-deck__sensor${sensors?.hands ? " is-on" : ""}`}>HANDS</span>
        <span className={`office-deck__sensor${aiOffline ? "" : " is-on"}`}>
          {aiOffline ? "BRAIN DOWN" : "BRAIN LIVE"}
        </span>
      </div>
    </>
  );

  const radarBody = (
    <>
      {radarDisc}
      {radarReadings}
    </>
  );

  const cleanerBody = (
    <>
      {!cleanerIntelRead ? (
        <p className="office-deck__note">
          The findings store did not answer from this copy — nothing is shown here
          rather than a guess.
        </p>
      ) : cleanerFindings && cleanerFindings.length > 0 ? (
        <div className="office-deck__rows">
          {cleanerFindings.map((finding, i) => (
            <div key={`${finding.at}-${i}`} className="office-deck__row">
              <span className="office-deck__row-label">{finding.at || "UNDATED"}</span>
              <span className="office-deck__row-value">{finding.fileName}</span>
              <span className="office-deck__row-note">{finding.vector}</span>
            </div>
          ))}
        </div>
      ) : (
        <p className="office-deck__note">
          No findings stand yet. The cleaner is being proven in its own room. When it
          works a system with the client&rsquo;s research consent, its verified findings
          land here — the harmful file&rsquo;s name, and how the threat got in — and the
          construct learns from them.
        </p>
      )}
      <div className="office-deck__cmdbar" role="group" aria-label="Cleaner link doors">
        <button
          type="button"
          className="office-deck__cmd"
          disabled={!cleanerLinkUrl}
          onClick={() => {
            if (cleanerLinkUrl) void navigator.clipboard?.writeText(cleanerLinkUrl);
          }}
        >
          Copy the Cleaner Link
        </button>
        <button
          type="button"
          className="office-deck__cmd"
          disabled={!cleanerLinkUrl}
          onClick={() => {
            if (cleanerLinkUrl) window.open(cleanerLinkUrl, "_blank", "noopener");
          }}
        >
          Open the Cleaner
        </button>
      </div>
      {!cleanerLinkUrl && (
        <p className="office-deck__note">
          The cleaner link is not set yet — it stands in the server store when the
          cleaner is proven, and these doors open. The deck never sends the link
          itself: it copies it for him to send.
        </p>
      )}
    </>
  );

  const rosterBody = (
    <>
<div className="office-deck__gods">
              {ROSTER.map((god) => {
                const inner = (
                  <>
                    {hasIgboSymbol(god.id) ? (
                      /* SYMBOLS, NOT PICTURES (owner order
                         2026-12-14): the Alusi and Ikenga
                         carry their emblems in the roster —
                         the generated face portraits stand
                         in the record, unrendered. */
                      <IgboSymbol id={god.id} className="office-deck__god-img office-deck__god-symbol" />
                    ) : god.id && DECK_GOD_PORTRAITS[god.id] ? (
                      <img
                        className={
                          god.id === "king-zero"
                            ? `office-deck__god-img king-emblem-animated${kingSpeaking ? " is-speaking" : ""}`
                            : "office-deck__god-img"
                        }
                        src={DECK_GOD_PORTRAITS[god.id]}
                        alt=""
                        draggable={false}
                      />
                    ) : (
                      <span className="office-deck__sigil">{god.sigil}</span>
                    )}
                    <span className="office-deck__god-main">
                      <span className="office-deck__god-name">{god.name}</span>
                      <span className="office-deck__god-role">{god.role}</span>
                    </span>
                    <span className="office-deck__god-state">
                      <span
                        className={`office-deck__dot${god.center ? " office-deck__dot--gold" : ""}`}
                        aria-hidden="true"
                      />
                      {god.state}
                    </span>
                  </>
                );
                const className = `office-deck__god${god.center ? " office-deck__god--center" : ""}`;
                // Every row is a door: the King returns the
                // center to himself; a figure of the order —
                // Chukwu at the top included — opens their
                // view in it. (The null row stood for the
                // generic name that stood first until his
                // order of 2026-12-14 named Chukwu at the
                // top; no row carries it now.)
                if (god.id === null) {
                  return (
                    <div key={god.name} className={className}>
                      {inner}
                    </div>
                  );
                }
                return (
                  <button
                    key={god.name}
                    type="button"
                    className={`${className} office-deck__god--button`}
                    aria-pressed={centerGodId === god.id || (god.id === "king-zero" && centerGodId === null)}
                    onClick={() => setCenterGodId(god.id === "king-zero" ? null : god.id)}
                  >
                    {inner}
                  </button>
                );
              })}
            </div>
    </>
  );
  const notificationsBody = (
    <>
<p className="office-deck__note">
              His notifications stand in their own window — the house&rsquo;s announcements and
              alerts, as they are written. Nothing is summarized into this panel that the window
              does not hold.
            </p>
            <button type="button" className="office-deck__opt office-deck__opt--inline" onClick={onOpenNotifications}>
              <span className="office-deck__sigil">NT</span>
              <span>
                Open the Box
                <span className="office-deck__opt-sub">Announcements &amp; alerts</span>
              </span>
            </button>
    </>
  );
  const linkMonitorBody = (
    <>
<p className="office-deck__note">
              UNAVAILABLE — THE LINK FLOW DOES NOT STAND YET. His monitoring seat for the
              device cleaner links — the consent based scans that go out from the IEM
              site. Every number here is real, or it does not stand.
            </p>
            <div className="office-deck__radar-stats" role="group" aria-label="Cleaner link numbers">
              <div className="office-deck__radar-stat">
                <span className="office-deck__radar-stat-label">Invites sent</span>
                <strong>0</strong>
              </div>
              <div className="office-deck__radar-stat">
                <span className="office-deck__radar-stat-label">Links opened</span>
                <strong>0</strong>
              </div>
              <div className="office-deck__radar-stat">
                <span className="office-deck__radar-stat-label">Scans run</span>
                <strong>0</strong>
              </div>
              <div className="office-deck__radar-stat">
                <span className="office-deck__radar-stat-label">Harmful findings</span>
                <strong key={cleanerIntelRead ? (cleanerFindings?.length ?? 0) : "down"}>{cleanerIntelRead ? (cleanerFindings?.length ?? 0) : "STORE DID NOT ANSWER"}</strong>
              </div>
              <div className="office-deck__radar-stat">
                <span className="office-deck__radar-stat-label">Client decisions</span>
                <strong>0</strong>
              </div>
            </div>
            <p className="office-deck__note">
              THE LINK FLOW DOES NOT STAND YET — the desk and the consent store stand in
              the IEM office, and no invites have been sent, so the flow counts stand at
              zero, honestly. When the flow stands, every number here reads from the
              Cleaner Results store itself. The harmful count reads the consented
              findings this copy holds — the same store the Cleaner Intelligence panel
              above reads.
            </p>
    </>
  );
  const bodyRepairBody = (
    <>
{!bodyRepairRead ? (
              <p className="office-deck__note">
                The library store did not answer from this copy — nothing is shown here
                rather than a guess.
              </p>
            ) : (
              <p className="office-deck__note">
                {(bodyRepairProven ?? 0) === 0
                  ? "No proven entries stand yet — the library is being built. "
                  : `${bodyRepairProven} proven ${bodyRepairProven === 1 ? "entry stands" : "entries stand"} on the shelves. `}
                {(bodyRepairTheory ?? 0) > 0
                  ? `${bodyRepairTheory} in the science lab, labeled THEORY — not proven, never presented as fact.`
                  : "Nothing stands in the science lab under THEORY."}{" "}
                Cell regeneration, nanomedicine, DNA reconstruction and rejuvenation — what
                stands at proof-of-concept stands on the shelves with its source named;
                the rest stands separated, in theory.
              </p>
            )}
            <button
              type="button"
              className="office-deck__opt office-deck__opt--inline"
              onClick={onOpenBodyRepair}
            >
              <span className="office-deck__sigil">BR</span>
              <span>
                Open the Library
                <span className="office-deck__opt-sub">
                  The shelves and the science lab, in their places
                </span>
              </span>
            </button>
    </>
  );

  // THE STATE WINDOW'S BODY: every readout that stood in
  // the phone column over the menu, in one place — the
  // tiles, the instruments, the grid-down rows, the radar.
  const stateWindowBody = (
    <>
      {tilesBlock}
      <h3 className="office-deck__subheading">Defense Record — hack events first</h3>
      {defenseBody}
      <h3 className="office-deck__subheading">Instruments — measured on this stage</h3>
      {instrumentsBody}
      <h3 className="office-deck__subheading">Grid-Down — what stands without the grid</h3>
      {readinessBlock}
      <h3 className="office-deck__subheading">Radar — the sweep picture</h3>
      {radarBody}
      <h3 className="office-deck__subheading">Brain Path — the order of answer</h3>
      {brainPathBody}
      <h3 className="office-deck__subheading">Gate Activity — knocks &amp; grades</h3>
      {gateBody}
      <h3 className="office-deck__subheading">The Study Shelf — the record, by standing</h3>
      {shelfBody}
    </>
  );

  /* THE FOCUS ACTIONS (owner order, voice call 2026-12-14):
     a symbol's working controls, mapped ONLY from the
     system's real ability inventory — the deck's own
     openers, nothing invented. An ability with no real
     function behind it stands in the view as information
     (the record lines), never as a button. Chukwu and the
     presences carry no controls at all: the Source is
     named, not operated, and the presences are presences. */
  const focusActionsFor = (id: string): DeityFocusAction[] => {
    const act = (label: string, sub: string, fn?: () => void): DeityFocusAction[] =>
      fn ? [{ label, sub, onClick: () => { setCenterGodId(null); fn(); } }] : [];
    switch (id) {
      case "ala":
        return act("Open the Study Library", "Keeper of omenala — the law of the land stands in his study", onOpenBodyRepair);
      case "amadioha":
        return [
          ...act("Open Agamoss Security", "The watch at the gate — thunder over the door", onOpenAgamoss),
          ...act("Open the Event Log", "The swift judgment — the door's own record", onOpenEventLog),
        ];
      case "anyanwu":
        return act("Open Display & Link", "The sun sees across the land — the display and its links", () => setDisplayOpen(true));
      case "ikenga":
        return act("Open This Device", "Personal power at work — what this machine carries", onOpenDevice);
      case "agamoss":
        return act("Open Agamoss Security", "His own post — the capability map and the watch", onOpenAgamoss);
      case "king-zero":
        return [
          ...act("This Device", "What Augie understands", onOpenDevice),
          ...act("Display & Link", "The display and its links", () => setDisplayOpen(true)),
          ...act("Agamoss Security", "The watch at the gate", onOpenAgamoss),
          ...act("Construct Roster", "The order, standing in its window", onOpenRoster),
          ...act("Sentinel Unit", "The sentinel's post", onOpenSentinel),
          ...act("Event Log", "The door's record", onOpenEventLog),
          ...act("Notifications", "His box", onOpenNotifications),
          ...act("Settings", "The construct's settings", onOpenSettings),
          ...act("THE DNA AREA", "The record of the blood — owner only", onOpenDnaArea),
        ];
      default:
        return [];
    }
  };
  const DIRECTABLE = new Set(["ala", "amadioha", "anyanwu", "idemili", "agwu", "ikenga", "agamoss", "king-zero"]);

  // THE OPEN BOXES (owner's layout law, 2026-12-14 ~14:56
  // CST): every panel's door opens the SAME body that
  // stands in the panel, big, in its own window over the
  // stage. The panel itself never moves — closing the
  // window returns to the grid exactly as it stood.
  // THE MORNING BOARDS' EXTRAS (owner order, voice call
  // 2026-12-15): the readiness board's deck-side legs read
  // the same props the deck already stands on — nothing new
  // is fetched for them, and each reads its honest state.
  const morningExtras: SystemsBoardExtras = {
    coreLabel,
    coreLive: coreStatus === "connected",
    aiOffline,
    phoneBrainLabel,
    phoneBrainLive,
    defenseWords: `${defenseTotals.attempts} attempts · ${defenseTotals.blocked} blocked · ${defenseTotals.detected} detected · ${defenseTotals.penetrated} penetrated — the standing register`,
    cleanerWords: cleanerIntelRead
      ? `${cleanerFindings?.length ?? 0} findings stand on the desk`
      : "UNAVAILABLE — the cleaner's store did not answer this copy",
    cleanerLive: !!cleanerIntelRead,
    cleanerLinkWords: cleanerLinkUrl
      ? "A device link stands on the desk"
      : "UNAVAILABLE — THE LINK FLOW DOES NOT STAND YET: the far side of the flow does not answer, so no link can be made",
  };
  const hackReportsBody = <HackReportsBody state={morningState} />;
  const localCheckBody = <LocalCheckBody state={morningState} />;
  const systemsBoardBody = <SystemsBoardBody state={morningState} extras={morningExtras} />;
  // THE COMBAT SET'S WALL MATERIAL (owner order, voice
  // call 2026-12-15): in the COMBAT set the band carries
  // the Defense Master — Algorithms by Hack Class, the
  // wall's own surface (GridDefenseMaster) riding the same
  // getGridWall read the morning boards ride — and a Grid
  // Command Wall panel carrying the wall's live sections
  // from that same read: its sources and their states, the
  // record chain, Ogugu's numbers, the canaries and the
  // standing alerts. When the read does not stand, both
  // bodies say UNAVAILABLE in plain words — never a guessed
  // green. The wall's working controls (the signings, the
  // vault, the blocks) stand in the wall's own window on
  // its standing road — the stage's cog, Records & safety,
  // Grid Command Wall — and this panel says so.
  const wallView = boardViewOf(morningState);
  const defenseMasterBody = wallView ? (
    <>
      <DefenseMasterPanel view={wallView} />
      <ApplicationPanel />
    </>
  ) : (
    <p className="office-deck__empty">
      UNAVAILABLE — THE WALL&rsquo;S READ DOES NOT STAND ON THIS COPY, SO THE ALGORITHMS DO NOT STAND EITHER.
    </p>
  );
  const gridWallBody = wallView ? (
    <>
      <div className="office-deck__rows">
        {wallView.sources.map((source) => (
          <div className="office-deck__row" key={source.id}>
            <span className="office-deck__row-label">{source.label}</span>
            <span className="office-deck__row-value">{String(source.state).toUpperCase()}</span>
            <span className="office-deck__row-note">{source.words}</span>
          </div>
        ))}
        <div className="office-deck__row">
          <span className="office-deck__row-label">RECORD CHAIN</span>
          <span className="office-deck__row-value">
            {wallView.chain.count} ENTRIES · {wallView.chain.lastVerify ? (wallView.chain.lastVerify.ok ? "VERIFIED" : "BREAK STANDS") : "NOT VERIFIED"}
          </span>
          <span className="office-deck__row-note">The hash-chained log, Ofo&rsquo;s keeping.</span>
        </div>
        <div className="office-deck__row">
          <span className="office-deck__row-label">CANARIES</span>
          <span className="office-deck__row-value">{wallView.canaries.length} PLANTED</span>
          <span className="office-deck__row-note">Ọnyà watches them; a touched canary names itself in the alerts.</span>
        </div>
        <div className="office-deck__row">
          <span className="office-deck__row-label">ALERTS</span>
          <span className="office-deck__row-value">{wallView.alerts.length} STANDING</span>
          <span className="office-deck__row-note">
            The alert road reads {wallView.alertChannel.configured ? "CONFIGURED" : "NOT CONFIGURED"} — {wallView.alertChannel.words}
          </span>
        </div>
        <div className="office-deck__row">
          <span className="office-deck__row-label">INCIDENTS</span>
          <span className="office-deck__row-value">{wallView.incidents.length} ON THE RECORD</span>
          <span className="office-deck__row-note">Correlated by Njikọ from the wall&rsquo;s own legs.</span>
        </div>
      </div>
      {wallView.stats.length > 0 && (
        <>
          <h3 className="office-deck__subheading">Ogugu — the numbers, from the core&rsquo;s samples</h3>
          <div className="office-deck__rows">
            {wallView.stats.map((stat) => (
              <div className="office-deck__row" key={stat.metric}>
                <span className="office-deck__row-label">{stat.metric}</span>
                <span className="office-deck__row-value">
                  LATEST {stat.latest ?? "—"}/HR · MEDIAN {stat.median ?? "—"} · EWMA {stat.ewma === null ? "—" : stat.ewma.toFixed(2)}
                </span>
                <span className="office-deck__row-note">{stat.verdict}</span>
              </div>
            ))}
          </div>
        </>
      )}
      <p className="office-deck__morning-note">
        The full wall — with its working controls — stands on its standing road: the stage&rsquo;s
        cog, Records &amp; safety, Grid Command Wall. This panel is its live material, read from
        the same read the wall itself makes.
      </p>
    </>
  ) : (
    <p className="office-deck__empty">
      UNAVAILABLE — THE WALL&rsquo;S READ DOES NOT STAND ON THIS COPY.
    </p>
  );
  // AGAMOSS'S STANDING STRIP, in its window form: the same
  // living python and the same real-record line that stand
  // under the seat's frame on the desktop — the body his
  // options door opens (on the phone the strip itself
  // stands down entirely, by his order of 2026-12-15).
  const agamossBody = (
    <div className="office-deck__agamoss-front office-deck__agamoss-front--window" role="group" aria-label="Agamoss — head of security">
      <div className="office-deck__agamoss-serpent" aria-hidden="true">
        <AgamossSerpent />
      </div>
      <div className="office-deck__agamoss-state">
        <span className="office-deck__agamoss-name">AGAMOSS — HEAD OF SECURITY</span>
        <span className="office-deck__agamoss-line">
          ON WATCH — DEFENSE RECORD: {defenseTotals.attempts} ATTEMPTS · {defenseTotals.blocked}{" "}
          BLOCKED · {defenseTotals.penetrated} PENETRATED ·{" "}
          {warnings.length > 0 ? `${warnings.length} WARNING${warnings.length === 1 ? "" : "S"} STANDING` : "NO WARNINGS STANDING"}
        </span>
      </div>
    </div>
  );

  const STANDING_BOXES: Record<string, { title: string; body: ReactNode }> = {
    "hack-reports": { title: "The Hack Reports", body: hackReportsBody },
    "local-check": { title: "Local Hacking Check", body: localCheckBody },
    "systems-board": { title: "Systems All Running", body: systemsBoardBody },
    agamoss: { title: "Agamoss — On Watch", body: agamossBody },
    "defense-master": { title: "Algorithms by Hack Class", body: defenseMasterBody },
    "grid-wall": { title: "Grid Command Wall", body: gridWallBody },
    tiles: { title: "Standing Readouts", body: tilesBlock },
    cleaner: { title: "Cleaner Intelligence", body: cleanerBody },
    "link-monitor": { title: "Cleaner Link Monitor", body: linkMonitorBody },
    "body-repair": { title: "Body Repair Library", body: bodyRepairBody },
    shelf: { title: "The Study Shelf", body: shelfBody },
    roster: { title: "The System — Full Roster", body: rosterBody },
    notifications: { title: "Notifications", body: notificationsBody },
    "grid-down": { title: "Grid-Down Readiness", body: readinessBlock },
    defense: { title: "Defense Record", body: defenseBody },
    instruments: { title: "Instruments", body: instrumentsBody },
    "brain-path": { title: "Brain Path", body: brainPathBody },
    ground: { title: "His Ground — Nodes & Links", body: mapBody },
    radar: { title: "Radar", body: radarBody },
    gate: { title: "Gate Activity", body: gateBody },
    analytics: { title: "Analytics", body: analyticsBody },
    youtube: { title: "YouTube Player", body: youtubeBody },
  };
  // THE COMBAT BOXES (the same order): the combat panels'
  // own boxes, plus the panels that stay (the Defense
  // Record, the Radar, the roster, his box, the readiness)
  // and the Cleaner desk the offensive panel doors to.
  const COMBAT_BOXES: Record<string, { title: string; body: ReactNode }> = {
    "hack-reports": { title: "The Hack Reports", body: hackReportsBody },
    "local-check": { title: "Local Hacking Check", body: localCheckBody },
    "systems-board": { title: "Systems All Running", body: systemsBoardBody },
    agamoss: { title: "Agamoss — On Watch", body: agamossBody },
    "offensive-tools": { title: "Offensive Tools", body: offensiveBody },
    "defensive-tools": { title: "Defensive Tools", body: defensiveBody },
    "update-status": { title: "Update Status", body: updateStatusBody },
    "current-news": { title: "Current News", body: newsBody },
    defense: { title: "Defense Record", body: defenseBody },
    radar: { title: "Radar", body: radarBody },
    roster: { title: "The System — Full Roster", body: rosterBody },
    notifications: { title: "Notifications", body: notificationsBody },
    "grid-down": { title: "Grid-Down Readiness", body: readinessBlock },
    cleaner: { title: "Cleaner Intelligence", body: cleanerBody },
    analytics: { title: "Analytics", body: analyticsBody },
    youtube: { title: "YouTube Player", body: youtubeBody },
  };
  // ONE BOX MAP FOR EVERY SET (owner order, voice call
  // 2026-12-15 — the panel sets): the menu doors must open
  // their boxes in whichever set stands, so the standing
  // and combat maps stand merged — a door never opens
  // nothing because the set changed. Shared keys carry the
  // same bodies in both maps, so nothing changes hands.
  // Swapping sets still closes the open box (chooseDeckSet).
  const BOXES: Record<string, { title: string; body: ReactNode }> = {
    ...STANDING_BOXES,
    ...COMBAT_BOXES,
  };
  const openBox = openBoxId ? (BOXES[openBoxId] ?? null) : null;

  const seatAside =
    displayOpen || stateOpen || groundOpen || cleanerOpen || openBoxId !== null || stageWindowOpen;

  return (
    <div className={`office-deck-page${seatAside ? " office-deck-page--aside" : ""}${stageWindowOpen ? " office-deck-page--stage-window" : ""}${stageWindowMaximized ? " office-deck-page--window-max" : ""}${combatMode ? " office-deck-page--combat" : ""}`}>
      <header className="office-deck__topbar">
        {/* THE HAMBURGER (owner's layout law, 2026-12-14
            ~14:56 CST): the window list leaves the standing
            grid for the three lines. Choosing a window opens
            it inside the stage; the seat steps aside and
            stays on top; closing returns the stage whole. */}
        {!locked && (
          <button
            type="button"
            className="office-deck__menu-button"
            aria-label="Deck menu — the windows"
            aria-expanded={menuOpen}
            onClick={() => {
              setMenuMinimized(false);
              setMenuOpen((open) => !open);
            }}
          >
            <span className="office-deck__menu-line" aria-hidden="true" />
            <span className="office-deck__menu-line" aria-hidden="true" />
            <span className="office-deck__menu-line" aria-hidden="true" />
          </button>
        )}
        {/* THE PHONE NAME (owner correction 2026-12-11
            ~11:46 CST): on the phone form the top-center
            name reads K30 — this element stands only there;
            the desktop topbar keeps its brand block. */}
        <div className="office-deck__phone-name" aria-hidden="true">
          K30
        </div>
        <div className="office-deck__brand">
          {/* THE PEOPLE'S SYMBOL IN THE TOP-LEFT CORNER
              (owner order 2026-12-14 13:17–13:18 CST): the
              corner mark is the ANIMATED winged-sun ring form
              from the layered build — the winged sun at the
              composed symbol's heart — standing in the brand
              mark's place: idle wing sway and glow breathing,
              and while King Zero speaks the wings take the
              voice and the glow rides the measured level (the
              stage's bridge, handed down as kingBridge). The
              full composed cover mark stands static where it
              already lives (his wallpaper and cover); it is a
              flat raster and cannot be layered in this pass —
              stated in the pass report. No white ground: the
              layered build is transparent and the rain and
              the deck's black show through it. */}
          <div className="office-deck__brand-mark">
            <KingEmblem
              speaking={kingSpeaking}
              bridge={kingBridge}
              className="king-emblem--corner"
            />
          </div>
          <div>
            <h1 className="office-deck__title">
              OFFICE <span>COMMAND DECK</span>
            </h1>
            <div className="office-deck__brand-sub">
              IEM Corporation · King Zero · Mobile, Alabama
            </div>
          </div>
        </div>
        <div className="office-deck__mode" role="status">
          MODE · {deckSet === "combat" ? "COMBAT" : deckSet === "educational" ? "EDUCATIONAL" : MODE_NAMES[stance]}
        </div>
        {/* THE PANEL SET SWITCHER (owner order, voice call
            2026-12-15): one control, three named sets —
            HOME (his morning order), COMBAT (the defense
            and offense mechanisms lead; the combat switch
            of 2026-12-14 grown into the switcher), and
            EDUCATIONAL (the Study Shelf and the learning
            panels lead). One tap swaps the whole panel set
            around the seat; the seat and the talk bar never
            move, and Gate Activity holds the readout rail
            in every set. */}
        {!locked && (
          <div className="office-deck__set-switcher" role="group" aria-label="Panel set — home, combat, or educational">
            {(
              [
                ["home", "HOME"],
                ["combat", "COMBAT"],
                ["educational", "EDUCATIONAL"],
              ] as const
            ).map(([set, label]) => (
              <button
                key={set}
                type="button"
                className={`office-deck__set-button${deckSet === set ? " is-on" : ""}`}
                aria-pressed={deckSet === set}
                aria-label={`Panel set ${label}${deckSet === set ? " — standing" : ""}`}
                onClick={() => chooseDeckSet(set)}
              >
                {label}
              </button>
            ))}
          </div>
        )}
        <div className="office-deck__clockbox">
          <div className="office-deck__clock">{clock}</div>
          <div className="office-deck__dateline">{dateLine}</div>
        </div>
      </header>

      {/* THE MENU (the same law): the window list, in its
          own box under the three lines. A choice fires the
          standing opener and closes the menu; the window
          itself opens inside the stage. The readout doors
          stand on the phone form (their dress), where the
          windows are the phone's standing road to them. */}
      {/* THE MENU IS A WINDOW UNDER THE THREE LINES (owner
          order 2026-12-14 ~19:06 EST): he opened the menu
          and it "opened up all the way to the right." The
          menu stands as a window anchored directly under
          the hamburger control — its own window bar with
          minimize and close, the deck's window discipline —
          never a full-width sheet, never a right-edge
          drawer. Minimized, it folds to its chip under the
          three lines; the chip reopens it. */}
      {!locked && menuOpen && !menuMinimized && (
        <>
          <div
            className="office-deck__menu-backdrop"
            aria-hidden="true"
            onClick={() => setMenuOpen(false)}
          />
          <nav className="office-deck__menu" aria-label="Deck menu — the windows">
            <div className="office-deck__menu-bar">
              <span className="office-deck__menu-title">Deck Menu — The Windows</span>
              <span className="office-deck__menu-buttons">
                <button
                  type="button"
                  className="office-deck__menu-button-small"
                  aria-label="Minimize the deck menu"
                  onClick={() => setMenuMinimized(true)}
                >
                  –
                </button>
                <button
                  type="button"
                  className="office-deck__menu-button-small"
                  aria-label="Close the deck menu"
                  onClick={() => setMenuOpen(false)}
                >
                  ×
                </button>
              </span>
            </div>
            <div className="office-deck__menu-body">
            {(
              [
                { sigil: "DV", name: "This Device", sub: "What Augie understands", fn: onOpenDevice, door: false },
                { sigil: "DL", name: "Display & Link", sub: "This screen, live", fn: () => setDisplayOpen(true), door: false },
                { sigil: "AG", name: "Agamoss Security", sub: "Perimeter watch", fn: onOpenAgamoss, door: false },
                { sigil: "CR", name: "Construct Roster", sub: "As configured", fn: onOpenRoster, door: false },
                { sigil: "SN", name: "Sentinel Unit", sub: "The core's scanners", fn: onOpenSentinel, door: false },
                { sigil: "EV", name: "Event Log", sub: "The gate's record", fn: onOpenEventLog, door: false },
                { sigil: "NT", name: "Notifications", sub: "His box — announcements & alerts", fn: onOpenNotifications, door: false },
                { sigil: "ST", name: "Settings", sub: "His settings, one tap", fn: onOpenSettings, door: false },
                ...(onOpenDnaArea
                  ? [{ sigil: "DNA", name: "THE DNA AREA", sub: "The record of the blood — owner only", fn: onOpenDnaArea, door: false }]
                  : []),
                { sigil: "DS", name: "Deck State", sub: "The readouts, in their window", fn: () => setStateOpen(true), door: true },
                { sigil: "HG", name: "His Ground", sub: "Nodes & links, in their window", fn: () => setGroundOpen(true), door: true },
                { sigil: "CI", name: "Cleaner Intelligence", sub: "His cleaner desk, in its window", fn: () => setCleanerOpen(true), door: true },
                // The Body Repair door: the stage's own
                // window road where the stage wires it, and
                // the deck's own box where it does not — the
                // library is findable in his options either
                // way (owner order, voice call 2026-12-15).
                { sigil: "BR", name: "Body Repair Library", sub: "His study library, in its window", fn: onOpenBodyRepair ?? (() => setOpenBoxId("body-repair")), door: true },
                // THE MORNING DOORS (owner order, voice call
                // 2026-12-15): every panel that left the
                // opening view stands behind this menu — the
                // morning boards, the charts, the roster, the
                // shelf, the link monitor in its honest state,
                // and Agamoss's standing line. One tap on the
                // lines, one tap on the door: the same two
                // taps a window takes anywhere on the deck,
                // on the phone as on the desktop.
                { sigil: "HR", name: "The Hack Reports", sub: "Akụkọ's filed round, in its window", fn: () => setOpenBoxId("hack-reports"), door: true },
                { sigil: "LC", name: "Local Hacking Check", sub: "The local watch verdict, in its window", fn: () => setOpenBoxId("local-check"), door: true },
                { sigil: "SR", name: "Systems All Running", sub: "Every standing system, in its window", fn: () => setOpenBoxId("systems-board"), door: true },
                { sigil: "AW", name: "Agamoss — On Watch", sub: "His standing line and the defense record", fn: () => setOpenBoxId("agamoss"), door: true },
                { sigil: "DR", name: "Defense Record", sub: "The hack attempts, in numbers, in its window", fn: () => setOpenBoxId("defense"), door: true },
                { sigil: "DM", name: "Algorithms by Hack Class", sub: "The Defense Master — the Hexo boxes and Ogugu's numbers, in its window", fn: () => setOpenBoxId("defense-master"), door: true },
                { sigil: "GW", name: "Grid Command Wall", sub: "The wall's live material, in its window", fn: () => setOpenBoxId("grid-wall"), door: true },
                { sigil: "RD", name: "Radar", sub: "The security sweep picture, in its window", fn: () => setOpenBoxId("radar"), door: true },
                { sigil: "DT", name: "Standing Readouts", sub: "The standing readouts, in their window", fn: () => setOpenBoxId("tiles"), door: true },
                { sigil: "BP", name: "Brain Path", sub: "The brain's road and its legs, in its window", fn: () => setOpenBoxId("brain-path"), door: true },
                { sigil: "GA", name: "Gate Activity", sub: "The knocks and the grades, in its window", fn: () => setOpenBoxId("gate"), door: true },
                { sigil: "GD", name: "Grid-Down Readiness", sub: "What stands when the grid falls, in its window", fn: () => setOpenBoxId("grid-down"), door: true },
                { sigil: "FR", name: "The Full Roster", sub: "The system, name by name, in its window", fn: () => setOpenBoxId("roster"), door: true },
                { sigil: "SS", name: "The Study Shelf", sub: "The study area's record, in its window", fn: () => setOpenBoxId("shelf"), door: true },
                { sigil: "LM", name: "Cleaner Link Monitor", sub: "UNAVAILABLE — the link flow does not stand yet", fn: () => setOpenBoxId("link-monitor"), door: true },
              ] as Array<{ sigil: string; name: string; sub: string; fn: () => void; door: boolean }>
            ).map((item) => (
              <button
                key={item.sigil}
                type="button"
                className={`office-deck__opt${item.door ? " office-deck__opt--window-door" : ""}`}
                onClick={() => {
                  setMenuOpen(false);
                  item.fn();
                }}
              >
                <span className="office-deck__sigil">{item.sigil}</span>
                <span>
                  {item.name}
                  <span className="office-deck__opt-sub">{item.sub}</span>
                </span>
              </button>
            ))}
            </div>
          </nav>
        </>
      )}
      {!locked && menuOpen && menuMinimized && (
        <button
          type="button"
          className="office-deck__menu-chip"
          onClick={() => setMenuMinimized(false)}
        >
          Deck Menu — minimized · reopen
        </button>
      )}

      {/* THE MORNING BAND (owner order, voice call
          2026-12-15 ~08:15 CST; the login order made exact
          in the same call): the FIRST things on his eyes
          when he logs in, in this order — the Hack Reports,
          the Local Hacking Check, Systems All Running —
          standing above the defense and offense charts.
          Each board also opens big in its own window from
          its OPEN door and from the deck menu. */}
      {!locked && (
        <div className="office-deck__morning">
          <section className="office-deck__panel" data-morning="hack-reports" aria-label="The Hack Reports — the morning hack news, ranked">
            <h2 className="office-deck__heading">
              The Hack Reports{" "}
              <span className="office-deck__heading-right">AKỤKỌ — FILED ROUND</span>
              <button
                type="button"
                className="office-deck__open-door"
                aria-label="Open The Hack Reports big"
                onClick={() => setOpenBoxId("hack-reports")}
              >
                OPEN
              </button>
            </h2>
            {hackReportsBody}
          </section>
          <section className="office-deck__panel" data-morning="local-check" aria-label="Local Hacking Check — the local watch verdict">
            <h2 className="office-deck__heading">
              Local Hacking Check{" "}
              <span className="office-deck__heading-right">THE LOCAL WATCH</span>
              <button
                type="button"
                className="office-deck__open-door"
                aria-label="Open Local Hacking Check big"
                onClick={() => setOpenBoxId("local-check")}
              >
                OPEN
              </button>
            </h2>
            {localCheckBody}
          </section>
          <section className="office-deck__panel" data-morning="systems-board" aria-label="Systems All Running — the readiness board">
            <h2 className="office-deck__heading">
              Systems All Running{" "}
              <span className="office-deck__heading-right">TRUE STATE ONLY</span>
              <button
                type="button"
                className="office-deck__open-door"
                aria-label="Open Systems All Running big"
                onClick={() => setOpenBoxId("systems-board")}
              >
                OPEN
              </button>
            </h2>
            {systemsBoardBody}
          </section>
        </div>
      )}

      {/* THE MAIN ROW (the fixed console, owner order
          2026-12-14 ~12:03 CST): the grid and the instruments
          band stand side by side in one row that takes the
          screen's remaining height — the instruments as a
          right-hand column, so the seat's stage keeps its
          height instead of the page growing downward. */}
      <div className="office-deck__main">
      <div className={`office-deck__grid${locked ? " office-deck__grid--locked" : ""}`}>
        {!locked && (
        <div className="office-deck__col office-deck__col--left">
          {/* GATE ACTIVITY HOLDS THE RAIL (owner order,
              voice call 2026-12-15): "Gate Activity — I like
              to see that one; that one can be on the standard
              readout side." The gate's panel stands at the
              head of the left rail — the standard readout
              side — in every panel set, visible without a
              tap. The standing readouts that held this rail
              stand in his options now (the menu's Standing
              Readouts door, and the Deck State window as
              before); the Cleaner Intelligence desk stands
              behind its own doors. Nothing is deleted — the
              rail's ground goes to the gate, as he ordered. */}
          <section className="office-deck__panel" aria-label="Gate activity — the knocks at the gate">
            <h2 className="office-deck__heading">
              Gate Activity{" "}
              <span className="office-deck__heading-right">WHO KNOCKED</span>
              <button
                type="button"
                className="office-deck__open-door"
                aria-label="Open Gate Activity big"
                onClick={() => setOpenBoxId("gate")}
              >
                OPEN
              </button>
            </h2>
            {gateBody}
          </section>
          {combatMode && (
          <>
          {/* THE COMBAT LEFT RAIL (owner order 2026-12-14
              ~16:26 CST, the rail re-founded 2026-12-15):
              under the gate's panel, the offensive tools
              and the update status stand in combat. */}
          <section className="office-deck__panel office-deck__panel--combat" aria-label="Offensive tools — the construct's working doors">
            <h2 className="office-deck__heading">
              Offensive Tools{" "}
              <span className="office-deck__heading-right">COMBAT PROTOCOL</span>
              <button
                type="button"
                className="office-deck__open-door"
                aria-label="Open Offensive Tools big"
                onClick={() => setOpenBoxId("offensive-tools")}
              >
                OPEN
              </button>
            </h2>
            {offensiveBody}
          </section>
          <section className="office-deck__panel office-deck__panel--combat" aria-label="Update status — the construct's live state">
            <h2 className="office-deck__heading">
              Update Status{" "}
              <span className="office-deck__heading-right">LIVE STATE</span>
              <button
                type="button"
                className="office-deck__open-door"
                aria-label="Open Update Status big"
                onClick={() => setOpenBoxId("update-status")}
              >
                OPEN
              </button>
            </h2>
            {updateStatusBody}
          </section>
          </>
          )}
          {/* THE RAIL'S OLD TENANTS STAND IN HIS OPTIONS
              (owner orders, voice call 2026-12-15): the
              Standing Readouts and the Cleaner Intelligence
              desk no longer occupy the rail — the readouts
              open from the menu's Standing Readouts door
              (and stand in the Deck State window as they
              always have); the Cleaner desk opens from its
              CI menu door and its own window. The library
              panels and the Link Monitor stand behind their
              doors as the morning order placed them. Their
              bodies stand whole in their boxes; nothing is
              deleted — the rail belongs to Gate Activity. */}
        </div>
        )}

        <div className="office-deck__col office-deck__col--center">
          {/* THE KING'S GROUND STANDS DOWN (owner ruling
              2026-12-14 ~06:46 CST): the timed K30 presence
              that stood in this column above the seat no
              longer renders on this page — the seat below
              is the deck's one figure. The presence
              component, its clips, and its plate stand in
              the construct untouched; nothing is deleted. */}

          <section
            className="office-deck__panel office-deck__stage-panel"
            aria-label="The speaking seat — K30, its bar beneath it"
            ref={stagePanelRef}
          >
            <h2 className="office-deck__heading">
              The Speaking Seat · K30{" "}
              <span className="office-deck__heading-right">CHUKWU · THE SOURCE · BY NAME AND SYMBOL</span>
            </h2>
            <div className="office-deck__stage-frame">
              {children}
            </div>
              {/* THE OPEN BOX IN THE STAGE (owner's layout
                  law, 2026-12-14 ~14:56 CST): a panel's door
                  — or a window chosen from the menu — opens
                  HERE, inside the Matrix box, at a readable
                  size in its own frame. The seat steps to
                  the frame's left and stays foremost (the
                  aside dress); the talk bar's band at the
                  frame's foot stays clear and live. Minimize
                  folds the box to its chip on the frame's
                  edge; closing it returns the stage and the
                  grid exactly as they stood. */}
              {!locked && openBox && openBoxId && !boxMinimized && (
                <div className="office-deck__stage-window" role="dialog" aria-label={openBox.title}>
                  <div className="office-deck__stage-window-bar">
                    <span className="office-deck__stage-window-title">{openBox.title}</span>
                    <span className="office-deck__stage-window-buttons">
                      <button
                        type="button"
                        className="office-deck__stage-window-button"
                        aria-label={`Minimize ${openBox.title}`}
                        onClick={() => setBoxMinimized(true)}
                      >
                        –
                      </button>
                      <button
                        type="button"
                        className="office-deck__stage-window-button"
                        aria-label={`Close ${openBox.title}`}
                        onClick={() => setOpenBoxId(null)}
                      >
                        ×
                      </button>
                    </span>
                  </div>
                  <div className="office-deck__stage-window-body">{openBox.body}</div>
                </div>
              )}
              {!locked && openBox && openBoxId && boxMinimized && (
                <button
                  type="button"
                  className="office-deck__stage-window-chip"
                  onClick={() => setBoxMinimized(false)}
                >
                  {openBox.title} — minimized · reopen
                </button>
              )}
{/* AGAMOSS ON THE FRONT SCREEN, ALWAYS (owner
                order 2026-12-14 13:30 CST): the head of
                security stands on the front of the program —
                not in a panel you navigate to. His strip
                stands under the seat's frame on every deck
                view: the living python on his patrol, and
                his state read from the REAL record only —
                the defense register's standing totals and
                the stage's standing warnings. Nothing is
                invented for him: if something strikes, the
                record and the warnings are where it shows. */}
            <div className="office-deck__agamoss-front" role="group" aria-label="Agamoss — head of security, on the front screen">
              <div className="office-deck__agamoss-serpent" aria-hidden="true">
                <AgamossSerpent />
              </div>
              <div className="office-deck__agamoss-state">
                <span className="office-deck__agamoss-name">AGAMOSS — HEAD OF SECURITY</span>
                <span className="office-deck__agamoss-line">
                  ON WATCH — DEFENSE RECORD: {defenseTotals.attempts} ATTEMPTS · {defenseTotals.blocked}{" "}
                  BLOCKED · {defenseTotals.penetrated} PENETRATED ·{" "}
                  {warnings.length > 0 ? `${warnings.length} WARNING${warnings.length === 1 ? "" : "S"} STANDING` : "NO WARNINGS STANDING"}
                </span>
              </div>
            </div>
            {/* THE GOD VIEW (owner ruling 2026-12-11 ~10:44
                CST; re-seated 2026-12-14): a god called from
                the roster stands in the center, over the
                seat's panel — and the King stands smaller at
                the view's left, as he stands everywhere. The
                living stage stays mounted beneath: the seat
                does not stop for a visit. Return lands on
                the seat again — since his ruling of
                2026-12-14 the seat is the center's standing
                default, the deck's one figure. */}
            {/* THE SEAT'S BOX STANDS REMOVED (owner order
                2026-12-14 ~19:07 EST): the row of doors that
                stood under the seat's frame — Display & Link,
                Agamoss Security, Construct Roster, Sentinel
                Unit, Event Log, Notifications, Settings,
                Combat Mode, Analytics, YouTube Player — is
                gone at his word ("none of those options work
                anymore so we're wasting room"). The doors
                themselves stand where they always stood: the
                hamburger menu, the rails, and the combat
                panels' working doors. The frame flexes into
                the reclaimed height — no empty gap stands. */}
          </section>

          {/* THE CENTRE CARRIES THE SEAT ALONE (owner order
              2026-12-14 ~12:03 CST, superseding the same
              morning's consolidation placement): under the
              fixed console the stage panel takes the whole
              centre column — no void beneath the seat, and
              no panel stacked under it for the talk bar to
              crowd. His Notifications and the Grid-Down
              readiness stand in the right rail under the
              roster, each in its own pinned panel. */}

          {/* THE LOCK NOTE STANDS DOWN (owner order
              2026-12-12 ~02:14 CST): the locked phone
              screen carried an instruction line under the
              seat — "THE DECK IS LOCKED — the King stands,
              and the talk bar stands..." His word: "I don't
              need instructions. Nobody needs to see that."
              The note is gone entirely: the locked screen
              is the header, the seat with his icon row
              and talk bar, and the Osiris dock —
              nothing else. The locked state only ever
              stands on the phone form (the stage passes
              locked only there), so no desktop surface
              changes. */}
        </div>

        {!locked && (
        <div className="office-deck__col office-deck__col--right">
          {/* THE ROSTER STANDS DOWN FROM THE FRONT (owner
              order, voice call 2026-12-15): the Full Roster
              no longer occupies the opening view — he opens
              it when he wants it, from the deck menu's Full
              Roster door, in its own window. Its body stands
              whole in the roster box. */}

          {/* THE RAIL'S LOWER PANELS (owner order 2026-12-14
              ~12:03 CST): his Notifications and the Grid-Down
              readiness stand in the right rail, each pinned
              in its own panel with its own scroll, so no
              status line ever rides over another row's
              words. */}
          <section className="office-deck__panel" aria-label="Notifications — his box">
            <h2 className="office-deck__heading">
              Notifications <span className="office-deck__heading-right">HIS BOX</span>
            
              <button
                type="button"
                className="office-deck__open-door"
                aria-label="Open Notifications big"
                onClick={() => setOpenBoxId("notifications")}
              >
                OPEN
              </button>
            </h2>
            {notificationsBody}
          </section>

          {/* THE DEFENSIVE TOOLS FILL THE RAIL IN COMBAT
              (owner order, voice call 2026-12-15 — the gap
              fill pass): the rail under his Notifications
              stood black and empty in combat — his words:
              the defense tools "can be moved somewhere in
              the black area... fill up these black spots."
              The tools stand here now, under his box,
              stretched to the rail's foot by the combat
              dress in the sheet. They leave the instruments
              band, which keeps the Defense Record, the
              Current News, the Defense Master, the Wall and
              the Radar. One rendering of the body, as
              always — it stands in the rail, not the band. */}
          {combatMode && (
          <section className="office-deck__panel office-deck__panel--combat" aria-label="Defensive tools — the wall and the watch">
            <h2 className="office-deck__heading">
              Defensive Tools <span className="office-deck__heading-right">COMBAT PROTOCOL</span>

              <button
                type="button"
                className="office-deck__open-door"
                aria-label="Open Defensive Tools big"
                onClick={() => setOpenBoxId("defensive-tools")}
              >
                OPEN
              </button>
            </h2>
            {defensiveBody}
          </section>
          )}

          {/* GRID-DOWN STANDS IN HIS OPTIONS (owner order,
              voice call 2026-12-15 — informational out): the
              readiness rows are standing description, not a
              live instrument, so the panel leaves the rail.
              The rows stand whole behind the menu's GD door
              and in the Deck State window; the rail keeps
              his Notifications alone. */}
        </div>
        )}
      </div>

      {!locked && (
      <div className="office-deck__instruments">
        {/* THE BAND'S ORDER BY SET (owner orders, voice call
            2026-12-15 — the moves and the panel sets): HOME
            leads with the Instruments — "move it up
            somewhere I can see it better" — then the Defense
            Record and the Radar. COMBAT leads with the
            Defense Record and the Current News, then
            Algorithms by Hack Class and the Grid Command
            Wall material, then the Radar — and the Defensive
            Tools stand in the right rail under his
            Notifications (the gap fill pass, voice call
            2026-12-15).
            EDUCATIONAL leads with the Study Shelf and the
            Body Repair Library. Gate Activity stands in the
            left rail in every set; the Brain Path and His
            Ground stand in his options — informational
            panels behind their doors, whole and reachable. */}
        {deckSet === "home" && (
        <section className="office-deck__panel" aria-label="Instruments — the stage's real values">
          <h2 className="office-deck__heading">
            Instruments <span className="office-deck__heading-right">MEASURED ON THIS STAGE</span>

              <button
                type="button"
                className="office-deck__open-door"
                aria-label="Open Instruments big"
                onClick={() => setOpenBoxId("instruments")}
              >
                OPEN
              </button>
            </h2>
          {instrumentsBody}
        </section>
        )}

        {deckSet !== "educational" && (
        <>
        {/* THE DEFENSE RECORD, FIRST (owner order 2026-12-14
            ~12:03 CST: "statistics and charts, hack events
            first"). The numbers are the tree's own standing
            record (DEFENSE_RECORD in commandDeck.ts — the
            dated batteries Montu ran against this construct,
            stated there with their verification standard);
            the bars are drawn from those same entries, never
            from an invented series. The gate's live attempt
            counts stand in the Gate Log itself, one command
            away in this same band. */}
        <section className="office-deck__panel office-deck__panel--defense" aria-label="Defense record — the hack attempts, in numbers">
          <h2 className="office-deck__heading">
            Defense Record <span className="office-deck__heading-right">HACK EVENTS FIRST</span>
          
              <button
                type="button"
                className="office-deck__open-door"
                aria-label="Open Defense Record big"
                onClick={() => setOpenBoxId("defense")}
              >
                OPEN
              </button>
            </h2>
          {defenseBody}
        </section>

        {/* THE COMBAT BAND (owner order 2026-12-14 ~16:26
            CST; the tools moved by the gap fill pass,
            voice call 2026-12-15): in combat the current
            news stands in the band beside the Defense
            Record and the Radar, which stay. The defensive
            tools stand in the right rail under his
            Notifications — the black ground his eye caught
            there is theirs now. */}
        {combatMode && (
        <section className="office-deck__panel office-deck__panel--combat" aria-label="Current news — the watch and the record">
          <h2 className="office-deck__heading">
            Current News <span className="office-deck__heading-right">THE WATCH &amp; THE RECORD</span>

              <button
                type="button"
                className="office-deck__open-door"
                aria-label="Open Current News big"
                onClick={() => setOpenBoxId("current-news")}
              >
                OPEN
              </button>
            </h2>
          {newsBody}
        </section>
        )}

        {/* THE DEFENSE MASTER AND THE WALL, IN THE BAND
            (owner order, voice call 2026-12-15 — the COMBAT
            set): Algorithms by Hack Class — the Defense
            Master surface, the 23 Hexo boxes with their
            cure layers and Ogugu's live numbers — and the
            Grid Command Wall's live material stand in the
            band after the news, ahead of the Radar. Live
            boxes from real data; when the wall's read does
            not stand, the bodies say UNAVAILABLE. */}
        {combatMode && (
        <section className="office-deck__panel office-deck__panel--combat" aria-label="Algorithms by hack class — the defense master">
          <h2 className="office-deck__heading">
            Algorithms by Hack Class <span className="office-deck__heading-right">THE DEFENSE MASTER · HEXO BOXES</span>

              <button
                type="button"
                className="office-deck__open-door"
                aria-label="Open Algorithms by Hack Class big"
                onClick={() => setOpenBoxId("defense-master")}
              >
                OPEN
              </button>
            </h2>
          {defenseMasterBody}
        </section>
        )}
        {combatMode && (
        <section className="office-deck__panel office-deck__panel--combat" aria-label="Grid Command Wall — the wall's live material">
          <h2 className="office-deck__heading">
            Grid Command Wall <span className="office-deck__heading-right">THE WALL, LIVE</span>

              <button
                type="button"
                className="office-deck__open-door"
                aria-label="Open Grid Command Wall big"
                onClick={() => setOpenBoxId("grid-wall")}
              >
                OPEN
              </button>
            </h2>
          {gridWallBody}
        </section>
        )}

        <section className="office-deck__panel" aria-label="Radar — the security sweep picture">
          <h2 className="office-deck__heading">
            Radar <span className="office-deck__heading-right">THE SWEEP PICTURE</span>
          
              <button
                type="button"
                className="office-deck__open-door"
                aria-label="Open Radar big"
                onClick={() => setOpenBoxId("radar")}
              >
                OPEN
              </button>
            </h2>
          {/* THE RADAR STANDS WHOLE (owner order, voice
              call 2026-12-14): the disc on the left, its
              readings — purpose, numbers, flags, sensors —
              and the Gate Log door beside it, the whole
              panel at its natural height under the full
              height law: no scroll inside the panel, the
              page's own scroll carries him down to it. */}
          <div className="office-deck__radar-flex">
            {radarDisc}
            <div className="office-deck__radar-side">
              {radarReadings}
              <button type="button" className="office-deck__opt office-deck__opt--inline" onClick={onOpenEventLog}>
                <span className="office-deck__sigil">EV</span>
                <span>
                  Open the Gate Log
                  <span className="office-deck__opt-sub">Gate attempts &amp; the door&rsquo;s record</span>
                </span>
              </button>
            </div>
          </div>
        </section>

        </>
        )}

        {/* THE EDUCATIONAL SET'S BAND (owner order, voice
            call 2026-12-15): the Study Shelf leads, wide,
            and the Body Repair Library stands beside it —
            the learning panels at the front, as he ordered.
            Both stand whole in their boxes in every set. */}
        {deckSet === "educational" && (
        <section className="office-deck__panel office-deck__panel--span2" aria-label="The Study Shelf — the record, by standing">
          <h2 className="office-deck__heading">
            The Study Shelf <span className="office-deck__heading-right">THE RECORD, BY STANDING</span>
            <button
              type="button"
              className="office-deck__open-door"
              aria-label="Open The Study Shelf big"
              onClick={() => setOpenBoxId("shelf")}
            >
              OPEN
            </button>
          </h2>
          {shelfBody}
        </section>
        )}
        {deckSet === "educational" && (
        <section className="office-deck__panel" aria-label="Body Repair Library">
          <h2 className="office-deck__heading">
            Body Repair Library <span className="office-deck__heading-right">THE STUDY LIBRARY</span>
            <button
              type="button"
              className="office-deck__open-door"
              aria-label="Open Body Repair Library big"
              onClick={() => setOpenBoxId("body-repair")}
            >
              OPEN
            </button>
          </h2>
          {bodyRepairBody}
        </section>
        )}

        {/* WHAT LEFT THE BAND (owner orders, voice call
            2026-12-15): Gate Activity stands in the left
            rail now, in every set. The Brain Path and His
            Ground — his informational panels — stand in his
            options behind the menu's Brain Path and His
            Ground doors, whole and reachable; in a moment
            of defense or offense they do not carry the
            screen, as he said. The Instruments lead the
            HOME band above. Nothing is deleted; the band
            carries the live boxes. */}

      </div>
      )}
      </div>

      {!locked && (
      <div className="office-deck__cmdbar" role="group" aria-label="Deck commands">
        {/* Talk only, Conversation, and History stood here
            until his order of 2026-12-14 ~10:31 — they stand
            in the stage's menu now, in its Deck controls
            group. The Event Log and the Lock are the deck's
            own commands and stay. */}
        <button type="button" className="office-deck__cmd" onClick={onOpenEventLog}>
          Event Log
        </button>
        {onLockDeck && (
          <button type="button" className="office-deck__cmd" onClick={onLockDeck}>
            Lock the Deck
          </button>
        )}
      </div>
      )}
      {!locked && (
      <div className="office-deck__footline">
        King Zero Command Deck · Real readings from the construct only · Nothing simulated
      </div>
      )}

      {/* THE FOCUS VIEW (owner order, voice call 2026-12-14):
          a symbol clicked in the roster opens PRIMARILY IN
          THE MIDDLE OF THE SCREEN — the symbol large at the
          center, its own Matrix running behind it, what it
          can do as working controls where a real function
          stands behind the name, and the rest as information
          in the record. The King stands at its left, smaller,
          his emblem animated — the way back, as he stands
          everywhere. */}
      {centerView && centerGodId && (
        <DeityFocusView
          name={centerView.name}
          job={centerView.job}
          detail={centerView.detail}
          symbolId={centerGodId}
          emblemSrc={centerGodId === "king-zero" ? KING_EMBLEM_SRC : null}
          emblemAlt={centerGodId === "king-zero" ? "King Zero — his emblem, the symbol only" : undefined}
          visual={
            centerGodId === "agamoss" ? (
              <div className="deity-focus__serpent">
                <AgamossSerpent />
              </div>
            ) : undefined
          }
          stateRows={
            <div className="office-deck__rows">
              <div className="office-deck__row">
                <span className="office-deck__row-label">AT WORK</span>
                <span className="office-deck__row-value">{centerView.state}</span>
                <span className="office-deck__row-note">
                  Their standing post — the construct holds no live task feed for them, and the deck does not invent one.
                </span>
              </div>
              <div className="office-deck__row">
                <span className="office-deck__row-label">NEEDS</span>
                <span className="office-deck__row-value">NOTHING ON RECORD</span>
                <span className="office-deck__row-note">
                  No standing ask from them stands in the record. His word reaches them from the bar.
                </span>
              </div>
            </div>
          }
          infoLines={
            centerGodId === "chukwu"
              ? [
                  "No controls stand under the Source — he is named, not operated.",
                  ...(centerView.abilities ?? []),
                ]
              : (centerView.abilities ?? [])
          }
          actions={focusActionsFor(centerGodId)}
          direct={
            DIRECTABLE.has(centerGodId)
              ? {
                  label: `Direct ${centerView.name}`,
                  sub: "Through the bar — the house's own road",
                  onClick: () => {
                    onDirectGod?.(centerGodId, centerView.name);
                    setCenterGodId(null);
                  },
                }
              : null
          }
          kingEmblemSrc={KING_EMBLEM_SRC}
          kingSpeaking={kingSpeaking}
          onReturnKing={centerGodId !== "king-zero" ? () => setCenterGodId(null) : undefined}
          onClose={() => setCenterGodId(null)}
          closeLabel="Return to the Seat"
        />
      )}

      {/* THE MINI-OSIRIS DOCK (his fix #1): he stays with the
          owner everywhere on the deck. ONE border, no outline
          at rest, nothing overlapping its edge — the fix is in
          office-command-deck.css, and a test pins it. */}
      <button
        type="button"
        className="office-deck__dock"
        onClick={returnToSeat}
        aria-label="The seat is with you — return to the center stage"
      >
        <img src={SEAT_SYMBOL_SRC} alt="" draggable={false} />
        <span className="office-deck__dock-text">
          <span className="office-deck__dock-name">K30 — THE SEAT</span>
          <span className="office-deck__dock-state">With You</span>
        </span>
      </button>

      {displayOpen && (
        <FloatingWindow
          id="deck-display-link"
          title="Display & Link"
          onClose={() => setDisplayOpen(false)}
          initialWidth={520}
          initialHeight={460}
        >
          <div className="office-deck__rows">
            <div className="office-deck__row">
              <span className="office-deck__row-label">VIEWPORT</span>
              <span className="office-deck__row-value">
                {viewport.w} × {viewport.h}
              </span>
              <span className="office-deck__row-note">This window, in pixels — read live.</span>
            </div>
            <div className="office-deck__row">
              <span className="office-deck__row-label">PIXEL RATIO</span>
              <span className="office-deck__row-value">{viewport.dpr}×</span>
              <span className="office-deck__row-note">The device&rsquo;s own ratio.</span>
            </div>
            <div className="office-deck__row">
              <span className="office-deck__row-label">NETWORK</span>
              <span className="office-deck__row-value">{online ? "ONLINE" : "OFFLINE"}</span>
              <span className="office-deck__row-note">The browser&rsquo;s own word for the link.</span>
            </div>
            <div className="office-deck__row">
              <span className="office-deck__row-label">CORE LINK</span>
              <span className="office-deck__row-value">{coreLabel}</span>
              <span className="office-deck__row-note">The home core, as the stage holds it.</span>
            </div>
            <div className="office-deck__row">
              <span className="office-deck__row-label">PHONE BRAIN</span>
              <span className="office-deck__row-value">{phoneBrainLabel}</span>
              <span className="office-deck__row-note">As the stage last read it.</span>
            </div>
            <div className="office-deck__row">
              <span className="office-deck__row-label">BRAIN ADDRESS</span>
              <span className="office-deck__row-value">{brainAddress || "—"}</span>
              <span className="office-deck__row-note">The wired address his stage is set to.</span>
            </div>
          </div>
        </FloatingWindow>
      )}

      {/* THE READOUT WINDOWS (phone form — the field fix of
          2026-12-12): the state readouts, the ground map,
          and the cleaner desk, each in its own window,
          opened from the menu's doors and closed back to
          the menu. The same bodies stand in-flow on the
          desktop form; here they are the phone's only
          standing of them. */}
      {stateOpen && (
        <FloatingWindow
          id="deck-state"
          title="Deck State"
          onClose={() => setStateOpen(false)}
          initialWidth={560}
          initialHeight={600}
        >
          {stateWindowBody}
        </FloatingWindow>
      )}
      {groundOpen && (
        <FloatingWindow
          id="deck-ground"
          title="His Ground — Nodes & Links"
          onClose={() => setGroundOpen(false)}
          initialWidth={520}
          initialHeight={540}
        >
          {mapBody}
        </FloatingWindow>
      )}
      {cleanerOpen && (
        <FloatingWindow
          id="deck-cleaner"
          title="Cleaner Intelligence"
          onClose={() => setCleanerOpen(false)}
          initialWidth={520}
          initialHeight={460}
        >
          {cleanerBody}
        </FloatingWindow>
      )}
    </div>
  );
}
