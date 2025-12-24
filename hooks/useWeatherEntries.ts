import NetInfo from "@react-native-community/netinfo";
import {
  addDoc,
  collection,
  deleteDoc,
  disableNetwork,
  doc,
  enableNetwork,
  getDocs,
  query,
  Timestamp,
  updateDoc,
  where,
} from "firebase/firestore";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { LocalWeatherEntry, WeatherEntryType } from "../constants/ObjectTypes";
import { db } from "../firebase/config";
import {
  appendEntriesForDate,
  deleteLocalEntry,
  enqueuePendingDeletion,
  EntriesByDate,
  getAllUnsyncedEntries,
  getDatesWithEntries,
  loadEntriesByDate,
  loadPendingDeletions,
  loadRemoteDatesWithEntries,
  saveEntriesByDate,
  savePendingDeletions,
  saveRemoteDatesWithEntries,
  updateLocalEntry,
} from "../utils/weatherEntriesStorage";

const COLLECTION_NAME = "weatherEntries";
const REMOTE_DATES_TTL_MS = 15 * 60 * 1000;

const makeLocalId = () =>
  `local-${Date.now()}-${Math.random().toString(16).slice(2)}`;

const sortByCreatedAtDesc = (a: LocalWeatherEntry, b: LocalWeatherEntry) =>
  b.createdAt - a.createdAt;

const fromFormEntry = (
  dateISO: string,
  entry: WeatherEntryType
): LocalWeatherEntry => {
  const createdAt = entry.time.toMillis();
  return {
    id: makeLocalId(),
    synced: false,
    dirty: false,
    dateISO,
    createdAt,
    temperature: entry.temperature,
    description: entry.description,
    location: entry.location,
    sunny: entry.sunny,
    overcast: entry.overcast,
    cloudy: entry.cloudy,
    rainy: entry.rainy,
    snowy: entry.snowy,
    windy: entry.windy,
    foggy: entry.foggy,
    thunderstorm: entry.thunderstorm,
  };
};

const remoteToLocal = (docId: string, data: any): LocalWeatherEntry => {
  const createdAt: number =
    typeof data?.createdAt?.toMillis === "function"
      ? data.createdAt.toMillis()
      : typeof data?.createdAt === "number"
      ? data.createdAt
      : 0;
  return {
    id: docId,
    remoteId: docId,
    synced: true,
    dirty: false,
    dateISO: String(data?.dateISO ?? ""),
    createdAt,
    temperature: Number(data?.temperature ?? 0),
    description: String(data?.description ?? ""),
    location: String(data?.location ?? ""),
    sunny: Boolean(data?.sunny),
    overcast: Boolean(data?.overcast),
    cloudy: Boolean(data?.cloudy),
    rainy: Boolean(data?.rainy),
    snowy: Boolean(data?.snowy),
    windy: Boolean(data?.windy),
    foggy: Boolean(data?.foggy),
    thunderstorm: Boolean(data?.thunderstorm),
  };
};

async function fetchRemoteEntriesForDate(
  dateISO: string
): Promise<LocalWeatherEntry[]> {
  const q = query(
    collection(db, COLLECTION_NAME),
    where("dateISO", "==", dateISO)
  );
  const snap = await getDocs(q);
  return snap.docs
    .map((d) => remoteToLocal(d.id, d.data()))
    .sort(sortByCreatedAtDesc);
}

async function fetchRemoteDatesWithEntries(): Promise<string[]> {
  const snap = await getDocs(collection(db, COLLECTION_NAME));
  const set = new Set<string>();
  for (const doc of snap.docs) {
    const data: any = doc.data();
    const dateISO = String(data?.dateISO ?? "");
    if (dateISO) set.add(dateISO);
  }
  return Array.from(set).sort();
}

