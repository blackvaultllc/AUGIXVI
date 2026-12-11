import { useEffect, useRef, useState } from "react";
import { egyptianDateLabel } from "./egyptianCalendar";
import { useEgyptianMoment } from "./EgyptianTimeReadout";
import type { OsirisStance } from "./osirisPartner";

/**
 * THE COMMAND DECK FRAME (owner order 2026-12-11 ~10:00 CST):
 * the stage takes the format of the dashboard pictures he
 * sent — the Office Command Deck's format, stood around the
 * living seat: status tiles across the top, system meters on
 * the left, a warnings panel on the right, and a large
 * central core display whose container is Osiris's own box,
 * the Matrix falling inside it behind him (his clips are
 * matted now — AugiePresence carries that half). One format,
 * two sizes: the full frame on the PC, the tiles and the
 * core well on the phone.
 *
 * REAL DATA ONLY — the deck's law, carried from the Office:
 * every figure here is a value the stage already holds (its
 * status line, its core link, its phone brain, its measured
 * level and frame rate, its sensor states, the partner's
 * standing stance, the Egyptian reckoning). Nothing is
 * simulated; a warning stands only when the stage's own
 * flags raise it. The frame is chrome: pointer-events none,
 * and it hides with the rest of the chrome on his clean
 * screen.
 */

export const STANCE_NAMES: Record<OsirisStance, string> = {
  seat: "AT HIS SEAT",
  watch: "WATCH",
  counsel: "COUNSEL",
  field: "FIELD",
  court: "COURT",
};

const CHART_BARS = 28;

export function StageDeckFrame({
  status,
  intensity,
  core,
  phoneBrain,
  fps,
  particles,
  level,
  sensors,
  stance,
  warnings,
}: {
  status: string;
  intensity: string;
  core: string;
  phoneBrain: string;
  fps: number;
  particles: number;
  /** The stage's measured speech level, 0..1 — the chart's feed. */
  level: number;
  sensors: { camera: boolean; mic: boolean; hands: boolean } | null;
  stance: OsirisStance;
  warnings: string[];
}) {
  const moment = useEgyptianMoment();
  const [history, setHistory] = useState<number[]>(() => Array(CHART_BARS).fill(0));
  const levelRef = useRef(level);
  levelRef.current = level;

  // The chart samples the stage's real level five times a
  // second — the voice's own recent past, drawn as bars.
  useEffect(() => {
    const id = setInterval(() => {
      setHistory((bars) => [...bars.slice(1), Math.max(0, Math.min(1, levelRef.current))]);
    }, 200);
    return () => clearInterval(id);
  }, []);

  const tiles: Array<{ label: string; value: string }> = [
    { label: "STATUS", value: status },
    { label: "CORE", value: core },
    { label: "PHONE BRAIN", value: phoneBrain },
    { label: "INTENSITY", value: intensity },
    {
      label: "EGYPTIAN",
      value: moment ? egyptianDateLabel(moment.date) : "—",
    },
    { label: "STANCE", value: STANCE_NAMES[stance] },
  ];

  return (
    <div className="stage-deck" aria-hidden="true">
      <div className="stage-deck__tiles">
        {tiles.map((tile) => (
          <div key={tile.label} className="stage-deck__tile">
            <span className="stage-deck__tile-value">{tile.value}</span>
            <span className="stage-deck__tile-label">{tile.label}</span>
          </div>
        ))}
      </div>

      <section className="stage-deck__panel stage-deck__meters" aria-label="System meters">
        <h3 className="stage-deck__heading">System Meters</h3>
        <div className="stage-deck__meter">
          <span className="stage-deck__meter-label">VOICE LEVEL</span>
          <span className="stage-deck__track">
            <span
              className="stage-deck__fill"
              style={{ width: `${Math.round(Math.max(0, Math.min(1, level)) * 100)}%` }}
            />
          </span>
          <span className="stage-deck__meter-value">{Math.round(Math.max(0, Math.min(1, level)) * 100)}%</span>
        </div>
        <div className="stage-deck__meter">
          <span className="stage-deck__meter-label">FRAME RATE</span>
          <span className="stage-deck__track">
            <span
              className="stage-deck__fill"
              style={{ width: `${Math.round(Math.max(0, Math.min(100, (fps / 60) * 100)))}%` }}
            />
          </span>
          <span className="stage-deck__meter-value">{fps} FPS</span>
        </div>
        <div className="stage-deck__meter">
          <span className="stage-deck__meter-label">RAIN FIELD</span>
          <span className="stage-deck__track">
            <span
              className="stage-deck__fill"
              style={{ width: `${Math.round(Math.max(0, Math.min(100, particles / 1000)))}%` }}
            />
          </span>
          <span className="stage-deck__meter-value">{(particles / 1000).toFixed(0)}K PTS</span>
        </div>
        <div className="stage-deck__chart" role="img" aria-label="Voice level, recent">
          {history.map((v, i) => (
            <span
              key={i}
              className="stage-deck__chart-bar"
              style={{ height: `${Math.max(4, Math.round(v * 100))}%` }}
            />
          ))}
        </div>
        <p className="stage-deck__chart-label">VOICE — THE LAST SECONDS</p>
        <div className="stage-deck__sensors">
          <span className={`stage-deck__sensor${sensors?.camera ? " is-on" : ""}`}>CAM</span>
          <span className={`stage-deck__sensor${sensors?.mic ? " is-on" : ""}`}>MIC</span>
          <span className={`stage-deck__sensor${sensors?.hands ? " is-on" : ""}`}>HANDS</span>
        </div>
      </section>

      <div className="stage-deck__core">
        <span className="stage-deck__core-plate">OSIRIS — CENTER CORE</span>
      </div>

      <section
        className={`stage-deck__panel stage-deck__warnings${warnings.length ? " has-warnings" : ""}`}
        aria-label="Warnings"
      >
        <h3 className="stage-deck__heading">Warnings</h3>
        {warnings.length ? (
          <ul className="stage-deck__warning-list">
            {warnings.map((warning) => (
              <li key={warning} className="stage-deck__warning">
                {warning}
              </li>
            ))}
          </ul>
        ) : (
          <p className="stage-deck__calm">No warnings — the board stands in balance.</p>
        )}
      </section>
    </div>
  );
}
