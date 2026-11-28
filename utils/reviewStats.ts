import { LocalWeatherEntry } from "../constants/ObjectTypes";

/** Daily max at or above this counts as a hot day (helle). */
export const HOT_DAY_MIN_C = 25;
/** Daily min at or below this counts as a frost day. */
export const FROST_DAY_MAX_C = 0;

export const FINNISH_MONTHS = [
  "Tammikuu",
  "Helmikuu",
  "Maaliskuu",
  "Huhtikuu",
  "Toukokuu",
  "Kesäkuu",
  "Heinäkuu",
  "Elokuu",
  "Syyskuu",
  "Lokakuu",
  "Marraskuu",
  "Joulukuu",
] as const;

export const SEASONS = {
  talvi: { id: "talvi", label: "Talvi", months: [12, 1, 2] },
  kevat: { id: "kevat", label: "Kevät", months: [3, 4, 5] },
  kesa: { id: "kesa", label: "Kesä", months: [6, 7, 8] },
  syksy: { id: "syksy", label: "Syksy", months: [9, 10, 11] },
} as const;

export const SEASON_ORDER = ["talvi", "kevat", "kesa", "syksy"] as const;

export type SeasonId = (typeof SEASON_ORDER)[number];

export type ReviewPeriod =
  | { kind: "year" }
  | { kind: "month"; month: number }
  | { kind: "season"; season: SeasonId };

export const CONDITION_KEYS = [
  "sunny",
  "overcast",
  "cloudy",
  "rainy",
  "snowy",
  "windy",
  "foggy",
  "thunderstorm",
] as const;

export type ConditionKey = (typeof CONDITION_KEYS)[number];

export interface ReadingHighlight {
  temperature: number;
  dateISO: string;
  createdAt: number;
  location: string;
}

export interface Streak {
  length: number;
  startISO: string;
  endISO: string;
}

export interface ReviewStats {
  loggedDays: number;
  entryCount: number;
  meanTemperature: number | null;
  coldest: ReadingHighlight | null;
  hottest: ReadingHighlight | null;
  hotStreak: Streak | null;
  frostStreak: Streak | null;
  rainyDays: number;
  rainyStreak: Streak | null;
  rainiestMonth: { month: number; days: number } | null;
  snowDays: number;
  firstSnowISO: string | null;
  lastSnowISO: string | null;
  thunderDays: number;
  biggestSwing: { dateISO: string; swing: number } | null;
  topLocation: { name: string; count: number } | null;
  conditionDays: { key: ConditionKey; days: number }[];
}

export interface YearRange {
  earliest: number;
  latest: number;
  years: number[];
}

const ISO_RE = /^(\d{4})-(\d{2})-(\d{2})$/;

export function parseDateISO(
  iso: string
): { year: number; month: number; day: number } | null {
  const match = ISO_RE.exec(iso);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12) return null;
  if (day < 1 || day > daysInMonth(year, month)) return null;
  return { year, month, day };
}

function daysInMonth(year: number, month: number): number {
  return new Date(year, month, 0).getDate();
}

