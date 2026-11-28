import { LocalWeatherEntry } from "../../constants/ObjectTypes";
import {
  computeReviewStats,
  filterEntriesByLocation,
  filterEntriesForPeriod,
  HOT_DAY_MIN_C,
  listLocations,
  reviewYearRange,
} from "../reviewStats";

const makeEntry = (
  overrides: Partial<LocalWeatherEntry> = {}
): LocalWeatherEntry => ({
  id: overrides.id ?? "e1",
  synced: true,
  dirty: false,
  dateISO: "2025-01-01",
  createdAt: Date.parse("2025-01-01T12:00:00"),
  temperature: 0,
  description: "",
  location: "",
  sunny: false,
  overcast: false,
  cloudy: false,
  rainy: false,
  snowy: false,
  windy: false,
  foggy: false,
  thunderstorm: false,
  ...overrides,
});

describe("reviewYearRange", () => {
  const today = new Date(2026, 10, 28);

  test("empty diary uses the current year only", () => {
    expect(reviewYearRange([], today)).toEqual({
      earliest: 2026,
      latest: 2026,
      years: [2026],
    });
  });

  test("spans the earliest entry year through the current year", () => {
    const entries = [
      makeEntry({ dateISO: "2025-06-01" }),
      makeEntry({ id: "later", dateISO: "2026-01-02" }),
    ];
    expect(reviewYearRange(entries, today)).toEqual({
      earliest: 2025,
      latest: 2026,
      years: [2025, 2026],
    });
  });

  test("includes a later data year when entries exist past today", () => {
    const entries = [makeEntry({ dateISO: "2027-03-01" })];
    expect(reviewYearRange(entries, today).years).toEqual([2026, 2027]);
  });
});

describe("listLocations", () => {
  test("drops blanks, trims, and sorts unique names", () => {
    const entries = [
      makeEntry({ location: "Ruovesi" }),
      makeEntry({ id: "2", location: "  Koti " }),
      makeEntry({ id: "3", location: "Ruovesi" }),
      makeEntry({ id: "4", location: "   " }),
      makeEntry({ id: "5", location: "Mökki" }),
    ];
    expect(listLocations(entries)).toEqual(["Koti", "Mökki", "Ruovesi"]);
  });
});

describe("filterEntriesForPeriod", () => {
  const entries = [
    makeEntry({ id: "jan", dateISO: "2025-01-10" }),
    makeEntry({ id: "feb", dateISO: "2025-02-02" }),
    makeEntry({ id: "mar", dateISO: "2025-03-15" }),
    makeEntry({ id: "jun", dateISO: "2025-06-01" }),
    makeEntry({ id: "dec", dateISO: "2025-12-24" }),
    makeEntry({ id: "prev-dec", dateISO: "2024-12-15" }),
    makeEntry({ id: "next-jan", dateISO: "2026-01-04" }),
  ];

  test("whole year keeps every month of the chosen year", () => {
    const ids = filterEntriesForPeriod(entries, 2025, { kind: "year" }).map(
      (entry) => entry.id
    );
    expect(ids).toEqual(["jan", "feb", "mar", "jun", "dec"]);
  });

  test("a month uses only that month of the chosen year", () => {
    const ids = filterEntriesForPeriod(entries, 2025, {
      kind: "month",
      month: 1,
    }).map((entry) => entry.id);
    expect(ids).toEqual(["jan"]);
  });

  test("talvi is December, January and February of the same year", () => {
    const ids = filterEntriesForPeriod(entries, 2025, {
      kind: "season",
      season: "talvi",
    }).map((entry) => entry.id);
    expect(ids.sort()).toEqual(["dec", "feb", "jan"]);
  });

  test("locations follow the chosen month, not the rest of the year", () => {
    const located = [
      makeEntry({ id: "jan-home", dateISO: "2025-01-10", location: "Koti" }),
      makeEntry({ id: "jun-cabin", dateISO: "2025-06-01", location: "Mökki" }),
    ];
    const june = filterEntriesForPeriod(located, 2025, {
      kind: "month",
      month: 6,
    });
    expect(listLocations(june)).toEqual(["Mökki"]);
    expect(filterEntriesByLocation(june, "Koti")).toEqual([]);
    expect(filterEntriesByLocation(june, "Mökki").map((entry) => entry.id)).toEqual([
      "jun-cabin",
    ]);
  });

  test("a location keeps only that place inside the period", () => {
    const located = [
      makeEntry({ id: "home", dateISO: "2025-01-10", location: "Koti" }),
      makeEntry({ id: "cabin", dateISO: "2025-01-11", location: " Mökki " }),
      makeEntry({ id: "blank", dateISO: "2025-01-12", location: "  " }),
    ];
    const period = filterEntriesForPeriod(located, 2025, { kind: "year" });
    expect(filterEntriesByLocation(period, null).map((entry) => entry.id)).toEqual([
      "home",
      "cabin",
      "blank",
    ]);
    expect(filterEntriesByLocation(period, "Mökki").map((entry) => entry.id)).toEqual([
      "cabin",
    ]);
  });

  test("kesä is June, July and August", () => {
    const ids = filterEntriesForPeriod(entries, 2025, {
      kind: "season",
      season: "kesa",
    }).map((entry) => entry.id);
    expect(ids).toEqual(["jun"]);
  });
});

