/**
 * THE RAIN CONTROLS' STORE (owner order 2026-12-04): the Matrix
 * rain is the background of the whole construct — the landing and
 * gate (the OUTSIDE) and the signed-in interface (the INSIDE) —
 * and from his operator panel he sets how it falls on each side
 * separately: density, speed, and pause, the sandbox rain's own
 * controls carried into the construct. These are rain controls,
 * never a theme change — the theme is locked, black, gold, and
 * red forever, and there is no wallpaper option anywhere in this.
 *
 * The settings live in the browser's local store on his machine,
 * one record per side, and every wall on that side reads them
 * live: a change in the panel lands on the rain at once, and the
 * gate he signs in through tomorrow falls the way he left it.
 * Other seats see the rain itself, never these controls — the
 * panel that carries them stands on the operator's side only.
 */

export type RainSurface = "inside" | "outside";

export interface RainSettings {
  /** Column density multiplier: 1 is the wall's standing measure. */
  density: number;
  /** Fall speed multiplier: 1 is the calibrated working pace. */
  speed: number;
  /** The rain stands still (one frame) while this is set. */
  paused: boolean;
}

export const RAIN_DENSITY_MIN = 0.2;
export const RAIN_DENSITY_MAX = 2;
export const RAIN_SPEED_MIN = 0.25;
export const RAIN_SPEED_MAX = 3;

export const DEFAULT_RAIN_SETTINGS: RainSettings = { density: 1, speed: 1, paused: false };

const STORAGE_KEYS: Record<RainSurface, string> = {
  inside: "augi.rain.inside.v1",
  outside: "augi.rain.outside.v1",
};

/** The event every wall listens for when the operator moves a control. */
export const RAIN_SETTINGS_EVENT = "augi-rain-settings";

function clamp(value: number, min: number, max: number, fallback: number): number {
  if (!Number.isFinite(value)) return fallback;
  return Math.min(max, Math.max(min, value));
}

/** Bring any stored or handed-in record inside the standing bounds. */
export function saneRainSettings(raw: Partial<RainSettings> | null | undefined): RainSettings {
  if (!raw) return { ...DEFAULT_RAIN_SETTINGS };
  return {
    density: clamp(raw.density ?? 1, RAIN_DENSITY_MIN, RAIN_DENSITY_MAX, 1),
    speed: clamp(raw.speed ?? 1, RAIN_SPEED_MIN, RAIN_SPEED_MAX, 1),
    paused: raw.paused === true,
  };
}

function storage(): Storage | null {
  try {
    return typeof localStorage === "undefined" ? null : localStorage;
  } catch {
    return null; // a store that refuses (private mode, SSR) leaves the defaults standing
  }
}

/** The rain settings standing for one side right now. */
export function loadRainSettings(surface: RainSurface): RainSettings {
  const store = storage();
  if (!store) return { ...DEFAULT_RAIN_SETTINGS };
  try {
    const raw = store.getItem(STORAGE_KEYS[surface]);
    if (!raw) return { ...DEFAULT_RAIN_SETTINGS };
    return saneRainSettings(JSON.parse(raw) as Partial<RainSettings>);
  } catch {
    return { ...DEFAULT_RAIN_SETTINGS };
  }
}

/** Set one side's rain and tell every wall on this machine at once. */
export function saveRainSettings(surface: RainSurface, next: RainSettings): RainSettings {
  const clean = saneRainSettings(next);
  const store = storage();
  if (store) {
    try {
      store.setItem(STORAGE_KEYS[surface], JSON.stringify(clean));
    } catch {
      // the in-memory word below still carries the change to the walls
    }
  }
  if (typeof window !== "undefined" && typeof window.dispatchEvent === "function") {
    window.dispatchEvent(new CustomEvent(RAIN_SETTINGS_EVENT, { detail: { surface } }));
  }
  return clean;
}

/**
 * Hear the rain settings change — the operator's panel moving, or
 * another tab of his doing it. Returns the unsubscribe.
 */
export function subscribeRainSettings(surface: RainSurface, onChange: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const onCustom = (event: Event) => {
    const detail = (event as CustomEvent<{ surface?: RainSurface }>).detail;
    if (!detail || detail.surface === surface) onChange();
  };
  const onStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEYS[surface]) onChange();
  };
  window.addEventListener(RAIN_SETTINGS_EVENT, onCustom);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(RAIN_SETTINGS_EVENT, onCustom);
    window.removeEventListener("storage", onStorage);
  };
}

/** Columns a plane rains at a given density — at least one, always. */
export function rainColumnCount(baseColumns: number, density: number): number {
  return Math.max(1, Math.round(baseColumns * clamp(density, RAIN_DENSITY_MIN, RAIN_DENSITY_MAX, 1)));
}

/** The step clock at a given speed — faster rain, shorter step. */
export function rainStepMs(baseStepMs: number, speed: number): number {
  return baseStepMs / clamp(speed, RAIN_SPEED_MIN, RAIN_SPEED_MAX, 1);
}
