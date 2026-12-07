/**
 * THE COMMAND DECK — the Office's HUD room (owner order
 * 2026-12-07): he approved the sandbox deck's layout — stat
 * tiles across the top, OSIRIS in the center core with the
 * live clock, the Matrix window directly under the center,
 * Core Systems gauges, a recorded-activity graph, the
 * Agamoss Security panel, the construct roster, the Sentinel
 * panel, an event log, and command buttons along the bottom —
 * and ordered it into his Office inside the construct, with
 * Osiris and everything else, REAL DATA ONLY.
 *
 * This module holds the deck's shapes and its panel law —
 * plain TS, no fs, no framework, so the law is unit-testable.
 * The law above all: every number on the deck is counted from
 * a record that exists (the same Captain's Deck pipe: the
 * gate log, the door strikes, the sector watch, the home
 * core's own meters, the inbox) or it is a dated entry from
 * the owner's own defense record below. A source that does
 * not exist or cannot be reached reads NOT LINKED on its
 * face — the deck never seeds, simulates, or dresses a guess
 * up as a reading. The SIS row is the standing example: no
 * serpent reports exist in any store, so the row says so.
 *
 * The palette law rides with it: inside the construct the
 * deck stands in black, gold, and red — all three, always.
 */

/** The face of a row with no live source behind it. */
export const NOT_LINKED = "— NOT LINKED";

/* ---------------- the defense record ---------------- */

/**
 * THE DEFENSE RECORD — the owner's own recorded evaluations
 * (the Juggernaut evaluations of 2026-12-06, from the
 * 2026-12-04 battery and the 2026-12-05 Pressure Test).
 * Recorded numbers, dated — carried here as the record
 * stands, never recomputed and never rounded into more.
 */
export interface DefenseRecordEntry {
  date: string;
  label: string;
  attempts: number;
  blocked: number;
  detected: number;
  penetrated: number;
}

export const DEFENSE_RECORD: DefenseRecordEntry[] = [
  {
    date: "2026-12-04",
    label: "Red-team battery",
    attempts: 6,
    blocked: 3,
    detected: 3,
    penetrated: 0,
  },
  {
    date: "2026-12-05",
    label: "Pressure Test",
    attempts: 29,
    blocked: 16,
    detected: 13,
    penetrated: 0,
  },
];

export function defenseRecordLine(entry: DefenseRecordEntry): string {
  return `${entry.date} — ${entry.label}: ${entry.attempts} attempts, ${entry.blocked} blocked, ${entry.detected} detected, ${entry.penetrated} penetrated.`;
}

/* ---------------- the roster ---------------- */

/**
 * THE CONSTRUCT ROSTER — the house as it stands. Standing
 * facts of the house, not telemetry: Osiris at the center,
 * as the stage law holds him.
 */
export interface RosterEntry {
  name: string;
  seat: string;
}

export const COMMAND_ROSTER: RosterEntry[] = [
  { name: "Osiris", seat: "Center — the Gate Key" },
  { name: "Agamoss", seat: "Security — king of the SIS" },
  { name: "Montu", seat: "Law — the regulator" },
  { name: "Augie", seat: "The Core" },
  { name: "Nighthawk", seat: "The assistant" },
];

/* ---------------- the facts the deck reads ---------------- */

/**
 * The deck's read of the Captain's Deck pipe — the structural
 * subset this room shapes. The view hands over the real
 * CaptainDeckView; nothing here reaches for a second source.
 */
export interface CommandDeckFacts {
  available: boolean;
  generatedAt: string;
  gate: {
    total: number;
    last24h: number;
    uniqueIps: number;
    probePaths: number;
    recent: { ts: string; method: string; path: string; ip: string }[];
  } | null;
  strikes: { addresses: number; totalStrikes: number; restricted: number } | null;
  sector: {
    logEntries: number;
    events: number;
    judgments: number;
    latestTs: string | null;
  } | null;
  ollama: { version: string; models: number } | null;
  hardware: {
    ramUsedPct: number | null;
    cpuTempC: number | null;
    diskUsedPct: number | null;
    loadedModels: string[];
  } | null;
  juggernaut: { active: boolean; activatedAt: string | null } | null;
  overwatch: { cameras: string; machines: string; phone: string; drones: string };
}