describe("computeReviewStats", () => {
  test("mean uses logged days only and ignores the unlogged gap", () => {
    const stats = computeReviewStats([
      makeEntry({ id: "a", dateISO: "2025-07-01", temperature: 10 }),
      makeEntry({
        id: "b",
        dateISO: "2025-07-01",
        temperature: 20,
        createdAt: Date.parse("2025-07-01T18:00:00"),
      }),
      makeEntry({ id: "c", dateISO: "2025-07-03", temperature: 5 }),
    ]);
    expect(stats.loggedDays).toBe(2);
    expect(stats.entryCount).toBe(3);
    expect(stats.meanTemperature).toBe(10);
  });

  test("coldest and hottest ties keep the earlier reading", () => {
    const stats = computeReviewStats([
      makeEntry({
        id: "cold-late",
        dateISO: "2025-01-02",
        temperature: -20,
        location: "Myöhemmin",
        createdAt: Date.parse("2025-01-02T08:00:00"),
      }),
      makeEntry({
        id: "cold-early",
        dateISO: "2025-01-01",
        temperature: -20,
        location: "Aiemmin",
        createdAt: Date.parse("2025-01-01T08:00:00"),
      }),
      makeEntry({
        id: "hot-same-late",
        dateISO: "2025-07-01",
        temperature: 30,
        createdAt: Date.parse("2025-07-01T18:00:00"),
        location: "Ilta",
      }),
      makeEntry({
        id: "hot-same-early",
        dateISO: "2025-07-01",
        temperature: 30,
        createdAt: Date.parse("2025-07-01T09:00:00"),
        location: "Aamu",
      }),
    ]);
    expect(stats.coldest).toMatchObject({
      temperature: -20,
      dateISO: "2025-01-01",
      location: "Aiemmin",
    });
    expect(stats.hottest).toMatchObject({
      temperature: 30,
      dateISO: "2025-07-01",
      location: "Aamu",
    });
  });

  test("streaks break on a missing day and do not join talvi across the year", () => {
    const entries = [
      makeEntry({
        id: "hot-1",
        dateISO: "2025-07-01",
        temperature: HOT_DAY_MIN_C,
      }),
      makeEntry({
        id: "hot-2",
        dateISO: "2025-07-02",
        temperature: 30,
      }),
      makeEntry({
        id: "hot-after-gap",
        dateISO: "2025-07-04",
        temperature: 27,
      }),
      makeEntry({
        id: "hot-run",
        dateISO: "2025-07-10",
        temperature: 26,
      }),
      makeEntry({
        id: "hot-run-2",
        dateISO: "2025-07-11",
        temperature: 28,
      }),
      makeEntry({
        id: "hot-run-3",
        dateISO: "2025-07-12",
        temperature: 29,
      }),
      makeEntry({
        id: "winter-jan",
        dateISO: "2025-01-01",
        temperature: 26,
      }),
      makeEntry({
        id: "winter-dec",
        dateISO: "2025-12-31",
        temperature: 26,
      }),
      makeEntry({
        id: "frost-1",
        dateISO: "2025-02-01",
        temperature: -1,
      }),
      makeEntry({
        id: "frost-mild",
        dateISO: "2025-02-02",
        temperature: 1,
      }),
      makeEntry({
        id: "frost-2",
        dateISO: "2025-02-03",
        temperature: 0,
      }),
    ];

    const july = computeReviewStats(
      filterEntriesForPeriod(entries, 2025, { kind: "month", month: 7 })
    );
    expect(july.hotStreak).toEqual({
      length: 3,
      startISO: "2025-07-10",
      endISO: "2025-07-12",
    });

    const winter = computeReviewStats(
      filterEntriesForPeriod(entries, 2025, {
        kind: "season",
        season: "talvi",
      })
    );
    expect(winter.hotStreak?.length).toBe(1);
    expect(winter.frostStreak).toEqual({
      length: 1,
      startISO: "2025-02-01",
      endISO: "2025-02-01",
    });
  });

  test("January and February hot days connect, a tied rainiest month keeps the earliest", () => {
    const entries = [
      makeEntry({
        id: "jan-31",
        dateISO: "2025-01-31",
        temperature: 25,
        rainy: true,
      }),
      makeEntry({
        id: "feb-1",
        dateISO: "2025-02-01",
        temperature: 26,
        rainy: true,
      }),
      makeEntry({
        id: "jan-rain",
        dateISO: "2025-01-02",
        temperature: 1,
        rainy: true,
      }),
      makeEntry({
        id: "mar-1",
        dateISO: "2025-03-01",
        rainy: true,
      }),
      makeEntry({
        id: "mar-2",
        dateISO: "2025-03-02",
        rainy: true,
      }),
      makeEntry({
        id: "may",
        dateISO: "2025-05-04",
        rainy: true,
      }),
      makeEntry({
        id: "same-day-second-rain",
        dateISO: "2025-01-02",
        rainy: true,
        createdAt: Date.parse("2025-01-02T20:00:00"),
      }),
    ];

    const winter = computeReviewStats(
      filterEntriesForPeriod(entries, 2025, {
        kind: "season",
        season: "talvi",
      })
    );
    expect(winter.hotStreak).toEqual({
      length: 2,
      startISO: "2025-01-31",
      endISO: "2025-02-01",
    });

    const year = computeReviewStats(
      filterEntriesForPeriod(entries, 2025, { kind: "year" })
    );
    expect(year.rainyDays).toBe(6);
    expect(year.rainiestMonth).toEqual({ month: 1, days: 2 });
  });

  test("two rainy entries on one day count as one rainy day", () => {
    const stats = computeReviewStats([
      makeEntry({ id: "a", dateISO: "2025-03-01", rainy: true }),
      makeEntry({
        id: "b",
        dateISO: "2025-03-01",
        rainy: true,
        createdAt: Date.parse("2025-03-01T18:00:00"),
      }),
    ]);
    expect(stats.rainyDays).toBe(1);
    expect(stats.rainiestMonth).toEqual({ month: 3, days: 1 });
  });

  test("swing, snow and location use the day's readings", () => {
    const stats = computeReviewStats([
      makeEntry({
        id: "am",
        dateISO: "2025-04-01",
        temperature: -2,
        location: "Mökki",
        snowy: true,
      }),
      makeEntry({
        id: "pm",
        dateISO: "2025-04-01",
        temperature: 8,
        location: "Mökki",
        createdAt: Date.parse("2025-04-01T16:00:00"),
      }),
      makeEntry({
        id: "other",
        dateISO: "2025-04-02",
        temperature: 3,
        location: "Koti",
        snowy: true,
      }),
      makeEntry({
        id: "blank",
        dateISO: "2025-04-03",
        temperature: 4,
        location: "   ",
      }),
    ]);
    expect(stats.biggestSwing).toEqual({ dateISO: "2025-04-01", swing: 10 });
    expect(stats.snowDays).toBe(2);
    expect(stats.firstSnowISO).toBe("2025-04-01");
    expect(stats.lastSnowISO).toBe("2025-04-02");
    expect(stats.topLocation).toEqual({ name: "Mökki", count: 2 });
  });

  test("equal streaks keep the earliest run", () => {
    const stats = computeReviewStats([
      makeEntry({ dateISO: "2025-01-01", temperature: 25, id: "a" }),
      makeEntry({ dateISO: "2025-01-02", temperature: 26, id: "b" }),
      makeEntry({ dateISO: "2025-03-01", temperature: 27, id: "c" }),
      makeEntry({ dateISO: "2025-03-02", temperature: 28, id: "d" }),
    ]);
    expect(stats.hotStreak).toEqual({
      length: 2,
      startISO: "2025-01-01",
      endISO: "2025-01-02",
    });
  });
});
