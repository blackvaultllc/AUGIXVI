/**
 * THE EGYPTIAN CALENDAR AND THE EGYPTIAN HOURS (owner order
 * 2026-12-08: "add the Egyptian time and the Egyptian calendar so
 * I can follow that too").
 *
 * THE CIVIL CALENDAR, computed honestly from a stated epoch. The
 * ancient Egyptian civil year: 12 months of 30 days in 3 seasons
 * of 4 months — Akhet (the Inundation), Peret (the Growing),
 * Shemu (the Harvest) — plus the 5 epagomenal days, "the days
 * upon the year", kept as the birthdays of Osiris, Horus, Set,
 * Isis and Nephthys. 365 days, no leap day: the New Year wanders
 * backward through the solar year by one day every four years,
 * by design — the Egyptians knew, and kept it anyway.
 *
 * THE CORRELATION (the count this module keeps): 1 Thoth of
 * Year 1 is Julian Day Number 1448638 — 26 February 747 BCE in
 * the Julian calendar, the era of Nabonassar, the epoch Ptolemy's
 * Canon counts from and the one published Egyptian-date
 * converters (e.g. Fourmilab's Calendar Converter) use. Two
 * published anchors pin it, and the tests hold them:
 *   - The Rosetta Stone decree is dated 18 Mechir of Year 9 of
 *     Ptolemy V; 27 March 196 BCE (Julian) converts here to
 *     18 Mechir, Year 552 of the era — the same day.
 *   - Censorinus records the heliacal rising of Sirius falling
 *     on 1 Thoth in 139 CE; 20 July 139 CE (Julian) converts
 *     here to 1 Thoth, Year 887 — the same day.
 * Years are stated as years of this era ("Year 2775"), the count
 * the astronomers kept; no regnal year is invented.
 *
 * THE DAY begins at sunrise, as it did on the Nile: before
 * sunrise the Egyptian date still stands on yesterday.
 *
 * THE HOURS are the seasonal hours the Egyptians kept: 12 hours
 * of daylight from sunrise to sunset, 12 hours of night from
 * sunset to sunrise — equal within each half, unequal across
 * the year, so a day hour in summer is longer than a night hour.
 * Sunrise and sunset are computed astronomically in this file
 * (the standard Almanac-for-Computers solar algorithm) for his
 * home ground — Mobile, Alabama — with no external service.
 */

export interface EgyptianDate {
  /** Years of the Nabonassar era, counted from 1 Thoth of Year 1. */
  year: number;
  /** 0–2: Akhet, Peret, Shemu. Null on the epagomenal days. */
  seasonIndex: number | null;
  seasonName: string | null;
  /** The season's meaning, e.g. "the Inundation". */
  seasonMeaning: string | null;
  /** 0–11 across the year. Null on the epagomenal days. */
  monthIndex: number | null;
  monthName: string | null;
  /** 1–30 inside a month. Null on the epagomenal days. */
  day: number | null;
  /** 1–5 on the days upon the year, else null. */
  epagomenalDay: number | null;
  /** The god whose birthday the epagomenal day keeps, else null. */
  epagomenalGod: string | null;
  /** 1–365, the day's place in the Egyptian year. */
  dayOfYear: number;
}

export interface SunTimes {
  sunrise: Date;
  sunset: Date;
}

export interface EgyptianMoment {
  /** The Egyptian date, reckoned from sunrise (see the header). */
  date: EgyptianDate;
  /** The Gregorian civil date on the clock (for reference). */
  gregorian: Date;
  /** "day" between sunrise and sunset, "night" otherwise. */
  period: "day" | "night";
  /** 1–12, the seasonal hour of the current half of the day. */
  hour: number;
  /** The length of one seasonal hour right now, in minutes. */
  hourLengthMinutes: number;
  sunrise: Date;
  sunset: Date;
  /** The sunset that ends the current period (tonight's, or last night's while the day stands). */
  periodEnd: Date;
}

/** His home ground — Mobile, Alabama. */
export const HOME_LATITUDE = 30.6581;
export const HOME_LONGITUDE = -88.1434;

export const EGYPTIAN_SEASONS: readonly { name: string; meaning: string }[] = [
  { name: "Akhet", meaning: "the Inundation" },
  { name: "Peret", meaning: "the Growing" },
  { name: "Shemu", meaning: "the Harvest" },
];

export const EGYPTIAN_MONTHS: readonly string[] = [
  "Thoth",
  "Phaophi",
  "Hathyr",
  "Choiak",
  "Tybi",
  "Mechir",
  "Phamenoth",
  "Pharmuthi",
  "Pachon",
  "Payni",
  "Epiphi",
  "Mesore",
];

/** The five days upon the year, in their order. */
export const EPAGOMENAL_GODS: readonly string[] = [
  "Osiris",
  "Horus",
  "Set",
  "Isis",
  "Nephthys",
];

