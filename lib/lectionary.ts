import { READINGS_YEAR_A, READINGS_YEAR_B, READINGS_YEAR_C, type DailyReading } from "@/data/lectionary-readings";

export type LiturgicalYear = "A" | "B" | "C";
export type WeekdayYear = "I" | "II";

export type LiturgicalSeason =
  | "advent"
  | "christmas"
  | "ordinary"
  | "lent"
  | "holy-week"
  | "easter"
  | "pentecost";

export interface LiturgicalDay {
  season: LiturgicalSeason;
  week: number;
  year: LiturgicalYear;
  weekdayYear: WeekdayYear;
  readingKey: string;
  seasonLabel: string;
  seasonColor: string;
  isHolyDay: boolean;
  holyDayName?: string;
}

/** Gregorian computus — returns Easter Sunday for given year */
export function computeEaster(year: number): Date {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(year, month - 1, day);
}

/** First Sunday of Advent for a given year (4th Sunday before Dec 25) */
export function firstSundayOfAdvent(year: number): Date {
  const christmas = new Date(year, 11, 25);
  const dow = christmas.getDay(); // 0=Sun
  // Days back to the Sunday 3 weeks before the Sunday on or before Dec 25
  const daysBack = dow === 0 ? 21 : dow + 21;
  const d = new Date(christmas);
  d.setDate(d.getDate() - daysBack);
  return d;
}

/** Return the liturgical year (A/B/C) given the start year of the liturgical year */
function yearCode(adventStartYear: number): LiturgicalYear {
  const r = adventStartYear % 3;
  if (r === 0) return "A";
  if (r === 1) return "B";
  return "C";
}

function addDays(d: Date, n: number): Date {
  const r = new Date(d);
  r.setDate(r.getDate() + n);
  return r;
}

function isSameDay(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate();
}

function daysBetween(a: Date, b: Date): number {
  return Math.round((b.getTime() - a.getTime()) / 86400000);
}

/** Returns the Sunday on or before the given date */
function prevOrCurrentSunday(d: Date): Date {
  const dow = d.getDay();
  return addDays(d, -dow);
}