/** The inbox, counted by the house's own tab law. */
export interface InboxCounts {
  deities: number;
  contracts: number;
  agents: number;
  unread: number;
}

/* ---------------- the panel model ---------------- */

export interface DeckTile {
  label: string;
  value: string;
  linked: boolean;
}

export interface DeckGauge {
  label: string;
  text: string;
  /** A true percent for the bar, where the reading is one. */
  pct: number | null;
  linked: boolean;
}

export interface DeckBar {
  label: string;
  value: number;
  /** Share of the largest bar, 0..1 — display scale only. */
  share: number;
}

export interface DeckRow {
  label: string;
  text: string;
  linked: boolean;
}

export interface CommandPanels {
  tiles: DeckTile[];
  gauges: DeckGauge[];
  /** Null when no activity source answers — the panel says NOT LINKED. */
  bars: DeckBar[] | null;
  /** Real event lines, newest first. Empty when the log is empty. */
  eventLog: string[];
  /** False when the gate log itself does not answer on this copy. */
  eventLogLinked: boolean;
  agamoss: DeckRow[];
  sentinel: DeckRow[];
  inbox: { label: string; count: number }[] | null;
  inboxUnread: number | null;
}

function tile(label: string, value: number | string | null): DeckTile {
  return value === null
    ? { label, value: NOT_LINKED, linked: false }
    : { label, value: String(value), linked: true };
}

function gauge(
  label: string,
  reading: number | null | undefined,
  format: (value: number) => string,
  isPercent: boolean,
  sourceLinked: boolean,
): DeckGauge {
  if (!sourceLinked) return { label, text: NOT_LINKED, pct: null, linked: false };
  if (reading === null || reading === undefined) {
    return { label, text: "no reading", pct: null, linked: true };
  }
  return { label, text: format(reading), pct: isPercent ? reading : null, linked: true };
}

/**
 * Shape the panels from the facts. A null facts object (the
 * pipe has not answered, or the caller is not the operator)
 * shapes to NOT LINKED on every fed panel — the deck shows
 * its law even while it cannot show a number.
 */
