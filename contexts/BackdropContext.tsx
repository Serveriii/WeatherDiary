import {
  createContext,
  ReactNode,
  useContext,
  useMemo,
  useState,
} from "react";
import {
  SEASON_BACKDROPS,
  seasonForDate,
} from "../constants/seasonBackdrops";
import { SeasonId } from "../utils/reviewStats";

interface BackdropContextType {
  season: SeasonId;
  setSeason: (season: SeasonId) => void;
  gradient: { start: string; end: string };
}

const BackdropContext = createContext<BackdropContextType | undefined>(
  undefined
);

export function BackdropProvider({ children }: { children: ReactNode }) {
  const [season, setSeason] = useState<SeasonId>(() => seasonForDate(new Date()));
  const gradient = SEASON_BACKDROPS[season];

  const value = useMemo(
    () => ({ season, setSeason, gradient }),
    [season, gradient]
  );

  return (
    <BackdropContext.Provider value={value}>{children}</BackdropContext.Provider>
  );
}

export function useBackdrop() {
  const context = useContext(BackdropContext);
  if (context === undefined) {
    throw new Error("useBackdrop must be used within a BackdropProvider");
  }
  return context;
}