async function syncUnsyncedEntries(): Promise<void> {
  const map = await loadEntriesByDate();
  const unsynced = getAllUnsyncedEntries(map);
  if (unsynced.length === 0) return;

  let changed = false;

  for (const entry of unsynced) {
    try {
      const docRef = await addDoc(collection(db, COLLECTION_NAME), {
        dateISO: entry.dateISO,
        createdAt: Timestamp.fromMillis(entry.createdAt),
        temperature: entry.temperature,
        description: entry.description,
        location: entry.location,
        sunny: entry.sunny,
        overcast: entry.overcast,
        cloudy: entry.cloudy,
        rainy: entry.rainy,
        snowy: entry.snowy,
        windy: entry.windy,
        foggy: entry.foggy,
        thunderstorm: entry.thunderstorm,
      });

      const list = map[entry.dateISO] ?? [];
      const idx = list.findIndex((e) => e.id === entry.id);
      if (idx >= 0) {
        list[idx] = { ...list[idx], synced: true, remoteId: docRef.id };
        map[entry.dateISO] = list;
        changed = true;
      }
    } catch {
      // keep unsynced; we'll retry when online again
    }
  }

  if (changed) await saveEntriesByDate(map);
}

async function syncPendingDeletions(): Promise<void> {
  const pending = await loadPendingDeletions();
  if (pending.length === 0) return;

  const remaining: typeof pending = [];

  for (const d of pending) {
    try {
      await deleteDoc(doc(db, COLLECTION_NAME, d.remoteId));
    } catch {
      remaining.push(d);
    }
  }

  if (remaining.length !== pending.length) {
    await savePendingDeletions(remaining);
  }
}

const toFirestorePayload = (entry: LocalWeatherEntry) => ({
  dateISO: entry.dateISO,
  createdAt: Timestamp.fromMillis(entry.createdAt),
  temperature: entry.temperature,
  description: entry.description,
  location: entry.location,
  sunny: entry.sunny,
  overcast: entry.overcast,
  cloudy: entry.cloudy,
  rainy: entry.rainy,
  snowy: entry.snowy,
  windy: entry.windy,
  foggy: entry.foggy,
  thunderstorm: entry.thunderstorm,
});

async function syncDirtyEntries(): Promise<void> {
  const map = await loadEntriesByDate();
  let changed = false;

  for (const dateISO of Object.keys(map)) {
    const list = map[dateISO] ?? [];
    for (let i = 0; i < list.length; i++) {
      const entry = list[i];
      if (!entry.remoteId) continue;
      if (!entry.dirty) continue;

      try {
        await updateDoc(
          doc(db, COLLECTION_NAME, entry.remoteId),
          toFirestorePayload(entry)
        );
        list[i] = { ...entry, dirty: false, synced: true };
        changed = true;
      } catch {
        // keep dirty; we'll retry later
      }
    }
    map[dateISO] = list;
  }

  if (changed) await saveEntriesByDate(map);
}

