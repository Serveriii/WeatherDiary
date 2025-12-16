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