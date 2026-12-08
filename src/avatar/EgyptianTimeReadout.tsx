/**
 * THE EGYPTIAN READOUT (owner order 2026-12-08: "add the
 * Egyptian time and the Egyptian calendar so I can follow that
 * too"). The compact line rides his Status panel — the stage's
 * one readout cluster, where his standing law keeps the stage's
 * lines — and a tap opens the full Egyptian Calendar window.
 * It ticks once a minute; the full reckoning (seasons, the five
 * days upon the year, the seasonal hours) is egyptianCalendar.ts,
 * pure and tested.
 */
import { useEffect, useState } from "react";
import {
  egyptianDateLabel,
  egyptianHourLabel,
  egyptianMoment,
  type EgyptianMoment,
} from "./egyptianCalendar";

/** The live Egyptian moment, refreshed on the minute. */
export function useEgyptianMoment(): EgyptianMoment | null {
  const [moment, setMoment] = useState<EgyptianMoment | null>(() => egyptianMoment(new Date()));
  useEffect(() => {
    const tick = () => setMoment(egyptianMoment(new Date()));
    tick();
    const id = setInterval(tick, 30_000);
    return () => clearInterval(id);
  }, []);
  return moment;
}

export function EgyptianTimeReadout({ onOpen }: { onOpen?: () => void }) {
  const moment = useEgyptianMoment();
  if (!moment) return null;
  const line = `${egyptianDateLabel(moment.date)} · ${egyptianHourLabel(moment)}`;
  return (
    <div>
      EGYPTIAN:{" "}
      {onOpen ? (
        <button
          type="button"
          className="avatar-hud__value avatar-hud__egyptian-link"
          onClick={onOpen}
          title="Open the Egyptian Calendar"
        >
          {line}
        </button>
      ) : (
        <span className="avatar-hud__value">{line}</span>
      )}
    </div>
  );
}