/** Julian Day Number of 1 Thoth, Year 1 of the Nabonassar era. */
export const EGYPTIAN_EPOCH_JDN = 1448638;

/** Julian Day Number for a Gregorian calendar date (whole days). */
export function gregorianToJdn(year: number, month: number, day: number): number {
  const a = Math.floor((14 - month) / 12);
  const y = year + 4800 - a;
  const m = month + 12 * a - 3;
  return (
    day +
    Math.floor((153 * m + 2) / 5) +
    365 * y +
    Math.floor(y / 4) -
    Math.floor(y / 100) +
    Math.floor(y / 400) -
    32045
  );
}

/** Julian Day Number for a Julian-calendar date (whole days). */
export function julianToJdn(year: number, month: number, day: number): number {
  const a = Math.floor((14 - month) / 12);
  const y = year + 4800 - a;
  const m = month + 12 * a - 3;
  return day + Math.floor((153 * m + 2) / 5) + 365 * y + Math.floor(y / 4) - 32083;
}

/** The Egyptian civil date for a Julian Day Number. */
export function egyptianFromJdn(jdn: number): EgyptianDate {
  const elapsed = jdn - EGYPTIAN_EPOCH_JDN;
  const year = Math.floor(elapsed / 365) + 1;
  const dayOfYear = (elapsed % 365) + 1;
  if (dayOfYear > 360) {
    const epagomenalDay = dayOfYear - 360;
    return {
      year,
      seasonIndex: null,
      seasonName: null,
      seasonMeaning: null,
      monthIndex: null,
      monthName: null,
      day: null,
      epagomenalDay,
      epagomenalGod: EPAGOMENAL_GODS[epagomenalDay - 1] ?? null,
      dayOfYear,
    };
  }
  const monthIndex = Math.floor((dayOfYear - 1) / 30);
  const seasonIndex = Math.floor(monthIndex / 4);
  const season = EGYPTIAN_SEASONS[seasonIndex];
  return {
    year,
    seasonIndex,
    seasonName: season?.name ?? null,
    seasonMeaning: season?.meaning ?? null,
    monthIndex,
    monthName: EGYPTIAN_MONTHS[monthIndex] ?? null,
    day: ((dayOfYear - 1) % 30) + 1,
    epagomenalDay: null,
    epagomenalGod: null,
    dayOfYear,
  };
}

/** The Egyptian civil date for a Gregorian calendar date (no sunrise reckoning). */
export function egyptianFromGregorian(year: number, month: number, day: number): EgyptianDate {
  return egyptianFromJdn(gregorianToJdn(year, month, day));
}

const DEG = Math.PI / 180;

function dayOfYearLocal(date: Date): number {
  const start = new Date(date.getFullYear(), 0, 0);
  return Math.floor((date.getTime() - start.getTime()) / 86_400_000);
}

/**
 * One sun event (sunrise or sunset) for a local calendar date,
 * by the standard Almanac-for-Computers algorithm (zenith
 * 90.833°, the official sunrise/sunset). Returns minutes from
 * local midnight, or null where the sun does not cross the
 * horizon that day (polar day/night — never on his ground).
 */
function sunEventMinutes(
  date: Date,
  latitude: number,
  longitude: number,
  isSunrise: boolean,
): number | null {
  const n = dayOfYearLocal(date);
  const lngHour = longitude / 15;
  const t = n + ((isSunrise ? 6 : 18) - lngHour) / 24;
  const meanAnomaly = 0.9856 * t - 3.289;
  let trueLongitude =
    meanAnomaly +
    1.916 * Math.sin(meanAnomaly * DEG) +
    0.020 * Math.sin(2 * meanAnomaly * DEG) +
    282.634;
  trueLongitude = ((trueLongitude % 360) + 360) % 360;
  let rightAscension = Math.atan(0.91764 * Math.tan(trueLongitude * DEG)) / DEG;
  rightAscension = ((rightAscension % 360) + 360) % 360;
  rightAscension +=
    Math.floor(trueLongitude / 90) * 90 - Math.floor(rightAscension / 90) * 90;
  rightAscension /= 15;
  const sinDec = 0.39782 * Math.sin(trueLongitude * DEG);
  const cosDec = Math.cos(Math.asin(sinDec));
  const cosH =
    (Math.cos(90.833 * DEG) - sinDec * Math.sin(latitude * DEG)) /
    (cosDec * Math.cos(latitude * DEG));
  if (cosH > 1 || cosH < -1) return null;
  let hourAngle = Math.acos(cosH) / DEG;
  if (isSunrise) hourAngle = 360 - hourAngle;
  hourAngle /= 15;
  const localMeanTime = hourAngle + rightAscension - 0.06571 * t - 6.622;
  let universalTime = localMeanTime - lngHour;
  universalTime = ((universalTime % 24) + 24) % 24;
  const tzOffsetHours = -date.getTimezoneOffset() / 60;
  let localMinutes = (universalTime + tzOffsetHours) * 60;
  localMinutes = ((localMinutes % 1440) + 1440) % 1440;
  return localMinutes;
}