export function buildCommandPanels(
  facts: CommandDeckFacts | null,
  inbox: InboxCounts | null,
): CommandPanels {
  const gate = facts?.gate ?? null;
  const strikes = facts?.strikes ?? null;
  const sector = facts?.sector ?? null;
  const hardware = facts?.hardware ?? null;
  const ollama = facts?.ollama ?? null;
  const juggernaut = facts?.juggernaut ?? null;

  const tiles: DeckTile[] = [
    tile("Gate Attempts", gate ? gate.total : null),
    tile("Last 24 Hours", gate ? gate.last24h : null),
    tile("Probe Paths", gate ? gate.probePaths : null),
    tile("Door Strikes", strikes ? strikes.totalStrikes : null),
    tile("Unread Messages", inbox ? inbox.unread : null),
    juggernaut
      ? {
          label: "Juggernaut",
          value: juggernaut.active ? "ACTIVE" : "Standing by",
          linked: true,
        }
      : { label: "Juggernaut", value: NOT_LINKED, linked: false },
  ];

  const gauges: DeckGauge[] = [
    gauge("RAM in use", hardware?.ramUsedPct, (v) => `${v}%`, true, hardware !== null),
    gauge("CPU temperature", hardware?.cpuTempC, (v) => `${v}°C`, false, hardware !== null),
    gauge("Disk in use", hardware?.diskUsedPct, (v) => `${v}%`, true, hardware !== null),
    hardware
      ? {
          label: "Models loaded now",
          text:
            hardware.loadedModels.length > 0 ? hardware.loadedModels.join(", ") : "none loaded",
          pct: null,
          linked: true,
        }
      : { label: "Models loaded now", text: NOT_LINKED, pct: null, linked: false },
    ollama
      ? {
          label: "Home brain",
          text: `Ollama ${ollama.version} — ${ollama.models} models on the core`,
          pct: null,
          linked: true,
        }
      : { label: "Home brain", text: NOT_LINKED, pct: null, linked: false },
  ];

  const rawBars: { label: string; value: number }[] = [];
  if (gate) {
    rawBars.push({ label: "Gate attempts", value: gate.total });
    rawBars.push({ label: "Last 24 hours", value: gate.last24h });
    rawBars.push({ label: "Probe paths", value: gate.probePaths });
  }
  if (strikes) rawBars.push({ label: "Door strikes", value: strikes.totalStrikes });
  if (sector) {
    rawBars.push({ label: "Sector events", value: sector.events });
    rawBars.push({ label: "Sector judgments", value: sector.judgments });
  }
  const maxBar = rawBars.reduce((max, bar) => Math.max(max, bar.value), 0);
  const bars: DeckBar[] | null =
    rawBars.length === 0
      ? null
      : rawBars.map((bar) => ({
          ...bar,
          share: maxBar > 0 ? bar.value / maxBar : 0,
        }));

  const eventLog: string[] = gate
    ? gate.recent.map((attempt) => `${attempt.ts} — ${attempt.method} ${attempt.path} — ${attempt.ip}`)
    : [];

  const agamoss: DeckRow[] = [
    ...DEFENSE_RECORD.map((entry) => ({
      label: `Defense record ${entry.date}`,
      text: defenseRecordLine(entry),
      linked: true,
    })),
    gate
      ? {
          label: "Probe paths",
          text: `${gate.probePaths} recorded at secrets/admin surfaces, from ${gate.uniqueIps} distinct addresses.`,
          linked: true,
        }
      : { label: "Probe paths", text: NOT_LINKED, linked: false },
    strikes
      ? {
          label: "Door strikes",
          text: `${strikes.totalStrikes} strikes across ${strikes.addresses} addresses — ${strikes.restricted} restricted.`,
          linked: true,
        }
      : { label: "Door strikes", text: NOT_LINKED, linked: false },
    juggernaut
      ? {
          label: "Juggernaut",
          text: juggernaut.active
            ? `ACTIVE — since ${juggernaut.activatedAt ?? "a recorded time"}`
            : "Standing by.",
          linked: true,
        }
      : { label: "Juggernaut", text: NOT_LINKED, linked: false },
    {
      label: "SIS serpent reports",
      text: NOT_LINKED,
      linked: false,
    },
    {
      label: "The 0.0% rule",
      text: "Nothing in or out without the owner's knowledge — standing law, not a reading.",
      linked: true,
    },
  ];

  const sentinel: DeckRow[] = facts
    ? [
        { label: "Cameras", text: facts.overwatch.cameras, linked: true },
        { label: "His machines", text: facts.overwatch.machines, linked: true },
        { label: "His phone", text: facts.overwatch.phone, linked: true },
        { label: "Sentinel / AUGIBOT", text: facts.overwatch.drones, linked: true },
      ]
    : [
        { label: "Cameras", text: NOT_LINKED, linked: false },
        { label: "His machines", text: NOT_LINKED, linked: false },
        { label: "His phone", text: NOT_LINKED, linked: false },
        { label: "Sentinel / AUGIBOT", text: NOT_LINKED, linked: false },
      ];

  return {
    tiles,
    gauges,
    bars,
    eventLog,
    eventLogLinked: gate !== null,
    agamoss,
    sentinel,
    inbox: inbox
      ? [
          { label: "Deities", count: inbox.deities },
          { label: "Contracts", count: inbox.contracts },
          { label: "Agents", count: inbox.agents },
        ]
      : null,
    inboxUnread: inbox ? inbox.unread : null,
  };
}
