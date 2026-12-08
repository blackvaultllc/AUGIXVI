import { beforeAll, describe, expect, it } from "vitest";
import {
  EGYPTIAN_EPOCH_JDN,
  egyptianDateLabel,
  egyptianFromGregorian,
  egyptianFromJdn,
  egyptianHourLabel,
  egyptianMoment,
  gregorianToJdn,
  julianToJdn,
  sunTimes,
} from "@/avatar/egyptianCalendar";
import { parseRoomCommand } from "@/avatar/command/roomCommands";

/**
 * THE EGYPTIAN CALENDAR AND HOURS (owner order 2026-12-08).
 * The correlation is pinned by two published anchors, not by
 * assertion: the Rosetta Stone's own date and Censorinus's
 * Sothic record. The sun reckoning is pinned against published
 * Mobile, Alabama sun times (weather.com for 8 Dec 2026;
 * timeanddate for 21 Jun 2026), within the standard algorithm's
 * few-minutes tolerance.
 */
beforeAll(() => {
  // The sun reckoning is kept in his home time zone.
  process.env["TZ"] = "America/Chicago";
});

function minutesOfDay(date: Date): number {
  return date.getHours() * 60 + date.getMinutes();
}

describe("the correlation — Nabonassar epoch, published anchors", () => {
  it("starts at 1 Thoth of Year 1 on the epoch day itself", () => {
    const date = egyptianFromJdn(EGYPTIAN_EPOCH_JDN);
    expect(date.year).toBe(1);
    expect(date.monthName).toBe("Thoth");
    expect(date.day).toBe(1);
    expect(date.seasonName).toBe("Akhet");
    expect(date.dayOfYear).toBe(1);
  });

  it("puts the epoch on 26 February 747 BCE (Julian)", () => {
    expect(julianToJdn(-746, 2, 26)).toBe(EGYPTIAN_EPOCH_JDN);
  });

  it("lands the Rosetta Stone's date: 27 March 196 BCE (Julian) is 18 Mechir, Year 552", () => {
    // The decree of Memphis is dated 18 Mechir of Year 9 of
    // Ptolemy V; in the era count that is Year 552.
    const date = egyptianFromJdn(julianToJdn(-195, 3, 27));
    expect(date.day).toBe(18);
    expect(date.monthName).toBe("Mechir");
    expect(date.year).toBe(552);
  });

  it("lands Censorinus's Sothic anchor: 20 July 139 CE (Julian) is 1 Thoth, Year 887", () => {
    const date = egyptianFromJdn(julianToJdn(139, 7, 20));
    expect(date.day).toBe(1);
    expect(date.monthName).toBe("Thoth");
    expect(date.year).toBe(887);
  });

  it("converts a modern date: 8 December 2026 is 26 Pharmuthi, Year 2775, in Peret", () => {
    const date = egyptianFromGregorian(2026, 12, 8);
    expect(date.day).toBe(26);
    expect(date.monthName).toBe("Pharmuthi");
    expect(date.seasonName).toBe("Peret");
    expect(date.year).toBe(2775);
    expect(egyptianDateLabel(date)).toBe("26 Pharmuthi, Year 2775");
  });

  it("round-trips the Gregorian JDN at the modern anchor", () => {
    expect(gregorianToJdn(2026, 12, 8)).toBe(2461383);
  });
});

describe("the shape of the year — seasons, months, the five days", () => {
  const at = (dayOfYear: number) => egyptianFromJdn(EGYPTIAN_EPOCH_JDN + dayOfYear - 1);

  it("walks the season boundaries", () => {
    expect(at(1).seasonName).toBe("Akhet");
    expect(at(120).monthName).toBe("Choiak");
    expect(at(120).day).toBe(30);
    expect(at(121).seasonName).toBe("Peret");
    expect(at(121).monthName).toBe("Tybi");
    expect(at(121).day).toBe(1);
    expect(at(240).monthName).toBe("Pharmuthi");
    expect(at(241).seasonName).toBe("Shemu");
    expect(at(241).monthName).toBe("Pachon");
    expect(at(360).monthName).toBe("Mesore");
    expect(at(360).day).toBe(30);
  });

  it("keeps the five days upon the year as the gods' birthdays, in order", () => {
    const gods = ["Osiris", "Horus", "Set", "Isis", "Nephthys"];
    for (let i = 0; i < 5; i++) {
      const date = at(361 + i);
      expect(date.epagomenalDay).toBe(i + 1);
      expect(date.epagomenalGod).toBe(gods[i]);
      expect(date.monthName).toBeNull();
      expect(date.seasonName).toBeNull();
    }
    expect(egyptianDateLabel(at(364))).toContain("birthday of Isis");
  });

  it("rolls from the fifth day upon the year into 1 Thoth of the next year", () => {
    const next = egyptianFromJdn(EGYPTIAN_EPOCH_JDN + 365);
    expect(next.year).toBe(2);
    expect(next.monthName).toBe("Thoth");
    expect(next.day).toBe(1);
  });
});

