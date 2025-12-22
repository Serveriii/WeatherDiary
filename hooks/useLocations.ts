import { useEffect, useState } from "react";
import {
  addLocation,
  loadSavedLocations,
  removeLocation,
} from "../utils/locationsStorage";

/**
 * Hook to manage saved locations.
 * Provides state and functions to add/remove locations.
 */
export function useLocations() {
  const [locations, setLocations] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Load locations on mount
  useEffect(() => {
    loadSavedLocations()
      .then((loaded) => {
        setLocations(loaded);
        setIsLoading(false);
      })
      .catch((e) => {
        console.warn("Failed to load locations:", e);
        setIsLoading(false);
      });
  }, []);

  const addNewLocation = async (location: string) => {
    const updated = await addLocation(location);
    setLocations(updated);
    return updated;
  };

  const deleteLocation = async (location: string) => {
    const updated = await removeLocation(location);
    setLocations(updated);
    return updated;
  };

  return {
    locations,
    isLoading,
    addLocation: addNewLocation,
    removeLocation: deleteLocation,
    refreshLocations: async () => {
      const loaded = await loadSavedLocations();
      setLocations(loaded);
    },
  };
}
