import AsyncStorage from "@react-native-async-storage/async-storage";

const LOCATIONS_KEY = "@WeatherDiary:savedLocations:v1";

/**
 * Load all saved locations from storage.
 * Returns an array of unique location strings, sorted alphabetically.
 */
export async function loadSavedLocations(): Promise<string[]> {
  const raw = await AsyncStorage.getItem(LOCATIONS_KEY);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as string[]) : [];
  } catch {
    return [];
  }
}

/**
 * Save locations to storage.
 * Automatically deduplicates and sorts locations.
 */
export async function saveLocations(locations: string[]): Promise<void> {
  // Remove empty strings, trim, deduplicate, and sort
  const cleaned = Array.from(
    new Set(locations.map((loc) => loc.trim()).filter((loc) => loc.length > 0))
  ).sort();
  await AsyncStorage.setItem(LOCATIONS_KEY, JSON.stringify(cleaned));
}

/**
 * Add a new location to the saved locations list.
 * Returns the updated list of locations.
 */
export async function addLocation(location: string): Promise<string[]> {
  const trimmed = location.trim();
  if (!trimmed) return await loadSavedLocations();

  const existing = await loadSavedLocations();
  if (existing.includes(trimmed)) return existing;

  const updated = [...existing, trimmed].sort();
  await saveLocations(updated);
  return updated;
}

/**
 * Remove a location from the saved locations list.
 * Returns the updated list of locations.
 */
export async function removeLocation(location: string): Promise<string[]> {
  const existing = await loadSavedLocations();
  const updated = existing.filter((loc) => loc !== location);
  await saveLocations(updated);
  return updated;
}
