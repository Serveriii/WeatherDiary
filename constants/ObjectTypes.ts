import { Timestamp } from "firebase/firestore";

export interface WeatherEntryType {
  id: string | undefined;
  date: Timestamp;
  time: Timestamp;
  temperature: number;
  description: string;
  location: string;
  sunny: boolean;
  overcast: boolean;
  cloudy: boolean;
  rainy: boolean;
  snowy: boolean;
  windy: boolean;
  foggy: boolean;
  thunderstorm: boolean;
}

/**
 * Local/offline-friendly persisted entry (AsyncStorage).
 */
export interface LocalWeatherEntry {
  id: string; // local id (stable)
  remoteId?: string; // firestore doc id when synced
  synced: boolean;
  /**
   * True when a synced entry has local edits not yet pushed to Firestore.
   */
  dirty?: boolean;
  dateISO: string; // YYYY-MM-DD
  createdAt: number; // epoch ms
  temperature: number;
  description: string;
  location: string;
  sunny: boolean;
  overcast: boolean;
  cloudy: boolean;
  rainy: boolean;
  snowy: boolean;
  windy: boolean;
  foggy: boolean;
  thunderstorm: boolean;
}
