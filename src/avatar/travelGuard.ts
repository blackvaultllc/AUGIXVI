/**
 * TRAVEL GUARD — the record behind the Security Defense Map
 * (owner order 2026-12-15). A standing page for when his daughter
 * is out of the country: the place he sets for her, the emergency
 * numbers of the area, the family and friends in the area, and the
 * area intelligence card — every figure sourced and graded.
 *
 * This module is the plain record: types, the sanitizer every read
 * and write passes through, the coordinate articulation, and the
 * seed. The seed carries ONE built card — Morocco, the named first
 * case — built only from public sources that were opened and read
 * (U.S. Department of State, OSAC, UNODC via the World Bank,
 * Numbeo, the Moroccan Ministry of Tourism). The contacts section
 * starts EMPTY: no contact is ever invented. Her location starts
 * unset: it is the place he sets on the page, by hand — this page
 * does not track any person live, and says so on its face.
 */
export type IntelGrade = "proven" | "reported" | "not-settled" | "unavailable";

export const INTEL_GRADE_WORDS: Record<IntelGrade, string> = {
  proven: "PROVEN — on the record",
  reported: "REPORTED — published, not independently settled",
  "not-settled": "NOT SETTLED",
  unavailable: "UNAVAILABLE — no figure stands",
};

/** The one-word grade, for the chip that stands beside a label. */
export const INTEL_GRADE_SHORT: Record<IntelGrade, string> = {
  proven: "PROVEN",
  reported: "REPORTED",
  "not-settled": "NOT SETTLED",
  unavailable: "UNAVAILABLE",
};

export const DEFENSE_MAP_TRUTH_WORDS =
  "Reference and location articulation only. This page does not track any person live — her location is the place set on this page, by hand.";

export const DEFENSE_MAP_DEPARTMENT_WORDS = "A defense tool standing under Agamoss — head of security.";

export interface GuardPoint {
  lat: number;
  lon: number;
}

export interface GuardedLocation extends GuardPoint {
  label: string;
  note: string;
  setAtMs: number;
}

export interface EmergencyEntry {
  id: string;
  label: string;
  number: string;
  note: string;
  /** Where the number came from; null for entries the owner added himself. */
  source: string | null;
}

export interface GuardContact {
  id: string;
  name: string;
  relation: string;
  address: string;
  phone: string;
  note: string;
}

export interface AreaIntelEntry {
  id: string;
  label: string;
  /** The figure itself; null when no figure stands (UNAVAILABLE). */
  value: string | null;
  detail: string;
  source: string;
  sourceUrl: string;
  sourceDate: string;
  grade: IntelGrade;
}

export interface AreaCard {
  country: string;
  code: string;
  center: GuardPoint;
  zoom: number;
  builtDate: string;
  entries: AreaIntelEntry[];
}

export interface TravelGuardFile {
  version: 1;
  updatedAtMs: number;
  location: GuardedLocation | null;
  emergency: EmergencyEntry[];
  contacts: GuardContact[];
  cards: AreaCard[];
}

/** Well-known Moroccan cities, for the map's quick roads. */
export const MOROCCO_CITIES: Array<{ name: string } & GuardPoint> = [
  { name: "Casablanca", lat: 33.5731, lon: -7.5898 },
  { name: "Rabat", lat: 34.0209, lon: -6.8416 },
  { name: "Marrakech", lat: 31.6295, lon: -7.9811 },
  { name: "Agadir", lat: 30.4278, lon: -9.5981 },
  { name: "Tangier", lat: 35.7595, lon: -5.834 },
  { name: "Fes", lat: 34.0181, lon: -5.0078 },
];

const STATE_MA = "U.S. Department of State — Morocco country information (travel.state.gov)";
const OSAC_MA = "OSAC — Morocco Country Security Report, August 11, 2026";

