/**
 * THE RAIN CONTROL — the Captain's hand on the Matrix rain
 * (owner order 2026-12-04): the sandbox rain he approved is the
 * background of the whole interface, and from his Status panel
 * he sets how it falls — density, speed, and pause, the sandbox
 * controls carried in — for the OUTSIDE (the landing and the
 * gate) and the INSIDE (the signed-in interface) separately.
 *
 * It stands in the operator Status panel, under the Announcement
 * control, in the same gold record style. Operator surface only:
 * the panel itself stands behind his sign-in, and the settings
 * it writes are this machine's rain settings — other seats see
 * the rain itself, never this control. These are rain controls,
 * not a theme change: the theme is locked, black, gold, and red
 * forever, and no wallpaper option exists anywhere in Augie.
 */
import { useEffect, useState } from "react";
import {
  RAIN_DENSITY_MAX,
  RAIN_DENSITY_MIN,
  RAIN_SPEED_MAX,
  RAIN_SPEED_MIN,
  loadRainSettings,
  saveRainSettings,
  subscribeRainSettings,
  type RainSettings,
  type RainSurface,
} from "./rainSettings";

function RainSection({
  surface,
  title,
  line,
}: {
  surface: RainSurface;
  title: string;
  line: string;
}) {
  const [settings, setSettings] = useState<RainSettings>(() => loadRainSettings(surface));

  useEffect(() => {
    setSettings(loadRainSettings(surface));
    return subscribeRainSettings(surface, () => setSettings(loadRainSettings(surface)));
  }, [surface]);

  const apply = (next: RainSettings) => setSettings(saveRainSettings(surface, next));

  return (
    <div className="avatar-rain__section">
      <div className="avatar-rain__section-title">{title}</div>
      <div className="avatar-announce__line">{line}</div>
      <label className="avatar-announce__line" htmlFor={`rain-speed-${surface}`}>
        Speed — slower · faster: ×{settings.speed.toFixed(2)}
      </label>
      <input
        id={`rain-speed-${surface}`}
        className="avatar-rain__slider"
        type="range"
        min={RAIN_SPEED_MIN}
        max={RAIN_SPEED_MAX}
        step={0.05}
        value={settings.speed}
        onChange={(e) => apply({ ...settings, speed: Number(e.target.value) })}
      />
      <label className="avatar-announce__line" htmlFor={`rain-density-${surface}`}>
        Density — thinner · thicker: ×{settings.density.toFixed(2)}
      </label>
      <input
        id={`rain-density-${surface}`}
        className="avatar-rain__slider"
        type="range"
        min={RAIN_DENSITY_MIN}
        max={RAIN_DENSITY_MAX}
        step={0.05}
        value={settings.density}
        onChange={(e) => apply({ ...settings, density: Number(e.target.value) })}
      />
      <button
        className="avatar-announce__button"
        type="button"
        onClick={() => apply({ ...settings, paused: !settings.paused })}
      >
        {settings.paused ? "RESUME THE RAIN" : "PAUSE THE RAIN"}
      </button>
    </div>
  );
}

export function RainControl() {
  return (
    <div className="avatar-rain" aria-label="Matrix rain controls">
      <div className="avatar-announce__title">RAIN</div>
      <RainSection
        surface="outside"
        title="OUTSIDE — LANDING AND GATE"
        line="The rain on the front door, before sign-in."
      />
      <RainSection
        surface="inside"
        title="INSIDE — SIGNED-IN INTERFACE"
        line="The rain behind the stage and every inside wall."
      />
    </div>
  );
}
