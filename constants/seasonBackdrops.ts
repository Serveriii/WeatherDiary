import { SEASONS, SeasonId } from "../utils/reviewStats";

/** Seasonal gradients. Lighter than the old dusk slate, still dark enough for white type. */
export const SEASON_BACKDROPS: Record<
  SeasonId,
  { start: string; end: string }
> = {
  talvi: { start: "#4C5E86", end: "#34405C" },
  kevat: { start: "#4A6B60", end: "#345248" },
  kesa: { start: "#356878", end: "#244E58" },
  syksy: { start: "#6B5346", end: "#4A382F" },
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