function moroccoCard(): AreaCard {
  return {
    country: "Morocco",
    code: "MA",
    center: { lat: 33.5731, lon: -7.5898 },
    zoom: 11,
    builtDate: "2026-12-15",
    entries: [
      {
        id: "advisory",
        label: "U.S. travel advisory",
        value: "Level 2 of 4 — Exercise Increased Caution",
        detail:
          "The standing risk indicator is Terrorism (T): terrorist groups continue to plot possible attacks in Morocco, and Moroccan security services are assessed as proactive against them. No Crime (C), Kidnapping (K), or Civil Unrest (U) indicator stands on the advisory.",
        source: "U.S. Department of State — Morocco Travel Advisory",
        sourceUrl: "https://travel.state.gov/en/international-travel/travel-advisories/morocco.html",
        sourceDate: "2026-08-13",
        grade: "proven",
      },
      {
        id: "crime-general",
        label: "Crime — the general picture",
        value: "Petty crime is the serious concern; violent crime against tourists is less common",
        detail:
          "Pickpocketing and bag snatching concentrate in medinas, souks, markets, and public transportation in major cities and tourist areas. Muggings and assaults do occur, particularly in remote areas or at night. Police responsiveness to reports by U.S. citizens can be inconsistent.",
        source: STATE_MA,
        sourceUrl: "https://travel.state.gov/en/international-travel/travel-advisories/morocco.html",
        sourceDate: "2026-08-13",
        grade: "proven",
      },
      {
        id: "crime-threat-cities",
        label: "Crime threat by city (official U.S. interests)",
        value: "Casablanca HIGH · Rabat MEDIUM",
        detail:
          "The State Department's threat assessments for crime directed at or affecting official U.S. government interests, carried in the OSAC country security report.",
        source: OSAC_MA,
        sourceUrl: "https://www.osac.gov/Content/Report/216e5ae5-953e-4ca7-8e03-1c2cd25ffbc2",
        sourceDate: "2026-08-11",
        grade: "proven",
      },
      {
        id: "crime-trend",
        label: "Crime trend (Moroccan police figures)",
        value: "Violent crime reported down 10% in 2024",
        detail:
          "Figures of Morocco's Directorate of National Security (DGSN) carried by OSAC: robberies under threat −24%, vehicle thefts −20%, robberies with violence −12%, burglaries −10%, and a 95% crime resolution rate for 2024.",
        source: OSAC_MA,
        sourceUrl: "https://www.osac.gov/Content/Report/216e5ae5-953e-4ca7-8e03-1c2cd25ffbc2",
        sourceDate: "2026-08-11",
        grade: "reported",
      },
      {
        id: "homicide",
        label: "Homicide rate",
        value: "1.71 per 100,000 people (2023)",
        detail:
          "Victims of intentional homicide, UNODC data carried in the World Bank series. The series carries no figure yet for 2024 or 2025.",
        source: "UNODC via World Bank — indicator VC.IHR.PSRC.P5",
        sourceUrl: "https://api.worldbank.org/v2/country/MA/indicator/VC.IHR.PSRC.P5",
        sourceDate: "2023 data; series updated 2026-11-11",
        grade: "proven",
      },
      {
        id: "kidnapping",
        label: "Kidnapping rate",
        value: null,
        detail:
          "No official kidnapping rate is published for Morocco, so no figure stands here. What stands instead, as an assessment and not a rate: the State Department places no Kidnapping (K) indicator on Morocco, and OSAC assesses the kidnapping threat in Morocco as historically low.",
        source: OSAC_MA,
        sourceUrl: "https://www.osac.gov/Content/Report/216e5ae5-953e-4ca7-8e03-1c2cd25ffbc2",
        sourceDate: "2026-08-11",
        grade: "unavailable",
      },
      {
        id: "crime-index",
        label: "Crime index (public perception index)",
        value: "47.94 of 100 — Moderate",
        detail:
          "Numbeo's crowd-sourced perception index (916 contributors) — published perceptions, not official statistics. Safety walking alone reads 66.46 by day and 38.64 by night on the same index.",
        source: "Numbeo — Crime Index, Morocco",
        sourceUrl: "https://www.numbeo.com/crime/country_result.jsp?country=Morocco",
        sourceDate: "Updated 2026-12-06",
        grade: "reported",
      },
      {
        id: "tourism",
        label: "Do tourists go there",
        value: "Yes — 17.4 million arrivals in 2024, a record; the most-visited destination in Africa",
        detail:
          "Ministry of Tourism figures: 8.8 million foreign tourists (+23%) and 8.6 million Moroccans resident abroad (+17%) in 2024. Arrivals for 2025 are reported at 19.8 million, another record, on Ministry figures as reported.",
        source: "Ministry of Tourism (Morocco), via Maroc.ma; UN Tourism",
        sourceUrl: "https://maroc.ma/en/news/morocco-shatters-tourism-record-174-million-visitors-2024",
        sourceDate: "2025-01-09",
        grade: "proven",
      },
    ],
  };
}

