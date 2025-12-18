import AsyncStorage from "@react-native-async-storage/async-storage";
import { LocalWeatherEntry } from "../constants/ObjectTypes";

const ENTRIES_KEY = "@WeatherDiary:entriesByDate:v1";
const REMOTE_DATES_KEY = "@WeatherDiary:remoteDatesWithEntries:v1";
const PENDING_DELETIONS_KEY = "@WeatherDiary:pendingDeletions:v1";

export type EntriesByDate = Record<string, LocalWeatherEntry[]>;
export type PendingDeletion = { remoteId: string; dateISO: string };

export async function loadEntriesByDate(): Promise<EntriesByDate> {
  const raw = await AsyncStorage.getItem(ENTRIES_KEY);
  if (!raw) return {};
  try {
    return JSON.parse(raw) as EntriesByDate;
  } catch {
    return {};
  }
}

export async function saveEntriesByDate(map: EntriesByDate): Promise<void> {
  await AsyncStorage.setItem(ENTRIES_KEY, JSON.stringify(map));
}

export async function getEntriesForDate(
  dateISO: string
): Promise<LocalWeatherEntry[]> {
  const map = await loadEntriesByDate();
  return map[dateISO] ?? [];
}

export async function upsertEntriesForDate(
  dateISO: string,
  nextEntries: LocalWeatherEntry[]
): Promise<EntriesByDate> {
  const map = await loadEntriesByDate();
  map[dateISO] = nextEntries;
  await saveEntriesByDate(map);
  return map;
}

export async function appendEntriesForDate(
  dateISO: string,
  newEntries: LocalWeatherEntry[]
): Promise<EntriesByDate> {
  const map = await loadEntriesByDate();
  const existing = map[dateISO] ?? [];
  map[dateISO] = [...newEntries, ...existing];
  await saveEntriesByDate(map);
  return map;
}

export function getDatesWithEntries(map: EntriesByDate): string[] {
  return Object.keys(map).filter((dateISO) => (map[dateISO]?.length ?? 0) > 0);
}

export function getAllUnsyncedEntries(map: EntriesByDate): LocalWeatherEntry[] {
  const all: LocalWeatherEntry[] = [];
  for (const dateISO of Object.keys(map)) {
    const entries = map[dateISO] ?? [];
    for (const entry of entries) {
      if (!entry.synced) all.push(entry);
    }
  }
  return all;
}

export async function deleteLocalEntry(
  dateISO: string,
  entryId: string
): Promise<{ map: EntriesByDate; deleted?: LocalWeatherEntry }> {
  const map = await loadEntriesByDate();
  const list = map[dateISO] ?? [];
  const idx = list.findIndex((e) => e.id === entryId);
  if (idx < 0) return { map };
  const deleted = list[idx];
  const next = list.filter((e) => e.id !== entryId);
  if (next.length > 0) {
    map[dateISO] = next;
  } else {
    delete map[dateISO];
  }
  await saveEntriesByDate(map);
  return { map, deleted };
}

export async function updateLocalEntry(
  dateISO: string,
  entryId: string,
  patch: Partial<LocalWeatherEntry>
): Promise<{ map: EntriesByDate; updated?: LocalWeatherEntry }> {
  const map = await loadEntriesByDate();
  const list = map[dateISO] ?? [];
  const idx = list.findIndex((e) => e.id === entryId);
  if (idx < 0) return { map };

  const updated: LocalWeatherEntry = { ...list[idx], ...patch };
  const next = list.slice();
  next[idx] = updated;
  map[dateISO] = next;
  await saveEntriesByDate(map);
  return { map, updated };
}

export async function loadRemoteDatesWithEntries(): Promise<string[]> {
  const raw = await AsyncStorage.getItem(REMOTE_DATES_KEY);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as string[]) : [];
  } catch {
    return [];
  }
}

export async function saveRemoteDatesWithEntries(
  dates: string[]
): Promise<void> {
  await AsyncStorage.setItem(REMOTE_DATES_KEY, JSON.stringify(dates));
}

export async function loadPendingDeletions(): Promise<PendingDeletion[]> {
  const raw = await AsyncStorage.getItem(PENDING_DELETIONS_KEY);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as PendingDeletion[]) : [];
  } catch {
    return [];
  }
}

export async function savePendingDeletions(
  deletions: PendingDeletion[]
): Promise<void> {
  await AsyncStorage.setItem(PENDING_DELETIONS_KEY, JSON.stringify(deletions));
}

export async function enqueuePendingDeletion(
  deletion: PendingDeletion
): Promise<PendingDeletion[]> {
  const current = await loadPendingDeletions();
  if (current.some((d) => d.remoteId === deletion.remoteId)) return current;
  const next = [deletion, ...current];
  await savePendingDeletions(next);
  return next;
}