export function getLiturgicalDay(date: Date): LiturgicalDay {
  const year = date.getFullYear();

  // Determine which liturgical year we're in
  const thisAdvent = firstSundayOfAdvent(year);
  const prevAdvent = firstSundayOfAdvent(year - 1);

  let litYear: LiturgicalYear;
  let adventStart: Date;

  if (date >= thisAdvent) {
    litYear = yearCode(year);
    adventStart = thisAdvent;
  } else {
    litYear = yearCode(year - 1);
    adventStart = prevAdvent;
  }

  const nextAdvent = firstSundayOfAdvent(adventStart.getFullYear() + 1);

  // Key liturgical anchor dates
  const easterYear = adventStart.getFullYear() + 1;
  const easter = computeEaster(easterYear);
  const ashWednesday = addDays(easter, -46);
  const palmSunday = addDays(easter, -7);
  const pentecost = addDays(easter, 49);
  const ascension = addDays(easter, 39);
  const epiphany = new Date(easterYear, 0, 6);
  const christmasDay = new Date(adventStart.getFullYear(), 11, 25);
  const holyFamily = (() => {
    // Sunday in the octave of Christmas, or Dec 30 if no Sunday
    for (let i = 26; i <= 31; i++) {
      const d = new Date(adventStart.getFullYear(), 11, i);
      if (d.getDay() === 0) return d;
    }
    return new Date(adventStart.getFullYear(), 11, 30);
  })();
  const maryMotherOfGod = new Date(easterYear, 0, 1);
  const trinityDay = addDays(pentecost, 7);
  const corpusChristi = addDays(trinityDay, 7);
  const christTheKing = addDays(nextAdvent, -7);

  // Weekday lectionary year
  const weekdayYear: WeekdayYear = easterYear % 2 === 0 ? "II" : "I";

  // Determine season + reading key
  let season: LiturgicalSeason;
  let week = 1;
  let readingKey = "";
  let seasonLabel = "";
  let seasonColor = "";
  let isHolyDay = false;
  let holyDayName: string | undefined;

  // ADVENT
  if (date >= adventStart && date < christmasDay) {
    season = "advent";
    seasonColor = "#7c3aed";
    const sunDiff = Math.floor(daysBetween(adventStart, prevOrCurrentSunday(date)) / 7);
    week = sunDiff + 1;
    readingKey = `ADVENT_${week}`;
    seasonLabel = `Advent · Week ${week}`;
  }
  // CHRISTMAS
  else if ((date >= christmasDay && date <= new Date(adventStart.getFullYear(), 11, 31)) ||
           (date >= maryMotherOfGod && date < epiphany)) {
    season = "christmas";
    seasonColor = "#b45309";
    if (isSameDay(date, christmasDay)) {
      isHolyDay = true; holyDayName = "Christmas Day";
      readingKey = "CHRISTMAS_DAY"; seasonLabel = "Christmas Day";
    } else if (isSameDay(date, holyFamily)) {
      isHolyDay = true; holyDayName = "Holy Family";
      readingKey = "HOLY_FAMILY"; seasonLabel = "The Holy Family";
    } else if (isSameDay(date, maryMotherOfGod)) {
      isHolyDay = true; holyDayName = "Mary, Mother of God";
      readingKey = "MARY_MOTHER"; seasonLabel = "Mary, Mother of God";
    } else {
      readingKey = "CHRISTMAS_DAY"; seasonLabel = "Christmas Season";
    }
  }
  // EPIPHANY & BAPTISM
  else if (date >= epiphany && date < ashWednesday && date < addDays(easter, -46)) {
    season = "ordinary";
    seasonColor = "#15803d";
    if (date >= epiphany && date < addDays(epiphany, 7)) {
      isHolyDay = true; holyDayName = "Epiphany"; readingKey = "EPIPHANY"; seasonLabel = "Epiphany";
    } else {
      // Baptism of the Lord = Sunday after Epiphany
      const baptism = (() => {
        let d = addDays(epiphany, 1);
        while (d.getDay() !== 0) d = addDays(d, 1);
        return d;
      })();
      if (date >= baptism && date < addDays(baptism, 7)) {
        readingKey = "BAPTISM"; seasonLabel = "Baptism of the Lord";
      } else {
        // Ordinary Time weeks 2-8
        const otStart = addDays(baptism, 7);
        const sunDiff = Math.floor(daysBetween(otStart, prevOrCurrentSunday(date)) / 7);
        week = sunDiff + 2;
        readingKey = `OT_${week}`;
        seasonLabel = `Ordinary Time · Week ${week}`;
      }
    }
  }
  // ASH WEDNESDAY
  else if (isSameDay(date, ashWednesday)) {
    season = "lent";
    seasonColor = "#7c3aed";
    isHolyDay = true; holyDayName = "Ash Wednesday";
    readingKey = "ASH_WEDNESDAY"; seasonLabel = "Ash Wednesday";
  }
  // LENT
  else if (date > ashWednesday && date < palmSunday) {
    season = "lent";
    seasonColor = "#7c3aed";
    const firstSundayOfLent = (() => {
      let d = addDays(ashWednesday, 1);
      while (d.getDay() !== 0) d = addDays(d, 1);
      return d;
    })();
    const sunDiff = Math.floor(daysBetween(firstSundayOfLent, prevOrCurrentSunday(date)) / 7);
    week = sunDiff + 1;
    readingKey = `LENT_${week}`;
    seasonLabel = `Lent · Week ${week}`;
  }
  // PALM SUNDAY / HOLY WEEK
  else if (date >= palmSunday && date < easter) {
    season = "holy-week";
    seasonColor = "#7c3aed";
    if (isSameDay(date, palmSunday)) {
      isHolyDay = true; holyDayName = "Palm Sunday";
      readingKey = "PALM_SUNDAY"; seasonLabel = "Palm Sunday";
    } else {
      readingKey = "PALM_SUNDAY"; seasonLabel = "Holy Week";
    }
  }
  // EASTER SUNDAY
  else if (isSameDay(date, easter)) {
    season = "easter";
    seasonColor = "#ca8a04";
    isHolyDay = true; holyDayName = "Easter Sunday";
    readingKey = "EASTER_SUNDAY"; seasonLabel = "Easter Sunday";
  }
  // EASTER SEASON
  else if (date > easter && date <= pentecost) {
    season = "easter";
    seasonColor = "#ca8a04";
    if (isSameDay(date, pentecost)) {
      isHolyDay = true; holyDayName = "Pentecost Sunday";
      readingKey = "PENTECOST"; seasonLabel = "Pentecost Sunday";
    } else if (date >= ascension && date < addDays(ascension, 7)) {
      readingKey = "ASCENSION"; seasonLabel = "The Ascension of the Lord";
    } else {
      const sunDiff = Math.floor(daysBetween(easter, prevOrCurrentSunday(date)) / 7);
      week = sunDiff;
      readingKey = `EASTER_${week}`;
      seasonLabel = `Easter · Week ${week}`;
    }
  }
  // TRINITY, CORPUS CHRISTI
  else if (isSameDay(date, trinityDay) || (date >= trinityDay && date < addDays(trinityDay, 7))) {
    season = "ordinary";
    seasonColor = "#15803d";
    readingKey = "TRINITY"; seasonLabel = "Trinity Sunday";
  } else if (isSameDay(date, corpusChristi) || (date >= corpusChristi && date < addDays(corpusChristi, 7))) {
    season = "ordinary";
    seasonColor = "#15803d";
    readingKey = "CORPUS_CHRISTI"; seasonLabel = "Corpus Christi";
  }
  // CHRIST THE KING
  else if (date >= christTheKing && date < nextAdvent) {
    season = "ordinary";
    seasonColor = "#15803d";
    readingKey = "CHRIST_THE_KING"; seasonLabel = "Christ the King";
  }
  // ORDINARY TIME (after Pentecost)
  else {
    season = "ordinary";
    seasonColor = "#15803d";
    // Week numbering: count Sundays from the first Sunday after Baptism of the Lord
    // to Advent, skipping Lent/Easter. We use a simple approach:
    // find what OT week number it is by counting from a reference.
    const otRefDate = new Date(easterYear, 0, 12); // approx start of OT
    const sunOfDate = prevOrCurrentSunday(date);
    const sunDiff = Math.floor(daysBetween(otRefDate, sunOfDate) / 7);
    // Rough OT week: subtract Lent/Easter weeks (~14 weeks)
    week = Math.max(9, Math.min(34, sunDiff - 5));
    readingKey = `OT_${week}`;
    seasonLabel = `Ordinary Time · Week ${week}`;
  }

  return {
    season,
    week,
    year: litYear,
    weekdayYear,
    readingKey,
    seasonLabel,
    seasonColor,
    isHolyDay,
    holyDayName,
  };
}