function moroccoEmergency(): EmergencyEntry[] {
  return [
    { id: "ma-police", label: "Police", number: "190", note: "From a mobile phone. 19 from a landline.", source: STATE_MA },
    { id: "ma-ambulance", label: "Ambulance", number: "150", note: "From a mobile phone. 15 from a landline.", source: STATE_MA },
    { id: "ma-gendarmerie", label: "Gendarmerie Royale (rural areas)", number: "177", note: "The rural and highway police.", source: STATE_MA },
    {
      id: "ma-embassy",
      label: "U.S. Embassy Rabat",
      number: "+212 537-63-72-00",
      note: "Km 5.7, Avenue Mohamed VI, Souissi, Rabat. The embassy offers no consular services — U.S. citizens are served at the consulate in Casablanca.",
      source: OSAC_MA,
    },
    {
      id: "ma-embassy-after-hours",
      label: "U.S. Mission after-hours emergency",
      number: "+212 661-13-19-39",
      note: "The duty line for U.S. citizens in emergency, outside office hours.",
      source: OSAC_MA,
    },
    {
      id: "ma-consulate",
      label: "U.S. Consulate General Casablanca",
      number: "+212 522-64-20-99",
      note: "Rue des Liserons, Casablanca Finance City. American Citizen Services stand here.",
      source: OSAC_MA,
    },
  ];
}

export function emptyTravelGuardFile(): TravelGuardFile {
  return { version: 1, updatedAtMs: 0, location: null, emergency: [], contacts: [], cards: [] };
}

export function seededTravelGuard(nowMs: number): TravelGuardFile {
  return {
    version: 1,
    updatedAtMs: nowMs,
    location: null,
    emergency: moroccoEmergency(),
    contacts: [],
    cards: [moroccoCard()],
  };
}

/* ------------------------------------------------------------------ */
/* Sanitizer — every read and every write passes through here.        */
/* ------------------------------------------------------------------ */

const CAPS = {
  emergency: 60,
  contacts: 120,
  cards: 16,
  entries: 32,
  label: 160,
  number: 60,
  note: 600,
  name: 160,
  address: 400,
  phone: 60,
  value: 400,
  detail: 1600,
  source: 300,
  url: 500,
  date: 60,
  country: 120,
  code: 8,
} as const;