function monthsForPeriod(period: ReviewPeriod): number[] {
  if (period.kind === "year") {
    return [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
  }
  if (period.kind === "month") return [period.month];
  return [...SEASONS[period.season].months];
}

export function reviewYearRange(
  entries: LocalWeatherEntry[],
  today: Date = new Date()
): YearRange {
  const current = today.getFullYear();
  const dataYears: number[] = [];
  for (const entry of entries) {
    const parsed = parseDateISO(entry.dateISO);
    if (parsed) dataYears.push(parsed.year);
  }
  const earliest =
    dataYears.length > 0 ? Math.min(current, ...dataYears) : current;
  const latest =
    dataYears.length > 0 ? Math.max(current, ...dataYears) : current;
  const years: number[] = [];
  for (let year = earliest; year <= latest; year++) years.push(year);
  return { earliest, latest, years };
}

export function filterEntriesForPeriod(
  entries: LocalWeatherEntry[],
  year: number,
  period: ReviewPeriod
): LocalWeatherEntry[] {
  const months = new Set(monthsForPeriod(period));
  return entries.filter((entry) => {
    const parsed = parseDateISO(entry.dateISO);
    if (!parsed) return false;
    return parsed.year === year && months.has(parsed.month);
  });
}

/** Unique non-empty locations, trimmed and sorted in Finnish. */
export function listLocations(entries: LocalWeatherEntry[]): string[] {
  const names = new Set<string>();
  for (const entry of entries) {
    const name = entry.location.trim();
    if (name) names.add(name);
  }
  return [...names].sort((a, b) => a.localeCompare(b, "fi"));
}

export function filterEntriesByLocation(
  entries: LocalWeatherEntry[],
  location: string | null
): LocalWeatherEntry[] {
  if (!location) return entries;
  return entries.filter((entry) => entry.location.trim() === location);
}

type DayBucket = {
  dateISO: string;
  temps: number[];
  flags: Record<ConditionKey, boolean>;
  entries: LocalWeatherEntry[];
};

function emptyFlags(): Record<ConditionKey, boolean> {
  return {
    sunny: false,
    overcast: false,
    cloudy: false,
    rainy: false,
    snowy: false,
    windy: false,
    foggy: false,
    thunderstorm: false,
  };
}

function isoDayNumber(iso: string): number {
  const parsed = parseDateISO(iso);
  if (!parsed) return Number.NaN;
  return Math.floor(
    Date.UTC(parsed.year, parsed.month - 1, parsed.day) / 86_400_000
  );
}

/**
 * Longest run of calendar-adjacent dates. A missing day breaks the run.
 * Equal lengths keep the earliest run.
 */
function longestStreak(dates: string[]): Streak | null {
  const sorted = Array.from(new Set(dates)).sort();
  if (sorted.length === 0) return null;

  let best: Streak | null = null;
  let start = sorted[0];
  let prev = sorted[0];
  let length = 1;

  const consider = () => {
    if (!best || length > best.length) {
      best = { length, startISO: start, endISO: prev };
    }
  };

  for (let i = 1; i < sorted.length; i++) {
    const iso = sorted[i];
    if (isoDayNumber(iso) === isoDayNumber(prev) + 1) {
      length += 1;
      prev = iso;
    } else {
      consider();
      start = iso;
      prev = iso;
      length = 1;
    }
  }
  consider();
  return best;
}

function toHighlight(entry: LocalWeatherEntry): ReadingHighlight {
  return {
    temperature: entry.temperature,
    dateISO: entry.dateISO,
    createdAt: entry.createdAt,
    location: entry.location.trim(),
  };
}

function isEarlier(a: LocalWeatherEntry, b: LocalWeatherEntry): boolean {
  if (a.dateISO !== b.dateISO) return a.dateISO < b.dateISO;
  return a.createdAt < b.createdAt;
}

function pickExtreme(
  entries: LocalWeatherEntry[],
  direction: "cold" | "hot"
): ReadingHighlight | null {
  let best: LocalWeatherEntry | null = null;
  for (const entry of entries) {
    if (!Number.isFinite(entry.temperature)) continue;
    if (!best) {
      best = entry;
      continue;
    }
    const diff = entry.temperature - best.temperature;
    const moreExtreme = direction === "cold" ? diff < 0 : diff > 0;
    if (moreExtreme || (diff === 0 && isEarlier(entry, best))) {
      best = entry;
    }
  }
  return best ? toHighlight(best) : null;
}

export function computeReviewStats(entries: LocalWeatherEntry[]): ReviewStats {
  const buckets = new Map<string, DayBucket>();

  for (const entry of entries) {
    if (!parseDateISO(entry.dateISO)) continue;
    let bucket = buckets.get(entry.dateISO);
    if (!bucket) {
      bucket = {
        dateISO: entry.dateISO,
        temps: [],
        flags: emptyFlags(),
        entries: [],
      };
      buckets.set(entry.dateISO, bucket);
    }
    bucket.entries.push(entry);
    if (Number.isFinite(entry.temperature)) bucket.temps.push(entry.temperature);
    for (const key of CONDITION_KEYS) {
      if (entry[key]) bucket.flags[key] = true;
    }
  }

  const days = Array.from(buckets.values()).sort((a, b) =>
    a.dateISO < b.dateISO ? -1 : a.dateISO > b.dateISO ? 1 : 0
  );

  const dailyMeans = days
    .map((day) =>
      day.temps.length
        ? day.temps.reduce((sum, temp) => sum + temp, 0) / day.temps.length
        : null
    )
    .filter((value): value is number => value !== null);

  const meanTemperature =
    dailyMeans.length > 0
      ? dailyMeans.reduce((sum, value) => sum + value, 0) / dailyMeans.length
      : null;

  const dayMax = (day: DayBucket) =>
    day.temps.length ? Math.max(...day.temps) : null;
  const dayMin = (day: DayBucket) =>
    day.temps.length ? Math.min(...day.temps) : null;

  const hotDates = days
    .filter((day) => {
      const max = dayMax(day);
      return max !== null && max >= HOT_DAY_MIN_C;
    })
    .map((day) => day.dateISO);
  const frostDates = days
    .filter((day) => {
      const min = dayMin(day);
      return min !== null && min <= FROST_DAY_MAX_C;
    })
    .map((day) => day.dateISO);
  const rainyDates = days
    .filter((day) => day.flags.rainy)
    .map((day) => day.dateISO);
  const snowDates = days
    .filter((day) => day.flags.snowy)
    .map((day) => day.dateISO);

  const rainyByMonth = new Map<number, number>();
  for (const iso of rainyDates) {
    const month = parseDateISO(iso)?.month;
    if (!month) continue;
    rainyByMonth.set(month, (rainyByMonth.get(month) ?? 0) + 1);
  }
  let rainiestMonth: { month: number; days: number } | null = null;
  for (const [month, count] of rainyByMonth) {
    if (
      !rainiestMonth ||
      count > rainiestMonth.days ||
      (count === rainiestMonth.days && month < rainiestMonth.month)
    ) {
      rainiestMonth = { month, days: count };
    }
  }

  let biggestSwing: { dateISO: string; swing: number } | null = null;
  for (const day of days) {
    if (day.temps.length < 2) continue;
    const swing = Math.max(...day.temps) - Math.min(...day.temps);
    if (
      !biggestSwing ||
      swing > biggestSwing.swing ||
      (swing === biggestSwing.swing && day.dateISO < biggestSwing.dateISO)
    ) {
      biggestSwing = { dateISO: day.dateISO, swing };
    }
  }

  const locationCounts = new Map<
    string,
    { count: number; firstISO: string; firstAt: number }
  >();
  const readings = days.flatMap((day) =>
    day.entries.slice().sort((a, b) => a.createdAt - b.createdAt)
  );
  for (const entry of readings) {
    const name = entry.location.trim();
    if (!name) continue;
    const prev = locationCounts.get(name);
    if (!prev) {
      locationCounts.set(name, {
        count: 1,
        firstISO: entry.dateISO,
        firstAt: entry.createdAt,
      });
    } else {
      prev.count += 1;
    }
  }
  let topLocation: { name: string; count: number } | null = null;
  let topFirstISO = "";
  let topFirstAt = 0;
  for (const [name, info] of locationCounts) {
    const better =
      !topLocation ||
      info.count > topLocation.count ||
      (info.count === topLocation.count &&
        (info.firstISO < topFirstISO ||
          (info.firstISO === topFirstISO && info.firstAt < topFirstAt)));
    if (better) {
      topLocation = { name, count: info.count };
      topFirstISO = info.firstISO;
      topFirstAt = info.firstAt;
    }
  }

  const conditionDays = CONDITION_KEYS.map((key) => ({
    key,
    days: days.filter((day) => day.flags[key]).length,
  })).sort(
    (a, b) =>
      b.days - a.days ||
      CONDITION_KEYS.indexOf(a.key) - CONDITION_KEYS.indexOf(b.key)
  );

  return {
    loggedDays: days.length,
    entryCount: days.reduce((sum, day) => sum + day.entries.length, 0),
    meanTemperature,
    coldest: pickExtreme(
      days.flatMap((day) => day.entries),
      "cold"
    ),
    hottest: pickExtreme(
      days.flatMap((day) => day.entries),
      "hot"
    ),
    hotStreak: longestStreak(hotDates),
    frostStreak: longestStreak(frostDates),
    rainyDays: rainyDates.length,
    rainyStreak: longestStreak(rainyDates),
    rainiestMonth,
    snowDays: snowDates.length,
    firstSnowISO: snowDates[0] ?? null,
    lastSnowISO: snowDates[snowDates.length - 1] ?? null,
    thunderDays: days.filter((day) => day.flags.thunderstorm).length,
    biggestSwing,
    topLocation,
    conditionDays,
  };
}