function atMinutes(date: Date, minutes: number): Date {
  const result = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  result.setMinutes(Math.round(minutes));
  return result;
}

/** Sunrise and sunset for the local calendar date of `date`. */
export function sunTimes(
  date: Date,
  latitude: number = HOME_LATITUDE,
  longitude: number = HOME_LONGITUDE,
): SunTimes | null {
  const sunriseMin = sunEventMinutes(date, latitude, longitude, true);
  const sunsetMin = sunEventMinutes(date, latitude, longitude, false);
  if (sunriseMin === null || sunsetMin === null) return null;
  return { sunrise: atMinutes(date, sunriseMin), sunset: atMinutes(date, sunsetMin) };
}

function shifted(date: Date, days: number): Date {
  const result = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  result.setDate(result.getDate() + days);
  return result;
}

/**
 * The full Egyptian moment for an instant: the civil date
 * reckoned from sunrise, and the seasonal hour he stands in.
 * Sun times are computed for his home ground by default.
 */
export function egyptianMoment(
  now: Date,
  latitude: number = HOME_LATITUDE,
  longitude: number = HOME_LONGITUDE,
): EgyptianMoment | null {
  const today = sunTimes(now, latitude, longitude);
  if (!today) return null;

  // Before sunrise the Egyptian day still stands on yesterday,
  // and the night that began at yesterday's sunset still runs.
  if (now < today.sunrise) {
    const yesterday = sunTimes(shifted(now, -1), latitude, longitude);
    if (!yesterday) return null;
    const nightMs = today.sunrise.getTime() - yesterday.sunset.getTime();
    const hourLengthMinutes = nightMs / 12 / 60_000;
    const hour = Math.min(
      12,
      Math.floor((now.getTime() - yesterday.sunset.getTime()) / (nightMs / 12)) + 1,
    );
    const y = shifted(now, -1);
    return {
      date: egyptianFromGregorian(y.getFullYear(), y.getMonth() + 1, y.getDate()),
      gregorian: now,
      period: "night",
      hour,
      hourLengthMinutes,
      sunrise: today.sunrise,
      sunset: yesterday.sunset,
      periodEnd: today.sunrise,
    };
  }

  const date = egyptianFromGregorian(now.getFullYear(), now.getMonth() + 1, now.getDate());

  if (now < today.sunset) {
    const dayMs = today.sunset.getTime() - today.sunrise.getTime();
    const hour = Math.min(
      12,
      Math.floor((now.getTime() - today.sunrise.getTime()) / (dayMs / 12)) + 1,
    );
    return {
      date,
      gregorian: now,
      period: "day",
      hour,
      hourLengthMinutes: dayMs / 12 / 60_000,
      sunrise: today.sunrise,
      sunset: today.sunset,
      periodEnd: today.sunset,
    };
  }

  const tomorrow = sunTimes(shifted(now, 1), latitude, longitude);
  if (!tomorrow) return null;
  const nightMs = tomorrow.sunrise.getTime() - today.sunset.getTime();
  const hour = Math.min(
    12,
    Math.floor((now.getTime() - today.sunset.getTime()) / (nightMs / 12)) + 1,
  );
  return {
    date,
    gregorian: now,
    period: "night",
    hour,
    hourLengthMinutes: nightMs / 12 / 60_000,
    sunrise: today.sunrise,
    sunset: today.sunset,
    periodEnd: tomorrow.sunrise,
  };
}

const ORDINALS: readonly string[] = [
  "first",
  "second",
  "third",
  "fourth",
  "fifth",
  "sixth",
  "seventh",
  "eighth",
  "ninth",
  "tenth",
  "eleventh",
  "twelfth",
];

/** "the fourth hour of the day" / "the ninth hour of the night". */
export function egyptianHourLabel(moment: EgyptianMoment): string {
  const ordinal = ORDINALS[moment.hour - 1] ?? String(moment.hour);
  return `the ${ordinal} hour of the ${moment.period === "day" ? "day" : "night"}`;
}

/** "26 Pharmuthi, Year 2775" — or the epagomenal form. */
export function egyptianDateLabel(date: EgyptianDate): string {
  if (date.epagomenalDay !== null) {
    return `Day ${date.epagomenalDay} upon the Year — the birthday of ${date.epagomenalGod}, Year ${date.year}`;
  }
  return `${date.day} ${date.monthName}, Year ${date.year}`;
}

/** The plain correlation line the detail view carries. */
export const EGYPTIAN_CORRELATION_LINE =
  "Counted from 1 Thoth of Year 1 — 26 February 747 BCE by the Julian calendar, the era of Nabonassar the astronomers count from, the same correlation published converters keep.";

/** The wandering-year line the detail view carries. */
export const EGYPTIAN_WANDERING_LINE =
  "This calendar keeps no leap day, so its New Year wanders through the seasons — one day every four years — as it was kept on the Nile.";