describe("the sun over Mobile — published times", () => {
  it("matches weather.com for 8 December 2026 within three minutes", () => {
    // Published: sunrise 6:37 AM CST, sunset 4:51 PM CST.
    const times = sunTimes(new Date(2026, 11, 8, 12, 0));
    expect(times).not.toBeNull();
    expect(Math.abs(minutesOfDay(times!.sunrise) - (6 * 60 + 37))).toBeLessThanOrEqual(3);
    expect(Math.abs(minutesOfDay(times!.sunset) - (16 * 60 + 51))).toBeLessThanOrEqual(3);
  });

  it("matches timeanddate for 21 June 2026 within three minutes", () => {
    // Published: sunrise 5:50 AM CDT, sunset 7:58 PM CDT.
    const times = sunTimes(new Date(2026, 5, 21, 12, 0));
    expect(times).not.toBeNull();
    expect(Math.abs(minutesOfDay(times!.sunrise) - (5 * 60 + 50))).toBeLessThanOrEqual(3);
    expect(Math.abs(minutesOfDay(times!.sunset) - (19 * 60 + 58))).toBeLessThanOrEqual(3);
  });
});

describe("the seasonal hours at a known time", () => {
  it("puts noon on 8 December 2026 in the seventh hour of the day", () => {
    const moment = egyptianMoment(new Date(2026, 11, 8, 12, 0));
    expect(moment).not.toBeNull();
    expect(moment!.period).toBe("day");
    expect(moment!.hour).toBe(7);
    expect(egyptianHourLabel(moment!)).toBe("the seventh hour of the day");
    // A winter day hour in Mobile runs near 51 minutes.
    expect(moment!.hourLengthMinutes).toBeGreaterThan(48);
    expect(moment!.hourLengthMinutes).toBeLessThan(54);
    expect(moment!.date.day).toBe(26);
    expect(moment!.date.monthName).toBe("Pharmuthi");
  });

  it("puts 11 PM on 8 December 2026 in the night, with longer night hours", () => {
    const moment = egyptianMoment(new Date(2026, 11, 8, 23, 0));
    expect(moment).not.toBeNull();
    expect(moment!.period).toBe("night");
    expect(moment!.hour).toBeGreaterThanOrEqual(5);
    expect(moment!.hour).toBeLessThanOrEqual(6);
    // December: the night is the long half, so its hours run longer.
    expect(moment!.hourLengthMinutes).toBeGreaterThan(60);
  });

  it("reverses the hours' lengths in summer", () => {
    const moment = egyptianMoment(new Date(2026, 5, 21, 12, 0));
    expect(moment).not.toBeNull();
    expect(moment!.period).toBe("day");
    // A summer day hour in Mobile runs near 70 minutes.
    expect(moment!.hourLengthMinutes).toBeGreaterThan(66);
    expect(moment!.hourLengthMinutes).toBeLessThan(74);
  });

  it("stands the date on yesterday before sunrise, as the day was reckoned", () => {
    // 3 AM on 9 December: the sun has not risen, so the Egyptian
    // date is still 8 December's — 26 Pharmuthi — in the night.
    const moment = egyptianMoment(new Date(2026, 11, 9, 3, 0));
    expect(moment).not.toBeNull();
    expect(moment!.period).toBe("night");
    expect(moment!.date.day).toBe(26);
    expect(moment!.date.monthName).toBe("Pharmuthi");
    expect(moment!.sunset.getDate()).toBe(8);
  });
});

describe("the room opens by his word", () => {
  it.each([
    "egyptian calendar",
    "egyptian time",
    "open the egyptian calendar",
    "show me the egyptian time",
    "open egyptian calendar",
  ])("routes %j to the Egyptian Calendar", (phrase) => {
    expect(parseRoomCommand(phrase)).toBe("egyptian-calendar");
  });

  it("does not swallow a sentence about the calendar", () => {
    expect(parseRoomCommand("what does the egyptian calendar say about today")).toBeNull();
  });
});