function clean(value: unknown, cap: number): string {
  return typeof value === "string" ? value.trim().slice(0, cap) : "";
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function isGuardPoint(value: unknown): value is GuardPoint {
  if (!isRecord(value)) return false;
  const lat = value["lat"];
  const lon = value["lon"];
  return (
    typeof lat === "number" &&
    Number.isFinite(lat) &&
    lat >= -90 &&
    lat <= 90 &&
    typeof lon === "number" &&
    Number.isFinite(lon) &&
    lon >= -180 &&
    lon <= 180
  );
}

function cleanPoint(value: unknown): GuardPoint | null {
  return isGuardPoint(value) ? { lat: value.lat, lon: value.lon } : null;
}

const GRADES: readonly string[] = ["proven", "reported", "not-settled", "unavailable"];

function cleanGrade(value: unknown): IntelGrade {
  return typeof value === "string" && GRADES.includes(value) ? (value as IntelGrade) : "not-settled";
}

function cleanId(value: unknown, fallback: string): string {
  const id = clean(value, 80);
  return id.length > 0 ? id : fallback;
}

export function sanitizeTravelGuardFile(raw: unknown): TravelGuardFile {
  if (!isRecord(raw)) return emptyTravelGuardFile();

  let location: GuardedLocation | null = null;
  if (isRecord(raw["location"]) && isGuardPoint(raw["location"])) {
    const loc = raw["location"];
    location = {
      lat: loc["lat"] as number,
      lon: loc["lon"] as number,
      label: clean(loc["label"], CAPS.label) || "Set place",
      note: clean(loc["note"], CAPS.note),
      setAtMs: typeof loc["setAtMs"] === "number" && Number.isFinite(loc["setAtMs"]) ? loc["setAtMs"] : 0,
    };
  }

  const emergency: EmergencyEntry[] = [];
  if (Array.isArray(raw["emergency"])) {
    for (const row of raw["emergency"].slice(0, CAPS.emergency)) {
      if (!isRecord(row)) continue;
      const label = clean(row["label"], CAPS.label);
      const number = clean(row["number"], CAPS.number);
      if (!label || !number) continue;
      emergency.push({
        id: cleanId(row["id"], `em-${emergency.length}`),
        label,
        number,
        note: clean(row["note"], CAPS.note),
        source: typeof row["source"] === "string" && row["source"].trim() ? clean(row["source"], CAPS.source) : null,
      });
    }
  }

  const contacts: GuardContact[] = [];
  if (Array.isArray(raw["contacts"])) {
    for (const row of raw["contacts"].slice(0, CAPS.contacts)) {
      if (!isRecord(row)) continue;
      const name = clean(row["name"], CAPS.name);
      if (!name) continue;
      contacts.push({
        id: cleanId(row["id"], `ct-${contacts.length}`),
        name,
        relation: clean(row["relation"], CAPS.label),
        address: clean(row["address"], CAPS.address),
        phone: clean(row["phone"], CAPS.phone),
        note: clean(row["note"], CAPS.note),
      });
    }
  }

  const cards: AreaCard[] = [];
  if (Array.isArray(raw["cards"])) {
    for (const row of raw["cards"].slice(0, CAPS.cards)) {
      if (!isRecord(row)) continue;
      const center = cleanPoint(row["center"]);
      const country = clean(row["country"], CAPS.country);
      if (!center || !country) continue;
      const entries: AreaIntelEntry[] = [];
      if (Array.isArray(row["entries"])) {
        for (const entry of row["entries"].slice(0, CAPS.entries)) {
          if (!isRecord(entry)) continue;
          const label = clean(entry["label"], CAPS.label);
          if (!label) continue;
          const grade = cleanGrade(entry["grade"]);
          const value = clean(entry["value"], CAPS.value);
          entries.push({
            id: cleanId(entry["id"], `in-${entries.length}`),
            label,
            value: grade === "unavailable" ? null : value || null,
            detail: clean(entry["detail"], CAPS.detail),
            source: clean(entry["source"], CAPS.source),
            sourceUrl: clean(entry["sourceUrl"], CAPS.url),
            sourceDate: clean(entry["sourceDate"], CAPS.date),
            grade,
          });
        }
      }
      const zoomRaw = row["zoom"];
      cards.push({
        country,
        code: clean(row["code"], CAPS.code).toUpperCase(),
        center,
        zoom: typeof zoomRaw === "number" && Number.isFinite(zoomRaw) ? Math.min(19, Math.max(2, Math.round(zoomRaw))) : 6,
        builtDate: clean(row["builtDate"], CAPS.date),
        entries,
      });
    }
  }

  return {
    version: 1,
    updatedAtMs:
      typeof raw["updatedAtMs"] === "number" && Number.isFinite(raw["updatedAtMs"]) ? raw["updatedAtMs"] : 0,
    location,
    emergency,
    contacts,
    cards,
  };
}

/* ------------------------------------------------------------------ */
/* Coordinate articulation                                            */
/* ------------------------------------------------------------------ */

/** "33.573100° N" — latitude spoken whole, hemisphere named. */
export function formatLat(lat: number): string {
  return `${Math.abs(lat).toFixed(6)}° ${lat >= 0 ? "N" : "S"}`;
}

/** "7.589800° W" — longitude spoken whole, hemisphere named. */
export function formatLon(lon: number): string {
  return `${Math.abs(lon).toFixed(6)}° ${lon >= 0 ? "E" : "W"}`;
}

/** "33.573100, -7.589800" — the machine form, for copying. */
export function formatPair(point: GuardPoint): string {
  return `${point.lat.toFixed(6)}, ${point.lon.toFixed(6)}`;
}

/**
 * Reads typed coordinates: "33.5731, -7.5898", "33.5731 -7.5898",
 * "33.5731 N, 7.5898 W", "lat 33.5731 lon -7.5898". Anything else
 * reads as null — the caller then tries the place-name road.
 */
export function parseLatLon(text: string): GuardPoint | null {
  if (typeof text !== "string") return null;
  const t = text.trim().toLowerCase().replace(/°/g, " ").replace(/,/g, " ");
  const tokens = t.split(/\s+/).filter(Boolean);
  const nums: Array<{ value: number; hemi: string | null }> = [];
  for (const token of tokens) {
    if (token === "lat" || token === "lon" || token === "lng" || token === "latitude" || token === "longitude") continue;
    const match = /^(-?\d+(?:\.\d+)?)([nsew])?$/.exec(token);
    if (match) {
      nums.push({ value: Number.parseFloat(match[1]!), hemi: match[2] ?? null });
      continue;
    }
    if (/^[nsew]$/.test(token) && nums.length > 0) {
      nums[nums.length - 1]!.hemi = token;
      continue;
    }
    return null;
  }
  if (nums.length !== 2) return null;
  let [a, b] = nums as [{ value: number; hemi: string | null }, { value: number; hemi: string | null }];
  // A longitude hemisphere on the first token means the pair came lon-first.
  if ((a.hemi === "e" || a.hemi === "w") && (b.hemi === "n" || b.hemi === "s")) {
    [a, b] = [b, a];
  }
  let lat = a.value;
  let lon = b.value;
  if (a.hemi === "s") lat = -Math.abs(lat);
  if (a.hemi === "n") lat = Math.abs(lat);
  if (b.hemi === "w") lon = -Math.abs(lon);
  if (b.hemi === "e") lon = Math.abs(lon);
  const point = { lat, lon };
  return isGuardPoint(point) ? point : null;
}
