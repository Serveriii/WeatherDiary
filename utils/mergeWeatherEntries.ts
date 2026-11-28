import { LocalWeatherEntry } from "../constants/ObjectTypes";
import { EntriesByDate } from "./weatherEntriesStorage";

/**
 * Merge a full remote snapshot into the local map.
 * Dirty local edits and not-yet-synced entries are kept.
 * Clean synced entries are replaced by the remote copy, preserving the local id.
 * Synced entries missing from the snapshot are dropped.
 */
export function mergeRemoteEntries(
  localMap: EntriesByDate,
  remoteEntries: LocalWeatherEntry[]
): EntriesByDate {
  const localByRemoteId = new Map<string, LocalWeatherEntry>();
  const kept: LocalWeatherEntry[] = [];

  for (const list of Object.values(localMap)) {
    for (const entry of list ?? []) {
      if (entry.remoteId) localByRemoteId.set(entry.remoteId, entry);
      if (!entry.remoteId || !entry.synced || entry.dirty) {
        kept.push(entry);
      }
    }
  }

  const keptRemoteIds = new Set(
    kept.map((entry) => entry.remoteId).filter((id): id is string => Boolean(id))
  );

  const merged: LocalWeatherEntry[] = [...kept];

  for (const remote of remoteEntries) {
    const remoteId = remote.remoteId;
    if (!remoteId) continue;
    if (keptRemoteIds.has(remoteId)) continue;

    const local = localByRemoteId.get(remoteId);
    merged.push({
      ...remote,
      id: local?.id ?? remote.id ?? remoteId,
      remoteId,
      synced: true,
      dirty: false,
    });
  }

  const next: EntriesByDate = {};
  for (const entry of merged) {
    if (!entry.dateISO) continue;
    const list = next[entry.dateISO] ?? [];
    list.push(entry);
    next[entry.dateISO] = list;
  }
  return next;
}