export function getReading(day: LiturgicalDay): DailyReading | null {
  const map =
    day.year === "A" ? READINGS_YEAR_A :
    day.year === "B" ? READINGS_YEAR_B :
    READINGS_YEAR_C;

  return map[day.readingKey] ?? null;
}

export const SEASON_EMOJI: Record<LiturgicalSeason, string> = {
  advent: "✦",
  christmas: "✦",
  ordinary: "✦",
  lent: "✦",
  "holy-week": "✦",
  easter: "✦",
  pentecost: "✦",
};

export const SEASON_COLORS: Record<LiturgicalSeason, { bg: string; text: string; badge: string }> = {
  advent:     { bg: "#f5f0ff", text: "#4c1d95", badge: "#7c3aed" },
  christmas:  { bg: "#fffbeb", text: "#78350f", badge: "#d97706" },
  ordinary:   { bg: "#f0fdf4", text: "#14532d", badge: "#16a34a" },
  lent:       { bg: "#f5f0ff", text: "#4c1d95", badge: "#7c3aed" },
  "holy-week":{ bg: "#fdf4ff", text: "#581c87", badge: "#9333ea" },
  easter:     { bg: "#fffbeb", text: "#78350f", badge: "#d97706" },
  pentecost:  { bg: "#fff1f2", text: "#881337", badge: "#e11d48" },
};
