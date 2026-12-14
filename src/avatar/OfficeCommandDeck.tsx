import { useEffect, useRef, useState, type ReactNode } from "react";
import { FloatingWindow } from "./windows/FloatingWindow";
import { egyptianDateLabel } from "./egyptianCalendar";
import { useEgyptianMoment } from "./EgyptianTimeReadout";
import { STANCE_NAMES } from "./StageDeckFrame";
import { BEASTS_OF_ORDER, abilitiesForBeast, type BeastProfile } from "./beasts";
import {
  AGAMOSS_PROFILE,
  AMUN_RA_PROFILE,
  HATHOR_PROFILE,
  HEKA_PROFILE,
  HOUSE_GODS,
  MAAT_PROFILE,
  PTAH_PROFILE,
  type HallProfile,
} from "./deities";
import type { CoreStatus } from "./coreLink";
import type { OsirisStance } from "./osirisPartner";
import type { CleanerFinding } from "./cleanerIntel.server";
import { KING_ZERO_STILL, type KingPresenceMode } from "./kingZeroPresence";
import type { AvatarBridge, AvatarState } from "./AvatarBridge";
import { AgamossSerpent } from "./AgamossSerpent";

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
 *  PICTURE on the deck, not a name abbreviation. */
const DECK_GOD_PORTRAITS: Record<string, string> = {
  "king-zero": KING_ZERO_STILL,
  "amun-ra": "/deck-gods/amunra.webp",
  maat: "/deck-gods/maat.webp",
  osiris: "/deck-gods/osiris.webp",
  anubis: "/deck-gods/anubis.webp",
  montu: "/deck-gods/montu.webp",
  agamoss: "/deck-gods/agamoss.webp",
  ptah: "/deck-gods/ptah.webp",
  hathor: "/deck-gods/hathor.webp",
  heka: "/deck-gods/heka.webp",
};

/** The gods' own animations, from their own portraits —
 *  EVERYBODY ANIMATED (his word 2026-12-11 ~11:13 CST).
 *  These five stand generated and carried over; the views
 *  of the rest stand on their portraits until their clips
 *  land in this record. Osiris's living animation is his
 *  seat itself, below — his god view carries his matted
 *  idle, the seat's own motion. AGAMOSS (owner order
 *  2026-12-14): his view no longer runs this clip — the
 *  LIVING SERPENT (AgamossSerpent) slithers his post
 *  there, drawn and moving on the black-and-white design
 *  he approved, with the cybernetic finish he ordered.
 *  The clip stands in this record untouched; nothing is
 *  deleted. */