export function useWeatherEntries(dateISO: string) {
  const [entries, setEntries] = useState<LocalWeatherEntry[]>([]);
  const [localDatesWithEntries, setLocalDatesWithEntries] = useState<string[]>(
    []
  );
  const [remoteDatesWithEntries, setRemoteDatesWithEntries] = useState<
    string[]
  >([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  const [isOnline, setIsOnline] = useState<boolean>(true);
  const remoteIndexFetchedAtRef = useRef<number>(0);
  const syncInFlight = useRef(false);
  const syncQueued = useRef(false);

  useEffect(() => {
    const unsub = NetInfo.addEventListener((state) => {
      // Be conservative: only treat as online when NetInfo confirms reachability.
      // This avoids Firestore attempting writes on flaky/unknown connectivity.
      const online =
        state.isConnected === true && state.isInternetReachable === true;
      setIsOnline(online);
    });
    return () => unsub();
  }, []);

  // Hint Firestore to stop networking when offline (reduces transport warnings).
  useEffect(() => {
    (async () => {
      try {
        if (isOnline) {
          await enableNetwork(db);
        } else {
          await disableNetwork(db);
        }
      } catch {
        // ignore
      }
    })();
  }, [isOnline]);

  const loadFromCache = useCallback(async () => {
    setIsLoading(true);
    const map = await loadEntriesByDate();
    setLocalDatesWithEntries(getDatesWithEntries(map));
    setRemoteDatesWithEntries(await loadRemoteDatesWithEntries());
    const list = (map[dateISO] ?? []).slice().sort(sortByCreatedAtDesc);
    setEntries(list);
    setIsLoading(false);
  }, [dateISO]);

  const refreshFromRemote = useCallback(async () => {
    if (!isOnline) return;

    const remote = await fetchRemoteEntriesForDate(dateISO);
    const map = await loadEntriesByDate();
    const local = map[dateISO] ?? [];

    const unsyncedLocal = local.filter((e) => !e.synced);
    const byRemoteId = new Map<string, LocalWeatherEntry>();
    for (const e of local) {
      if (e.remoteId) byRemoteId.set(e.remoteId, e);
    }

    const mergedSynced: LocalWeatherEntry[] = remote.map((r) => {
      const match = byRemoteId.get(r.remoteId ?? "");
      if (!match) return r;
      if (match.dirty) {
        // Keep local edits until we've pushed them.
        return {
          ...r,
          ...match,
          id: match.id,
          remoteId: r.remoteId,
          synced: true,
          dirty: true,
        };
      }
      return {
        ...match,
        ...r,
        id: match.id,
        remoteId: r.remoteId,
        synced: true,
        dirty: false,
      };
    });

    const merged = [...mergedSynced, ...unsyncedLocal].sort(
      sortByCreatedAtDesc
    );

    const nextMap: EntriesByDate = { ...map, [dateISO]: merged };
    await saveEntriesByDate(nextMap);
    setLocalDatesWithEntries(getDatesWithEntries(nextMap));
    setEntries(merged);
  }, [dateISO, isOnline]);

  const refreshRemoteDatesIndex = useCallback(
    async (force = false) => {
      if (!isOnline) return;

      const now = Date.now();
      const last = remoteIndexFetchedAtRef.current;
      if (!force && last && now - last < REMOTE_DATES_TTL_MS) return;

      // Mark as fetched-at (optimistic) to prevent tight retry loops.
      remoteIndexFetchedAtRef.current = now;

      try {
        const dates = await fetchRemoteDatesWithEntries();
        setRemoteDatesWithEntries(dates);
        await saveRemoteDatesWithEntries(dates);
      } catch {
        // keep cached index; allow a future retry
      }
    },
    [isOnline]
  );

  const syncNow = useCallback(async () => {
    if (!isOnline) return;
    if (syncInFlight.current) {
      syncQueued.current = true;
      return;
    }
    syncInFlight.current = true;
    setIsSyncing(true);
    try {
      // Deletions first so removed items don't reappear after refresh.
      await syncPendingDeletions();
      // Then updates, then creates.
      await syncDirtyEntries();
      await syncUnsyncedEntries();
      await refreshFromRemote();
      // Remote index is expensive; refresh only when stale.
      await refreshRemoteDatesIndex(false);
    } finally {
      setIsSyncing(false);
      syncInFlight.current = false;

      // If something requested a sync while we were running, do one more pass.
      if (syncQueued.current) {
        syncQueued.current = false;
        // fire-and-forget
        syncNow();
      }
    }
  }, [isOnline, refreshFromRemote, refreshRemoteDatesIndex]);

  const addEntries = useCallback(
    async (entriesFromForm: WeatherEntryType[]) => {
      const locals = entriesFromForm.map((e) => fromFormEntry(dateISO, e));
      const map = await appendEntriesForDate(dateISO, locals);
      setLocalDatesWithEntries(getDatesWithEntries(map));
      setEntries((prev) => [...locals, ...prev].sort(sortByCreatedAtDesc));

      // If we're online, try syncing immediately in the background.
      if (isOnline) {
        // Fire-and-forget; UI shows syncing state.
        syncNow();
      }
    },
    [dateISO, isOnline, syncNow]
  );

  const deleteEntry = useCallback(
    async (entry: LocalWeatherEntry) => {
      // Remove from device immediately
      const result = await deleteLocalEntry(entry.dateISO, entry.id);
      setLocalDatesWithEntries(getDatesWithEntries(result.map));
      if (entry.dateISO === dateISO) {
        setEntries((prev) => prev.filter((e) => e.id !== entry.id));
      }

      // If we have a remote doc, delete it online or queue the delete.
      if (entry.remoteId) {
        if (isOnline) {
          try {
            await deleteDoc(doc(db, COLLECTION_NAME, entry.remoteId));
            // Keep remote index accurate for this date without a full scan.
            try {
              const remaining = await fetchRemoteEntriesForDate(entry.dateISO);
              setRemoteDatesWithEntries((prev) => {
                const set = new Set(prev);
                if (remaining.length === 0) set.delete(entry.dateISO);
                return Array.from(set).sort();
              });
            } catch {
              // fallback to a full refresh later
              refreshRemoteDatesIndex(true);
            }
          } catch {
            await enqueuePendingDeletion({
              remoteId: entry.remoteId,
              dateISO: entry.dateISO,
            });
          }
        } else {
          await enqueuePendingDeletion({
            remoteId: entry.remoteId,
            dateISO: entry.dateISO,
          });
        }
      }
    },
    [dateISO, isOnline, refreshRemoteDatesIndex]
  );

  const updateEntry = useCallback(
    async (entry: LocalWeatherEntry, updated: WeatherEntryType) => {
      const patch: Partial<LocalWeatherEntry> = {
        createdAt: updated.time.toMillis(),
        temperature: updated.temperature,
        description: updated.description,
        location: updated.location,
        sunny: updated.sunny,
        overcast: updated.overcast,
        cloudy: updated.cloudy,
        rainy: updated.rainy,
        snowy: updated.snowy,
        windy: updated.windy,
        foggy: updated.foggy,
        thunderstorm: updated.thunderstorm,
      };

      const shouldBeDirty = Boolean(entry.remoteId);

      const result = await updateLocalEntry(entry.dateISO, entry.id, {
        ...patch,
        dirty: shouldBeDirty ? true : entry.dirty,
      });

      setLocalDatesWithEntries(getDatesWithEntries(result.map));
      if (entry.dateISO === dateISO && result.updated) {
        setEntries((prev) =>
          prev.map((e) => (e.id === entry.id ? { ...e, ...result.updated } : e))
        );
      }

      // Online: try immediate remote update for synced entries.
      if (entry.remoteId && isOnline) {
        try {
          const latest = result.updated ?? { ...entry, ...patch, dirty: true };
          await updateDoc(
            doc(db, COLLECTION_NAME, entry.remoteId),
            toFirestorePayload(latest as LocalWeatherEntry)
          );

          await updateLocalEntry(entry.dateISO, entry.id, {
            dirty: false,
            synced: true,
          });
          if (entry.dateISO === dateISO) {
            setEntries((prev) =>
              prev.map((e) =>
                e.id === entry.id ? { ...e, dirty: false, synced: true } : e
              )
            );
          }
        } catch {
          // keep dirty; will retry in syncNow
        }
      }
    },
    [dateISO, isOnline]
  );

  // Initial load + reload when date changes
  useEffect(() => {
    loadFromCache();
  }, [loadFromCache]);

  // When online, sync queued entries and refresh this date
  useEffect(() => {
    if (!isOnline) return;
    syncNow();
  }, [isOnline, syncNow]);

  // Refresh the remote index when we become online (for accurate calendar dots)
  useEffect(() => {
    if (!isOnline) return;
    refreshRemoteDatesIndex(true);
  }, [isOnline, refreshRemoteDatesIndex]);

  const hasEntries = entries.length > 0;
  const hasUnsynced = useMemo(() => entries.some((e) => !e.synced), [entries]);

  const datesWithEntries = useMemo(() => {
    const set = new Set<string>();
    for (const d of localDatesWithEntries) set.add(d);
    for (const d of remoteDatesWithEntries) set.add(d);
    return Array.from(set).sort();
  }, [localDatesWithEntries, remoteDatesWithEntries]);

  return {
    entries,
    datesWithEntries,
    isLoading,
    isSyncing,
    isOnline,
    hasEntries,
    hasUnsynced,
    addEntries,
    deleteEntry,
    updateEntry,
    refresh: refreshFromRemote,
    reloadCache: loadFromCache,
    syncNow,
  };
}
