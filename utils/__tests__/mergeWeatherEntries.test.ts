import { LocalWeatherEntry } from "../../constants/ObjectTypes";
import { mergeRemoteEntries } from "../mergeWeatherEntries";

const makeEntry = (
  overrides: Partial<LocalWeatherEntry> = {}
): LocalWeatherEntry => ({
  id: "local-1",
  synced: true,
  dirty: false,
  dateISO: "2025-06-01",
  createdAt: 1,
  temperature: 10,
  description: "local",
  location: "Koti",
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

describe("mergeRemoteEntries", () => {
  test("adds a remote entry that is not on the device", () => {
    const merged = mergeRemoteEntries(
      {},
      [makeEntry({ id: "remote-1", remoteId: "remote-1", description: "remote" })]
    );
    expect(merged["2025-06-01"]).toHaveLength(1);
    expect(merged["2025-06-01"][0].description).toBe("remote");
    expect(merged["2025-06-01"][0].synced).toBe(true);
  });

  test("keeps a dirty local edit over the remote copy", () => {
    const local = makeEntry({
      id: "local-1",
      remoteId: "remote-1",
      dirty: true,
      temperature: 21,
      description: "muokattu",
    });
    const remote = makeEntry({
      id: "remote-1",
      remoteId: "remote-1",
      temperature: 5,
      description: "vanha",
    });
    const merged = mergeRemoteEntries({ "2025-06-01": [local] }, [remote]);
    expect(merged["2025-06-01"]).toHaveLength(1);
    expect(merged["2025-06-01"][0].temperature).toBe(21);
    expect(merged["2025-06-01"][0].description).toBe("muokattu");
    expect(merged["2025-06-01"][0].id).toBe("local-1");
  });

  test("replaces a clean synced entry but keeps the local id", () => {
    const local = makeEntry({
      id: "local-1",
      remoteId: "remote-1",
      temperature: 1,
      description: "vanha",
    });
    const remote = makeEntry({
      id: "remote-1",
      remoteId: "remote-1",
      temperature: 14,
      description: "uusi",
    });
    const merged = mergeRemoteEntries({ "2025-06-01": [local] }, [remote]);
    expect(merged["2025-06-01"][0]).toMatchObject({
      id: "local-1",
      remoteId: "remote-1",
      temperature: 14,
      description: "uusi",
      dirty: false,
      synced: true,
    });
  });

  test("keeps an unsynced local entry next to remote ones", () => {
    const unsynced = makeEntry({
      id: "local-new",
      synced: false,
      remoteId: undefined,
      dateISO: "2025-06-02",
      description: "offline",
    });
    const remote = makeEntry({
      id: "remote-1",
      remoteId: "remote-1",
      dateISO: "2025-06-01",
    });
    const merged = mergeRemoteEntries({ "2025-06-02": [unsynced] }, [remote]);
    expect(merged["2025-06-02"][0].id).toBe("local-new");
    expect(merged["2025-06-01"][0].remoteId).toBe("remote-1");
  });
});