const DECK_GOD_ANIMS: Record<string, string> = {
  agamoss: "/deck-gods/agamoss-anim.mp4",
  "amun-ra": "/deck-gods/amunra-anim.mp4",
  anubis: "/deck-gods/anubis-anim.mp4",
  maat: "/deck-gods/maat-anim.mp4",
  montu: "/deck-gods/montu-anim.mp4",
  osiris: "/augie-presence/matted/idle.webp",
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

const CHART_BARS = 28;
const TIMELINE_SAMPLES = 36;

type TimelineSample = {
  core: CoreStatus;
  cloudDown: boolean;
  phoneLive: boolean;
};

/**
 * THE FULL ROSTER (owner ruling 2026-12-11 ~10:42 CST):
 * every god of the construct's records with their job beside
 * them — the lines are the records' own (deities.ts: the
 * Hall profiles and the house gods' role lines; beasts.ts:
 * the Beasts of Order, imported whole below). God first
 * above all; the King at the center, in balance; Osiris at
 * his post among them, holding the speaking seat.
 */
const ROSTER: Array<{
  id: string | null;
  sigil: string;
  name: string;
  role: string;
  state: string;
  center?: boolean;
}> = [
  { id: null, sigil: "GOD", name: "God", role: "First, above all", state: "Above All" },
  {
    id: "king-zero",
    sigil: "KZ",
    name: "King Zero",
    role: "King of the system — the center of this deck, in balance with the gods",
    state: "The Center",
    center: true,
  },
  {
    id: "amun-ra",
    sigil: "AR",
    name: "Amun-Ra",
    role: "Head of the old order — the sun who sails the sky; overwatch",
    state: "Seated",
  },
  {
    id: "maat",
    sigil: "MA",
    name: "Ma'at",
    role: "Truth, balance, order — the first firewall; the measure of all of it",
    state: "Seated",
  },
  {
    id: "osiris",
    sigil: "OS",
    name: "Osiris",
    role: "Judge of the dead · keeper of the record · his gate key · overseer — holds the speaking seat",
    state: "At the Seat",
  },
  { id: "anubis", sigil: "AN", name: "Anubis", role: "Stands at the back with Ma'at", state: "Seated" },
  {
    id: "montu",
    sigil: "MO",
    name: "Montu",
    role: "Holds the law — verification & judgment; watches over Protocol X",
    state: "Seated",
  },
  {
    id: "agamoss",
    sigil: "AG",
    name: "Agamoss",
    role: "King of the serpents — head of security of everything; the SIS answer to him",
    state: "On Watch",
  },
  {
    id: "ptah",
    sigil: "PT",
    name: "Ptah",
    role: "The craftsman — patron of the drone build",
    state: "Seated",
  },
  {
    id: "hathor",
    sigil: "HA",
    name: "Hathor",
    role: "The Golden One — Violet's god · finance watch",
    state: "Seated",
  },
  {
    id: "heka",
    sigil: "HE",
    name: "Heka",
    role: "The power of the spoken word — directly under Ma'at",
    state: "Seated",
  },
];

/**
 * THE GOD VIEWS (owner ruling 2026-12-11 ~10:44 CST): clicking
 * a god switches the deck's center to that god — their
 * picture, their job, their standing state, and the road to
 * direct them. Every word here is the record's own: the Hall
 * profiles (deities.ts), the house gods' role lines, and the
 * beasts' posts and ability sets (beasts.ts). The construct
 * holds no live per-god task feed, so "at work" reads their
 * standing post — except Osiris, whose live stage state the
 * deck is handed and shows as it stands. Needs read "nothing
 * on record" — the record holds no standing ask from any of
 * them, and the deck does not invent one.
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

function profileView(profile: HallProfile, job: string, state: string, detail?: string): GodView {
  return {
    name: profile.name,
    portrait: profile.portrait ?? "",
    job,
    detail: detail ?? profile.subtitle,
    state,
  };
}

function houseGodView(id: string, job: string, state: string, detailFromRole: boolean): GodView {
  const god = HOUSE_GODS.find((entry) => entry.id === id);
  return {
    name: god?.name ?? id,
    portrait: god?.portrait ?? "",
    job,
    detail: god ? (detailFromRole ? god.roleLine : god.historyLine) : "",
    state,
  };
}

const GOD_VIEWS: Record<string, GodView> = {
  "amun-ra": profileView(
    AMUN_RA_PROFILE,
    "Head of the old order — overwatch",
    "Seated",
  ),
  maat: profileView(
    MAAT_PROFILE,
    "Truth, balance, order — the first firewall; the measure of all of it",
    "Seated",
  ),
  heka: profileView(HEKA_PROFILE, "The power of the spoken word — directly under Ma'at", "Seated"),
  hathor: profileView(HATHOR_PROFILE, "The Golden One — Violet's god · finance watch", "Seated"),
  ptah: profileView(PTAH_PROFILE, "The craftsman — patron of the drone build", "Seated"),
  agamoss: profileView(
    AGAMOSS_PROFILE,
    "King of the serpents — head of security of everything",
    "On Watch",
    `${AGAMOSS_PROFILE.subtitle}. His form, by the King's word (2026-12-11): a black-and-white serpent — the whole body black and white, white eyes. By his word of 2026-12-14 the serpent MOVES: he slithers his post in this view, circuit traces and segmented plating on the black and white, his sensor eyes lit — head of security, eyes everywhere.`,
  ),
  osiris: houseGodView(
    "osiris",
    "Judge of the dead · keeper of the record · his gate key · overseer — holds the speaking seat",
    "At the Seat",
    true,
  ),
  anubis: houseGodView("anubis", "Stands at the back with Ma'at", "Seated", false),
  montu: houseGodView(
    "montu",
    "Holds the law — verification & judgment; watches over Protocol X",
    "Seated",
    true,
  ),
};

// The deck's own pictures and animations stand over the
// records' portraits in the gods' views — the set he
// approved, carried over whole.
for (const [id, view] of Object.entries(GOD_VIEWS)) {
  const portrait = DECK_GOD_PORTRAITS[id];
  if (portrait) view.portrait = portrait;
  const anim = DECK_GOD_ANIMS[id];
  if (anim) view.anim = anim;
}

function beastView(beast: BeastProfile): GodView {
  return {
    name: beast.name,
    portrait: beast.portrait,
    job: beast.post,
    detail: beast.subtitle,
    state: "At Post",
    abilities: abilitiesForBeast(beast).map((ability) => ability.name),
  };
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
  conversationOn,
  onOpenDevice,
  onOpenAgamoss,
  onOpenRoster,
  onOpenSentinel,
  onOpenEventLog,
  onOpenSettings,
  onTalkOnly,
  onToggleConversation,
  onOpenHistory,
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
  conversationOn: boolean;
  onOpenDevice: () => void;
  onOpenAgamoss: () => void;
  onOpenRoster: () => void;
  onOpenSentinel: () => void;
  onOpenEventLog: () => void;
  onOpenSettings: () => void;
  onTalkOnly: () => void;
  onToggleConversation: () => void;
  onOpenHistory: () => void;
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
  bodyRepairRead?: boolean;
  bodyRepairProven?: number;
  bodyRepairTheory?: number;
}) {
  const moment = useEgyptianMoment();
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

  // The voice chart: the stage's measured level, sampled five
  // times a second — the voice's own recent past, as bars.
  const levelRef = useRef(level);
  levelRef.current = level;
  const [bars, setBars] = useState<number[]>(() => Array(CHART_BARS).fill(0));
  useEffect(() => {
    const id = setInterval(() => {
      setBars((current) => [
        ...current.slice(1),
        Math.max(0, Math.min(1, levelRef.current)),
      ]);
    }, 200);
    return () => clearInterval(id);
  }, []);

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

  // THE CENTER'S STANDING FIGURE (owner ruling 2026-12-11
  // ~10:44 CST): the center stands on King Zero BY DEFAULT,
  // always — a god's view is a visit, and every road back
  // (the King's own row, the Return button, the dock) lands
  // here again.
  const [centerGodId, setCenterGodId] = useState<string | null>(null);
  const centerView: GodView | null =
    centerGodId === null
      ? null
      : (GOD_VIEWS[centerGodId] ??
        (() => {
          const beast = BEASTS_OF_ORDER.find((entry) => entry.id === centerGodId);
          return beast ? beastView(beast) : null;
        })());

  const returnToSeat = () => {
    setCenterGodId(null);
    stagePanelRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const tiles: Array<{ label: string; value: string; sub?: string }> = [
    { label: "STATUS", value: status },
    { label: "CORE", value: coreLabel },
    { label: "PHONE BRAIN", value: phoneBrainLabel },
    { label: "INTENSITY", value: intensity },
    { label: "EGYPTIAN", value: moment ? egyptianDateLabel(moment.date) : "—" },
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
      <div className="office-deck__chart" role="img" aria-label="Voice level, recent">
        {bars.map((v, i) => (
          <span
            key={i}
            className="office-deck__chart-bar"
            style={{ height: `${Math.max(4, Math.round(v * 100))}%` }}
          />
        ))}
      </div>
      <p className="office-deck__chart-label">VOICE — THE LAST SECONDS</p>
      <div className="office-deck__meter">
        <span className="office-deck__meter-label">VOICE LEVEL</span>
        <span className="office-deck__track">
          <span
            className="office-deck__fill"
            style={{ width: `${Math.round(Math.max(0, Math.min(1, level)) * 100)}%` }}
          />
        </span>
        <span className="office-deck__meter-value">
          {Math.round(Math.max(0, Math.min(1, level)) * 100)}%
        </span>
      </div>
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

  const radarBody = (
    <>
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
      {warnings.length ? (
        <ul className="office-deck__warning-list">
          {warnings.map((warning) => (
            <li key={warning} className="office-deck__warning">
              {warning}
            </li>
          ))}
        </ul>
      ) : (
        <p className="office-deck__calm">IN BALANCE — no standing flags on this stage.</p>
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

  // THE STATE WINDOW'S BODY: every readout that stood in
  // the phone column over the menu, in one place — the
  // tiles, the instruments, the grid-down rows, the radar.
  const stateWindowBody = (
    <>
      {tilesBlock}
      <h3 className="office-deck__subheading">Instruments — measured on this stage</h3>
      {instrumentsBody}
      <h3 className="office-deck__subheading">Grid-Down — what stands without the grid</h3>
      {readinessBlock}
      <h3 className="office-deck__subheading">Radar — the sweep picture</h3>
      {radarBody}
    </>
  );

  return (
    <div className="office-deck-page">
      <header className="office-deck__topbar">
        {/* THE PHONE NAME (owner correction 2026-12-11
            ~11:46 CST): on the phone form the top-center
            name reads K30 — this element stands only there;
            the desktop topbar keeps its brand block. */}
        <div className="office-deck__phone-name" aria-hidden="true">
          K30
        </div>
        <div className="office-deck__brand">
          <div className="office-deck__brand-mark" aria-hidden="true">
            Z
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
          MODE · {MODE_NAMES[stance]}
        </div>
        <div className="office-deck__clockbox">
          <div className="office-deck__clock">{clock}</div>
          <div className="office-deck__dateline">{dateLine}</div>
          <div className="office-deck__dateline">
            {moment ? egyptianDateLabel(moment.date) : ""}
          </div>
        </div>
      </header>

      <div className={`office-deck__grid${locked ? " office-deck__grid--locked" : ""}`}>
        {!locked && (
        <div className="office-deck__col office-deck__col--left">
          <section className="office-deck__panel" aria-label="Deck options">
            <h2 className="office-deck__heading">
              Options <span className="office-deck__heading-right">CALL TO FRONT</span>
            </h2>
            <div className="office-deck__opt-list">
              <button type="button" className="office-deck__opt" onClick={onOpenDevice}>
                <span className="office-deck__sigil">DV</span>
                <span>
                  This Device
                  <span className="office-deck__opt-sub">What Augie understands</span>
                </span>
              </button>
              <button
                type="button"
                className="office-deck__opt"
                aria-pressed={displayOpen}
                onClick={() => setDisplayOpen(true)}
              >
                <span className="office-deck__sigil">DL</span>
                <span>
                  Display &amp; Link
                  <span className="office-deck__opt-sub">This screen, live</span>
                </span>
              </button>
              <button type="button" className="office-deck__opt" onClick={onOpenAgamoss}>
                <span className="office-deck__sigil">AG</span>
                <span>
                  Agamoss Security
                  <span className="office-deck__opt-sub">Perimeter watch</span>
                </span>
              </button>
              <button type="button" className="office-deck__opt" onClick={onOpenRoster}>
                <span className="office-deck__sigil">CR</span>
                <span>
                  Construct Roster
                  <span className="office-deck__opt-sub">As configured</span>
                </span>
              </button>
              <button type="button" className="office-deck__opt" onClick={onOpenSentinel}>
                <span className="office-deck__sigil">SN</span>
                <span>
                  Sentinel Unit
                  <span className="office-deck__opt-sub">The core&rsquo;s scanners</span>
                </span>
              </button>
              <button type="button" className="office-deck__opt" onClick={onOpenEventLog}>
                <span className="office-deck__sigil">EV</span>
                <span>
                  Event Log
                  <span className="office-deck__opt-sub">The gate&rsquo;s record</span>
                </span>
              </button>
              {/* THE NOTIFICATION BOX (his ruling 2026-12-11
                  ~10:54 CST): his notification box stands on
                  the deck — the bell's door, opening the
                  house's real Notifications window. */}
              <button type="button" className="office-deck__opt" onClick={onOpenNotifications}>
                <span className="office-deck__sigil">NT</span>
                <span>
                  Notifications
                  <span className="office-deck__opt-sub">His box — announcements &amp; alerts</span>
                </span>
              </button>
              {/* THE SETTINGS BUTTON BY THE EVENT LOG (his fix
                  #2): one tap from the deck to his settings —
                  the stage's menu, opened on its Settings
                  section. */}
              <button
                type="button"
                className="office-deck__opt office-deck__opt--settings"
                onClick={onOpenSettings}
              >
                <span className="office-deck__sigil">ST</span>
                <span>
                  Settings
                  <span className="office-deck__opt-sub">His settings, one tap</span>
                </span>
              </button>
              {/* THE WINDOW DOORS (phone form — the field fix
                  of 2026-12-12): what stood in the phone
                  column over the menu now stands behind
                  these doors, each in its own window. The
                  dress shows the doors on the phone form
                  only; the desktop keeps its panels. */}
              <button
                type="button"
                className="office-deck__opt office-deck__opt--window-door"
                aria-pressed={stateOpen}
                onClick={() => setStateOpen(true)}
              >
                <span className="office-deck__sigil">DS</span>
                <span>
                  Deck State
                  <span className="office-deck__opt-sub">The readouts, in their window</span>
                </span>
              </button>
              <button
                type="button"
                className="office-deck__opt office-deck__opt--window-door"
                aria-pressed={groundOpen}
                onClick={() => setGroundOpen(true)}
              >
                <span className="office-deck__sigil">HG</span>
                <span>
                  His Ground
                  <span className="office-deck__opt-sub">Nodes &amp; links, in their window</span>
                </span>
              </button>
              <button
                type="button"
                className="office-deck__opt office-deck__opt--window-door"
                aria-pressed={cleanerOpen}
                onClick={() => setCleanerOpen(true)}
              >
                <span className="office-deck__sigil">CI</span>
                <span>
                  Cleaner Intelligence
                  <span className="office-deck__opt-sub">K30&rsquo;s desk, in its window</span>
                </span>
              </button>
              {onOpenBodyRepair && (
                <button
                  type="button"
                  className="office-deck__opt office-deck__opt--window-door"
                  onClick={onOpenBodyRepair}
                >
                  <span className="office-deck__sigil">BR</span>
                  <span>
                    Body Repair Library
                    <span className="office-deck__opt-sub">His study library, in its window</span>
                  </span>
                </button>
              )}
            </div>
            <p className="office-deck__note">
              Each option opens in its own window, in the deck&rsquo;s blue. Maximize it, or close
              it back. Osiris stays with you either way.
            </p>
          </section>
          {/* THE DESKS STAND IN THE LEFT RAIL (console law,
              2026-12-14): the tiles, the cleaner desk, and
              the library panel stood under the seat in the
              center column — the weight that made the center
              scroll and squeeze. They stand in the left rail
              now, under the options, each scrolling inside
              itself when its content exceeds it; the center
              column carries the seat alone. On the phone
              form they stand down in the column as they
              always did (their bodies stand in the menu's
              windows there), so this move is seen on the
              desktop console only. */}
          {tilesBlock}
          {!locked && (
          <section className="office-deck__panel office-deck__panel--cleaner" aria-label="Cleaner intelligence — the findings the cleaner feeds to K30">
            <h2 className="office-deck__heading">
              Cleaner Intelligence{" "}
              <span className="office-deck__heading-right">K30&rsquo;S DESK · CONSENTED FINDINGS ONLY</span>
            </h2>
            {cleanerBody}
          </section>
          )}
          {!locked && (
          <section className="office-deck__panel office-deck__panel--library" aria-label="Body Repair Library — his study library of the body">
            <h2 className="office-deck__heading">
              Body Repair Library{" "}
              <span className="office-deck__heading-right">HIS STUDY LIBRARY · SOURCES NAMED</span>
            </h2>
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
          </section>
          )}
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
            aria-label="Osiris at the speaking seat — his bar beneath him"
            ref={stagePanelRef}
          >
            <h2 className="office-deck__heading">
              Osiris · The Speaking Seat{" "}
              <span className="office-deck__heading-right">JUDGE · KEEPER OF THE RECORD · GATE KEY</span>
            </h2>
            <div className="office-deck__stage-frame">{children}</div>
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
            {centerView && centerGodId && (
              <div
                className="office-deck__godview"
                role="dialog"
                aria-label={`${centerView.name} — their post in the system`}
              >
                {/* THE WAY BACK (owner ruling 2026-12-11
                    ~11:27 CST): from any god's screen, HIS
                    OWN SEAT is the return to default — the
                    King Zero mini at the view's left IS the
                    control, plain and labeled with his seat
                    name: the whole seat is one button, named
                    for K30, and pressing it lands the center
                    on the King again. No guessing. */}
                <button
                  type="button"
                  className="office-deck__godview-king"
                  onClick={() => setCenterGodId(null)}
                  aria-label="Return to the King — his seat, K30"
                >
                  <img src={KING_ZERO_STILL} alt="" draggable={false} />
                  <span className="office-deck__godview-king-name">KING ZERO</span>
                  <span className="office-deck__godview-king-line">The King stands with you</span>
                  <span className="office-deck__godview-return">Return to the King · K30</span>
                </button>
                <div className="office-deck__godview-main">
                  {centerGodId === "agamoss" ? (
                    /* AGAMOSS MOVES (owner order 2026-12-14):
                       in his own area the serpent is not a
                       clip — he slithers, live, on a fixed
                       stage inside this view: the living
                       serpent drawn from his approved
                       black-and-white design, cybernetic
                       plating and circuit traces over it,
                       sensor eyes lit. The stage is a fixed
                       frame; his motion is transform-only
                       inside it, so nothing on the deck
                       shifts while he travels his post. */
                    <div className="office-deck__godview-serpent">
                      <AgamossSerpent />
                    </div>
                  ) : centerView.anim ? (
                    centerView.anim.endsWith(".mp4") ? (
                      <video
                        className="office-deck__godview-portrait"
                        src={centerView.anim}
                        muted
                        loop
                        playsInline
                        autoPlay
                        aria-label={`${centerView.name} — animated, from their own portrait`}
                      />
                    ) : (
                      <img
                        className="office-deck__godview-portrait"
                        src={centerView.anim}
                        alt=""
                        draggable={false}
                      />
                    )
                  ) : (
                    centerView.portrait && (
                      <img
                        className="office-deck__godview-portrait"
                        src={centerView.portrait}
                        alt=""
                        draggable={false}
                      />
                    )
                  )}
                  <h3 className="office-deck__godview-name">{centerView.name}</h3>
                  <p className="office-deck__godview-job">{centerView.job}</p>
                  <p className="office-deck__godview-detail">{centerView.detail}</p>
                  <div className="office-deck__rows">
                    <div className="office-deck__row">
                      <span className="office-deck__row-label">AT WORK</span>
                      <span className="office-deck__row-value">
                        {centerGodId === "osiris" ? status : centerView.state}
                      </span>
                      <span className="office-deck__row-note">
                        {centerGodId === "osiris"
                          ? "The speaking seat's live state, as the stage holds it now."
                          : "Their standing post — the construct holds no live task feed for them, and the deck does not invent one."}
                      </span>
                    </div>
                    <div className="office-deck__row">
                      <span className="office-deck__row-label">NEEDS</span>
                      <span className="office-deck__row-value">NOTHING ON RECORD</span>
                      <span className="office-deck__row-note">
                        No standing ask from them stands in the record. His word reaches them
                        from the bar.
                      </span>
                    </div>
                  </div>
                  {centerView.abilities && centerView.abilities.length > 0 && (
                    <>
                      <h4 className="office-deck__subheading">Abilities standing under them</h4>
                      <ul className="office-deck__ability-list">
                        {centerView.abilities.map((ability) => (
                          <li key={ability}>{ability}</li>
                        ))}
                      </ul>
                    </>
                  )}
                  <button
                    type="button"
                    className="office-deck__opt office-deck__opt--inline"
                    onClick={() => {
                      const beast = BEASTS_OF_ORDER.find((entry) => entry.id === centerGodId);
                      onDirectGod?.(centerGodId, beast ? (beast.callNames[0] ?? beast.name) : centerView.name);
                      setCenterGodId(null);
                    }}
                  >
                    <span className="office-deck__sigil">→</span>
                    <span>
                      Direct {centerView.name}
                      <span className="office-deck__opt-sub">
                        Through the bar — the house&rsquo;s own road
                      </span>
                    </span>
                  </button>
                </div>
              </div>
            )}
            <p className="office-deck__seat-post">
              Osiris holds the speaking seat at his post — judge, keeper of the record, gate
              key, overseer. His voice and his bar stand as they are. He is the deck's one
              figure, at its center; the King speaks with his own voice when he is called,
              by his own road.
            </p>
          </section>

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
          <section className="office-deck__panel" aria-label="The full roster of the system">
            <h2 className="office-deck__heading">
              The System <span className="office-deck__heading-right">FULL ROSTER</span>
            </h2>
            <div className="office-deck__gods">
              {ROSTER.map((god) => {
                const inner = (
                  <>
                    {god.id && DECK_GOD_PORTRAITS[god.id] ? (
                      <img
                        className="office-deck__god-img"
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
                // God stands above the switching — his row is
                // the record's, not a door. Every other row is
                // a door: the King returns the center to
                // himself; a god opens their view in it.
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
            <h3 className="office-deck__subheading">The Beasts of Order</h3>
            <div className="office-deck__gods">
              {BEASTS_OF_ORDER.map((beast) => (
                <button
                  key={beast.id}
                  type="button"
                  className="office-deck__god office-deck__god--button"
                  aria-pressed={centerGodId === beast.id}
                  onClick={() => setCenterGodId(beast.id)}
                >
                  {beast.portrait ? (
                    <img
                      className="office-deck__god-img"
                      src={beast.portrait}
                      alt=""
                      draggable={false}
                    />
                  ) : (
                    <span className="office-deck__sigil">
                      {beast.name.replace(/^The /, "").slice(0, 2).toUpperCase()}
                    </span>
                  )}
                  <span className="office-deck__god-main">
                    <span className="office-deck__god-name">{beast.name}</span>
                    <span className="office-deck__god-role">{beast.post}</span>
                  </span>
                  <span className="office-deck__god-state">
                    <span className="office-deck__dot" aria-hidden="true" />
                    At Post
                  </span>
                </button>
              ))}
            </div>
          </section>

          <section className="office-deck__panel" aria-label="Notifications — his box">
            <h2 className="office-deck__heading">
              Notifications <span className="office-deck__heading-right">HIS BOX</span>
            </h2>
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
          </section>

          <section className="office-deck__panel" aria-label="Grid-down readiness">
            <h2 className="office-deck__heading">
              Grid-Down <span className="office-deck__heading-right">WHAT STANDS WITHOUT THE GRID</span>
            </h2>
            {readinessBlock}
          </section>
        </div>
        )}
      </div>

      {!locked && (
      <div className="office-deck__instruments">
        <section className="office-deck__panel" aria-label="Instruments — the stage's real values">
          <h2 className="office-deck__heading">
            Instruments <span className="office-deck__heading-right">MEASURED ON THIS STAGE</span>
          </h2>
          {instrumentsBody}
        </section>

        <section className="office-deck__panel" aria-label="Map — his ground">
          <h2 className="office-deck__heading">
            His Ground <span className="office-deck__heading-right">NODES &amp; LINKS</span>
          </h2>
          {mapBody}
        </section>

        <section className="office-deck__panel" aria-label="Radar — the security sweep picture">
          <h2 className="office-deck__heading">
            Radar <span className="office-deck__heading-right">THE SWEEP PICTURE</span>
          </h2>
          {radarBody}
          <button type="button" className="office-deck__opt office-deck__opt--inline" onClick={onOpenEventLog}>
            <span className="office-deck__sigil">EV</span>
            <span>
              Open the Gate Log
              <span className="office-deck__opt-sub">Gate attempts &amp; the door&rsquo;s record</span>
            </span>
          </button>
        </section>
      </div>
      )}

      {!locked && (
      <div className="office-deck__cmdbar" role="group" aria-label="Deck commands">
        <button type="button" className="office-deck__cmd" onClick={onTalkOnly}>
          Talk Only
        </button>
        <button
          type="button"
          className="office-deck__cmd"
          aria-pressed={conversationOn}
          onClick={onToggleConversation}
        >
          Conversation {conversationOn ? "· On" : "· Off"}
        </button>
        <button type="button" className="office-deck__cmd" onClick={onOpenHistory}>
          History
        </button>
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

      {/* THE MINI-OSIRIS DOCK (his fix #1): he stays with the
          owner everywhere on the deck. ONE border, no outline
          at rest, nothing overlapping its edge — the fix is in
          office-command-deck.css, and a test pins it. */}
      <button
        type="button"
        className="office-deck__dock"
        onClick={returnToSeat}
        aria-label="Osiris is with you — return to the center stage"
      >
        <img src="/augie-presence/still.webp" alt="" draggable={false} />
        <span className="office-deck__dock-text">
          <span className="office-deck__dock-name">OSIRIS</span>
          <span className="office-deck__dock-state">Gate Key · With You</span>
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
