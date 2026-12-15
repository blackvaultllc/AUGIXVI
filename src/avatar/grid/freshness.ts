/**
 * GRID FRESHNESS — every source on the grid declares its cadence and
 * is judged against it (Grid Phase 2, owner order 2026-12-14, from
 * Claude's fixes: "'No events' must be distinguishable from 'sensor
 * dead'"). This generalizes the standing liveFeeds.ts law (LIVE /
 * STALE with age / UNAVAILABLE) into the four-state form the deck
 * now carries everywhere: FRESH / STALE / DEGRADED / DEAD.
 *
 * Freshness is COMPUTED from last-seen, never stored: a source that
 * stops reporting reads DEAD, never "no events". Pure TS, no I/O.
 */

export type FreshnessState = "fresh" | "stale" | "degraded" | "dead";

export interface SourceDecl {
  id: string;
  kind: "camera" | "wifi" | "ble" | "gate" | "feed" | "host" | "net" | "agent" | "core";
  label: string;
  /** Cadence a heartbeat is expected at, seconds. */
  expectedEveryS: number;
  staleAfterS: number;
  deadAfterS: number;
  critical: boolean;
}

export interface SourceReading {
  decl: SourceDecl;
  /** Epoch ms of the last heartbeat/sighting; null = never seen. */
  lastSeenMs: number | null;
  /** Last heartbeat's own health flag; false = reporting but unwell. */
  lastOk: boolean;
}

export interface FreshnessVerdict {
  id: string;
  state: FreshnessState;
  /** Seconds since last seen; null when never seen. */
  ageS: number | null;
}

export function classifyFreshness(reading: SourceReading, nowMs: number): FreshnessVerdict {
  const { decl, lastSeenMs, lastOk } = reading;
  if (lastSeenMs === null) return { id: decl.id, state: "dead", ageS: null };
  const ageS = Math.max(0, Math.floor((nowMs - lastSeenMs) / 1000));
  if (ageS > decl.deadAfterS) return { id: decl.id, state: "dead", ageS };
  if (ageS > decl.staleAfterS) return { id: decl.id, state: "stale", ageS };
  if (!lastOk) return { id: decl.id, state: "degraded", ageS };
  return { id: decl.id, state: "fresh", ageS };
}

/** The word the deck prints for a verdict — age always rides with stale/dead. */
export function freshnessWords(v: FreshnessVerdict): string {
  switch (v.state) {
    case "fresh":
      return "FRESH";
    case "degraded":
      return "DEGRADED — reporting, last check failed";
    case "stale":
      return v.ageS === null ? "STALE" : `STALE · ${v.ageS}s old`;
    case "dead":
      return v.ageS === null ? "DEAD — never reported" : `DEAD · silent ${v.ageS}s`;
  }
}

/**
 * THE GRID SOURCE REGISTRY — every watch leg on the deck, with the
 * cadence it is held to. Producers heartbeat at their own rate; the
 * thresholds are the law they are judged by.
 */
export const GRID_SOURCES: SourceDecl[] = [
  { id: "ble-1", kind: "ble", label: "BLE Presence scan (Parrot)", expectedEveryS: 60, staleAfterS: 180, deadAfterS: 600, critical: true },
  { id: "wifi-mon", kind: "wifi", label: "WiFi Monitor", expectedEveryS: 60, staleAfterS: 180, deadAfterS: 600, critical: false },
  { id: "net-1", kind: "net", label: "Network Watch (ARP/DHCP)", expectedEveryS: 120, staleAfterS: 300, deadAfterS: 900, critical: true },
  { id: "sector-watch", kind: "camera", label: "Sector Watch (cameras)", expectedEveryS: 120, staleAfterS: 600, deadAfterS: 1800, critical: true },
  { id: "gate-log", kind: "gate", label: "Gate Log", expectedEveryS: 300, staleAfterS: 1800, deadAfterS: 7200, critical: false },
  { id: "swpc", kind: "feed", label: "Space Weather (SWPC)", expectedEveryS: 300, staleAfterS: 900, deadAfterS: 3600, critical: false },
  { id: "nws", kind: "feed", label: "NWS County Alerts", expectedEveryS: 600, staleAfterS: 1800, deadAfterS: 7200, critical: true },
  { id: "usgs", kind: "feed", label: "USGS Earthquakes", expectedEveryS: 600, staleAfterS: 1800, deadAfterS: 7200, critical: false },
  { id: "nhc", kind: "feed", label: "NHC Storms", expectedEveryS: 1800, staleAfterS: 3600, deadAfterS: 10800, critical: false },
  { id: "news", kind: "feed", label: "World News", expectedEveryS: 900, staleAfterS: 2700, deadAfterS: 10800, critical: false },
  { id: "kev", kind: "feed", label: "CISA KEV Catalog", expectedEveryS: 86400, staleAfterS: 172800, deadAfterS: 604800, critical: false },
  { id: "grid-core", kind: "core", label: "Grid Core (this watch)", expectedEveryS: 60, staleAfterS: 180, deadAfterS: 600, critical: true },
  { id: "honey-1", kind: "host", label: "Honey Canaries (Ọnyà's planted files)", expectedEveryS: 120, staleAfterS: 300, deadAfterS: 900, critical: true },
  { id: "drift-1", kind: "host", label: "Config Drift Watch (Iwu)", expectedEveryS: 3600, staleAfterS: 7200, deadAfterS: 172800, critical: false },
  { id: "redteam-1", kind: "host", label: "Red-Team Loop (Nnwale, monthly)", expectedEveryS: 2592000, staleAfterS: 2764800, deadAfterS: 3456000, critical: false },
  // Akụkọ's rounds land at 07:00 and 13:00 core time: expected
  // 6h (the daytime gap), stale 12h catches a missed morning
  // round the same day, dead 30h = a full day with no round.
  { id: "hack-news", kind: "feed", label: "Hack News Intake (Akụkọ's morning round)", expectedEveryS: 21600, staleAfterS: 43200, deadAfterS: 108000, critical: false },
];

export function sourceDecl(id: string): SourceDecl | undefined {
  return GRID_SOURCES.find((s) => s.id === id);
}

/** A transition the watchdog acts on: state changed since last tick. */
export interface FreshnessTransition {
  id: string;
  from: FreshnessState | null;
  to: FreshnessState;
}

export function diffFreshness(
  prev: Map<string, FreshnessState>,
  verdicts: FreshnessVerdict[],
): FreshnessTransition[] {
  const out: FreshnessTransition[] = [];
  for (const v of verdicts) {
    const from = prev.get(v.id) ?? null;
    if (from !== v.state) out.push({ id: v.id, from, to: v.state });
  }
  return out;
}
