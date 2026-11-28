import NetInfo from "@react-native-community/netinfo";
import { collection, getDocs } from "firebase/firestore";
import { useCallback, useEffect, useRef, useState } from "react";
import { LocalWeatherEntry } from "../constants/ObjectTypes";
import { db } from "../firebase/config";
import { mergeRemoteEntries } from "../utils/mergeWeatherEntries";
import {
  loadEntriesByDate,
  saveEntriesByDate,
  saveRemoteDatesWithEntries,
} from "../utils/weatherEntriesStorage";

const COLLECTION_NAME = "weatherEntries";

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

function flattenEntries(
  map: Awaited<ReturnType<typeof loadEntriesByDate>>
): LocalWeatherEntry[] {
  const all: LocalWeatherEntry[] = [];
  for (const list of Object.values(map)) {
    for (const entry of list ?? []) all.push(entry);
  }
  return all;
}

/**
 * Full diary for the review screen. Online, merges the Firestore collection
 * into the local cache while keeping dirty edits. Offline, uses the cache.
 */
export function useAllWeatherEntries() {
  const [entries, setEntries] = useState<LocalWeatherEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isOnline, setIsOnline] = useState(true);
  const onlineRef = useRef(true);
  const hasLoaded = useRef(false);
  const loadGen = useRef(0);

  useEffect(() => {
    const unsub = NetInfo.addEventListener((state) => {
      const online =
        state.isConnected === true && state.isInternetReachable === true;
      onlineRef.current = online;
      setIsOnline(online);
    });
    return () => unsub();
  }, []);

  const reload = useCallback(async () => {
    const gen = ++loadGen.current;
    if (!hasLoaded.current) setIsLoading(true);

    let map = await loadEntriesByDate();
    if (onlineRef.current) {
      try {
        const snap = await getDocs(collection(db, COLLECTION_NAME));
        const remote = snap.docs.map((d) => remoteToLocal(d.id, d.data()));
        const latest = await loadEntriesByDate();
        map = mergeRemoteEntries(latest, remote);
        await saveEntriesByDate(map);
        const remoteDates = Array.from(
          new Set(remote.map((entry) => entry.dateISO).filter(Boolean))
        ).sort();
        await saveRemoteDatesWithEntries(remoteDates);
      } catch (e) {
        console.warn("Review sync failed:", e);
        map = await loadEntriesByDate();
      }
    }

    if (gen !== loadGen.current) return;
    hasLoaded.current = true;
    setEntries(flattenEntries(map));
    setIsLoading(false);
  }, []);

  useEffect(() => {
    reload();
  }, [reload, isOnline]);

  return { entries, isLoading, isOnline, reload };
}
