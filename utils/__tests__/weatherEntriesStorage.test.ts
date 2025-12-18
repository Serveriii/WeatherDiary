import AsyncStorage from "@react-native-async-storage/async-storage";
import { LocalWeatherEntry } from "../../constants/ObjectTypes";
import {
  appendEntriesForDate,
  deleteLocalEntry,
  enqueuePendingDeletion,
  loadEntriesByDate,
  loadPendingDeletions,
  loadRemoteDatesWithEntries,
  saveRemoteDatesWithEntries,
  updateLocalEntry,
} from "../weatherEntriesStorage";

const makeEntry = (
  overrides: Partial<LocalWeatherEntry> = {}
): LocalWeatherEntry => ({
  id: "e1",
  synced: false,
  dirty: false,
  dateISO: "2025-12-18",
  createdAt: 123,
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

describe("weatherEntriesStorage", () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
  });

  test("appendEntriesForDate persists entries", async () => {
    await appendEntriesForDate("2025-12-18", [makeEntry({ id: "a" })]);
    const map = await loadEntriesByDate();
    expect(map["2025-12-18"]).toHaveLength(1);
    expect(map["2025-12-18"][0].id).toBe("a");
  });

  test("updateLocalEntry patches an entry", async () => {
    await appendEntriesForDate("2025-12-18", [
      makeEntry({ id: "a", temperature: 1 }),
    ]);
    await updateLocalEntry("2025-12-18", "a", { temperature: 5, dirty: true });
    const map = await loadEntriesByDate();
    expect(map["2025-12-18"][0].temperature).toBe(5);
    expect(map["2025-12-18"][0].dirty).toBe(true);
  });

  test("deleteLocalEntry removes entry and date bucket when empty", async () => {
    await appendEntriesForDate("2025-12-18", [makeEntry({ id: "a" })]);
    await deleteLocalEntry("2025-12-18", "a");
    const map = await loadEntriesByDate();
    expect(map["2025-12-18"]).toBeUndefined();
  });

  test("remote dates list is persisted", async () => {
    await saveRemoteDatesWithEntries(["2025-12-01", "2025-12-18"]);
    const dates = await loadRemoteDatesWithEntries();
    expect(dates).toEqual(["2025-12-01", "2025-12-18"]);
  });

  test("enqueuePendingDeletion is idempotent per remoteId", async () => {
    await enqueuePendingDeletion({ remoteId: "r1", dateISO: "2025-12-18" });
    await enqueuePendingDeletion({ remoteId: "r1", dateISO: "2025-12-18" });
    const pending = await loadPendingDeletions();
    expect(pending).toHaveLength(1);
    expect(pending[0].remoteId).toBe("r1");
  });
});
