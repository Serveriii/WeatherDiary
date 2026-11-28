import { SEASONS, SeasonId } from "../utils/reviewStats";

/** Seasonal gradients. Lighter than the old dusk slate, still dark enough for white type. */
export const SEASON_BACKDROPS: Record<SeasonId, { start: string; end: string }> = {
  talvi: { start: "#5B7087", end: "#324152" },
  kevat: { start: "#8A7B26", end: "#3B6B38" },
  kesa: { start: "#1E6B33", end: "#1B567D" },
  syksy: { start: "#A84E14", end: "#4F230F" },
};

export function seasonForMonth(month: number): SeasonId {
  const match = (Object.keys(SEASONS) as SeasonId[]).find((id) =>
    (SEASONS[id].months as readonly number[]).includes(month)
  );
  return match ?? "talvi";
}

export function seasonForDate(date: Date): SeasonId {
  return seasonForMonth(date.getMonth() + 1);
}
