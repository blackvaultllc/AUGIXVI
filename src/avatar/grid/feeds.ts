/**
 * GRID FEEDS — space weather and world status, parsed pure (Grid
 * Phase 2). Every parser takes the feed's own JSON shape and
 * returns plain facts or null; a feed that does not answer parses
 * as UNAVAILABLE upstream and is never dressed. Sources are the
 * same public feeds the Infinity Engine uses (SWPC, USGS, NWS,
 * NHC), now wired into the construct's own grid.
 *
 * LABEL LAW: the SWPC panel is SPACE WEATHER. It is not, and never
 * claims to be, EMP detection. What it gives is the G/S/R storm
 * scales, the Kp index, solar wind and the L1 Bz — the ~15–60
 * minute warning a coronal mass ejection gives before it arrives,
 * and its effects on GPS, HF radio and timing.
 */

export interface SpaceWeather {
  /** Latest planetary K index (0..9). */
  kp: number | null;
  /** Highest storm scale in current SWPC alerts: e.g. "G2", "S1", "R3". */
  scales: string[];
  alertLines: string[];
  fetchedAtMs: number;
}

/** SWPC planetary K-index product: array of rows, header row first. */
export function parseSwpcKp(json: unknown): number | null {
  if (!Array.isArray(json) || json.length < 2) return null;
  const last = json[json.length - 1] as unknown[];
  if (!Array.isArray(last)) return null;
  const kp = Number(last[1] ?? NaN);
  return Number.isFinite(kp) ? kp : null;
}

export interface SwpcAlert {
  message: string;
  scale: string | null;
}

/** SWPC alerts product: [{issue_datetime, message, ...}]. Scale read from the message's own NOAA line. */
export function parseSwpcAlerts(json: unknown): SwpcAlert[] {
  if (!Array.isArray(json)) return [];
  const out: SwpcAlert[] = [];
  for (const row of json as Array<{ message?: unknown }>) {
    if (typeof row?.message !== "string") continue;
    const m = row.message.match(/NOAA Scale:?\s*([GSR][0-5])/i) ?? row.message.match(/\b([GSR][1-5])\b/);
    out.push({ message: row.message.slice(0, 400), scale: m?.[1] ? m[1].toUpperCase() : null });
  }
  return out.slice(0, 6);
}

export interface NwsAlert {
  event: string;
  severity: string;
  headline: string;
  endsMs: number | null;
}

/** api.weather.gov alerts/active GeoJSON for the county zone. */
export function parseNwsAlerts(json: unknown): NwsAlert[] {
  const features = (json as { features?: unknown })?.features;
  if (!Array.isArray(features)) return [];
  const out: NwsAlert[] = [];
  for (const f of features as Array<{ properties?: Record<string, unknown> }>) {
    const p = f?.properties ?? {};
    if (typeof p["event"] !== "string") continue;
    out.push({
      event: p["event"] as string,
      severity: typeof p["severity"] === "string" ? (p["severity"] as string) : "Unknown",
      headline: typeof p["headline"] === "string" ? (p["headline"] as string) : (p["event"] as string),
      endsMs: typeof p["ends"] === "string" ? Date.parse(p["ends"] as string) : null,
    });
  }
  return out;
}

export interface Quake {
  mag: number;
  place: string;
  atMs: number;
}

/** USGS GeoJSON (day feed): the strongest few, facts only. */
export function parseUsgs(json: unknown, cap = 5): Quake[] {
  const features = (json as { features?: unknown })?.features;
  if (!Array.isArray(features)) return [];
  const out: Quake[] = [];
  for (const f of features as Array<{ properties?: Record<string, unknown> }>) {
    const p = f?.properties ?? {};
    if (typeof p["mag"] !== "number" || typeof p["place"] !== "string" || typeof p["time"] !== "number") continue;
    out.push({ mag: p["mag"] as number, place: p["place"] as string, atMs: p["time"] as number });
  }
  return out.sort((a, b) => b.mag - a.mag).slice(0, cap);
}

export interface Storm {
  name: string;
  classification: string;
  intensityKt: number | null;
}

/** NHC CurrentStorms.json. */
export function parseNhc(json: unknown): Storm[] {
  const active = (json as { activeStorms?: unknown })?.activeStorms;
  if (!Array.isArray(active)) return [];
  const out: Storm[] = [];
  for (const s of active as Array<Record<string, unknown>>) {
    if (typeof s["name"] !== "string") continue;
    out.push({
      name: s["name"] as string,
      classification: typeof s["classification"] === "string" ? (s["classification"] as string) : "?",
      intensityKt: typeof s["intensity"] === "number" ? (s["intensity"] as number) : null,
    });
  }
  return out;
}

/** World News via the house's standing keyless relay — the same
 * BBC World road liveFeeds.fetchNews reads for the deck. */
export function parseNewsTitles(json: unknown, cap = 10): string[] {
  const items = (json as { items?: unknown })?.items;
  if (!Array.isArray(items)) return [];
  const out: string[] = [];
  for (const entry of items as Array<Record<string, unknown>>) {
    const title = typeof entry["title"] === "string" ? entry["title"].trim() : "";
    if (title) out.push(title);
    if (out.length >= cap) break;
  }
  return out;
}

export const FEED_URLS = {
  swpcKp: "https://services.swpc.noaa.gov/products/noaa-planetary-k-index.json",
  swpcAlerts: "https://services.swpc.noaa.gov/products/alerts.json",
  /** Mobile County, Alabama — the owner's county (zone ALC097). */
  nwsCounty: "https://api.weather.gov/alerts/active?zone=ALC097",
  usgsDay: "https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/2.5_day.geojson",
  nhc: "https://www.nhc.noaa.gov/CurrentStorms.json",
  news: "https://api.rss2json.com/v1/api.json?rss_url=https%3A%2F%2Ffeeds.bbci.co.uk%2Fnews%2Fworld%2Frss.xml",
  kev: "https://www.cisa.gov/sites/default/files/feeds/known_exploited_vulnerabilities.json",
} as const;

export const SPACE_WEATHER_WORDS =
  "SPACE WEATHER — not EMP detection. SWPC storm scales (G geomagnetic, S solar radiation, R radio blackout), " +
  "the Kp index and L1 solar wind give roughly 15–60 minutes of warning before a coronal mass ejection arrives; " +
  "the effects that reach this house are GPS error, HF radio fade and timing drift.";
