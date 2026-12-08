/**
 * THE EGYPTIAN CALENDAR WINDOW (owner order 2026-12-08: "add
 * the Egyptian time and the Egyptian calendar so I can follow
 * that too"). His office panel for the old reckoning: the full
 * Egyptian date — season, month, day, year of the era — the five
 * days upon the year when they fall, the seasonal hour he stands
 * in, and the Gregorian date beside it for reference. The math
 * is egyptianCalendar.ts (the Nabonassar correlation, pinned by
 * the Rosetta and Censorinus anchors); this window only shows
 * it, in the construct's black, gold and red measure. It opens
 * from Records & safety, from the Status panel's Egyptian line,
 * and by his word: "egyptian calendar" / "egyptian time".
 */
import { FloatingWindow } from "./windows/FloatingWindow";
import { useEgyptianMoment } from "./EgyptianTimeReadout";
import {
  EGYPTIAN_CORRELATION_LINE,
  EGYPTIAN_MONTHS,
  EGYPTIAN_SEASONS,
  EGYPTIAN_WANDERING_LINE,
  EPAGOMENAL_GODS,
  egyptianDateLabel,
  egyptianHourLabel,
} from "./egyptianCalendar";

function clockTime(date: Date): string {
  return date.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
}

export function EgyptianCalendarPanel() {
  const moment = useEgyptianMoment();
  if (!moment) {
    return (
      <div className="window-egyptian">
        <p>The sun reckoning is not available on this ground.</p>
      </div>
    );
  }
  const { date } = moment;
  const gregorianLabel = moment.gregorian.toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
  return (
    <div className="window-egyptian">
      <p className="window-egyptian__date">{egyptianDateLabel(date)}</p>
      {date.epagomenalDay === null && (
        <p className="window-egyptian__season">
          {date.seasonName} — {date.seasonMeaning}, month {((date.monthIndex ?? 0) % 4) + 1} of the
          season · day {date.dayOfYear} of 365
        </p>
      )}
      {date.epagomenalDay !== null && (
        <p className="window-egyptian__season">
          The five days upon the year stand outside the seasons · day {date.dayOfYear} of 365
        </p>
      )}

      <section className="window-egyptian__block">
        <h4>The hour</h4>
        <p>
          It is {egyptianHourLabel(moment)} — hour {moment.hour} of 12. One{" "}
          {moment.period === "day" ? "day" : "night"} hour here runs{" "}
          {Math.round(moment.hourLengthMinutes)} minutes: the Egyptians divided the light and the
          dark into twelve each, so the hours stretch and shrink with the year.
        </p>
        <p>
          Sunrise {clockTime(moment.sunrise)} · sunset {clockTime(moment.sunset)} — this{" "}
          {moment.period === "day" ? "day ends" : "night ends"} at {clockTime(moment.periodEnd)}.
          The Egyptian day begins at sunrise; before it, the count still stands on yesterday.
        </p>
      </section>

      <section className="window-egyptian__block">
        <h4>Beside it, the common calendar</h4>
        <p>{gregorianLabel}.</p>
      </section>

      <section className="window-egyptian__block">
        <h4>The year, whole</h4>
        <div className="window-egyptian__seasons">
          {EGYPTIAN_SEASONS.map((season, seasonIndex) => (
            <div key={season.name} className="window-egyptian__season-col">
              <p className="window-egyptian__season-name">
                {season.name} <span>— {season.meaning}</span>
              </p>
              <ul>
                {EGYPTIAN_MONTHS.slice(seasonIndex * 4, seasonIndex * 4 + 4).map(
                  (month, offset) => {
                    const monthIndex = seasonIndex * 4 + offset;
                    const isCurrent = date.monthIndex === monthIndex;
                    return (
                      <li
                        key={month}
                        className={isCurrent ? "window-egyptian__month--current" : undefined}
                      >
                        {month}
                        {isCurrent ? ` — day ${date.day}` : ""}
                      </li>
                    );
                  },
                )}
              </ul>
            </div>
          ))}
        </div>
        <p className={date.epagomenalDay !== null ? "window-egyptian__month--current" : undefined}>
          The five days upon the year: the birthdays of {EPAGOMENAL_GODS.join(", ")}.
          {date.epagomenalDay !== null
            ? ` Today is the ${date.epagomenalDay === 1 ? "first" : date.epagomenalDay === 2 ? "second" : date.epagomenalDay === 3 ? "third" : date.epagomenalDay === 4 ? "fourth" : "fifth"} — ${date.epagomenalGod}.`
            : ""}
        </p>
      </section>

      <section className="window-egyptian__block window-egyptian__fine">
        <p>{EGYPTIAN_CORRELATION_LINE}</p>
        <p>{EGYPTIAN_WANDERING_LINE}</p>
      </section>
    </div>
  );
}

export function EgyptianCalendarWindow({ onClose }: { onClose: () => void }) {
  return (
    <FloatingWindow
      id="egyptian-calendar"
      title="Egyptian Calendar & Time"
      onClose={onClose}
      initialWidth={620}
      initialHeight={560}
    >
      <EgyptianCalendarPanel />
    </FloatingWindow>
  );
}
