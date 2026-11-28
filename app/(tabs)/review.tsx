import { useFocusEffect } from "@react-navigation/native";
import { ReactNode, useCallback, useEffect, useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { ActivityIndicator } from "react-native-paper";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import FilterMenu from "../../components/FilterMenu";
import ScreenBackground from "../../components/ScreenBackground";
import { seasonForDate, seasonForMonth } from "../../constants/seasonBackdrops";
import { useThemeColors } from "../../constants/ThemeColors";
import { useBackdrop } from "../../contexts/BackdropContext";
import { useAllWeatherEntries } from "../../hooks/useAllWeatherEntries";
import {
  BorderRadius,
  Shadows,
  Spacing,
  TabBarColors,
  Typography,
} from "../../styles/globalStyles";
import { FontFamilies } from "../../utils/fonts";
import {
  computeReviewStats,
  ConditionKey,
  filterEntriesByLocation,
  filterEntriesForPeriod,
  FINNISH_MONTHS,
  listLocations,
  ReadingHighlight,
  reviewYearRange,
  ReviewPeriod,
  SEASON_ORDER,
  SEASONS,
  SeasonId,
  Streak,
} from "../../utils/reviewStats";

const CONDITION_LABELS: Record<ConditionKey, string> = {
  sunny: "Aurinkoinen",
  overcast: "Puolipilvinen",
  cloudy: "Pilvinen",
  rainy: "Sateinen",
  snowy: "Luminen",
  windy: "Tuulee",
  foggy: "Sumua",
  thunderstorm: "Ukkosta",
};

function formatFiDate(iso: string): string {
  const [year, month, day] = iso.split("-").map((part) => Number(part));
  return new Date(year, month - 1, day).toLocaleDateString("fi-FI");
}

function formatRange(startISO: string, endISO: string): string {
  if (startISO === endISO) return formatFiDate(startISO);
  return `${formatFiDate(startISO)}–${formatFiDate(endISO)}`;
}

function formatTemp(value: number): string {
  const text = value.toLocaleString("fi-FI", {
    maximumFractionDigits: 1,
    minimumFractionDigits: Number.isInteger(value) ? 0 : 1,
  });
  return `${text}°`;
}

function daysLabel(count: number): string {
  return count === 1 ? "1 päivä" : `${count} päivää`;
}

function entriesLabel(count: number): string {
  return count === 1 ? "1 merkintä" : `${count} merkintää`;
}

function rainyDaysLabel(count: number): string {
  return count === 1 ? "1 sadepäivä" : `${count} sadepäivää`;
}

function periodCaption(
  year: number,
  period: ReviewPeriod,
  location: string | null
): string {
  const base =
    period.kind === "year"
      ? `Koko vuosi ${year}`
      : period.kind === "month"
        ? `${FINNISH_MONTHS[period.month - 1]} ${year}`
        : `${SEASONS[period.season].label} ${year}`;
  return location ? `${base} · ${location}` : base;
}

function menuLabel(period: ReviewPeriod): string {
  if (period.kind === "month") return FINNISH_MONTHS[period.month - 1];
  if (period.kind === "season") return SEASONS[period.season].label;
  return "Kuukausi tai vuodenaika";
}

function HighlightCard({
  title,
  accent,
  children,
  fill,
}: {
  title: string;
  accent: string;
  children: ReactNode;
  fill?: boolean;
}) {
  const colors = useThemeColors();
  return (
    <View
      style={{
        flex: fill ? 1 : undefined,
        backgroundColor: colors.card,
        borderRadius: BorderRadius.lg,
        padding: Spacing.md,
        borderLeftWidth: 6,
        borderLeftColor: accent,
        ...Shadows.md,
      }}
    >
      <Text
        style={{
          ...Typography.labelMedium,
          color: colors.text,
          opacity: 0.7,
          fontFamily: FontFamilies.regular,
          marginBottom: Spacing.xs,
        }}
      >
        {title}
      </Text>
      {children}
    </View>
  );
}

function Body({ children }: { children: ReactNode }) {
  const colors = useThemeColors();
  return (
    <Text
      style={{
        ...Typography.bodyMedium,
        color: colors.text,
        fontFamily: FontFamilies.regular,
      }}
    >
      {children}
    </Text>
  );
}

function readingLines(reading: ReadingHighlight) {
  const time = new Date(reading.createdAt).toLocaleTimeString("fi-FI", {
    hour: "2-digit",
    minute: "2-digit",
  });
  return (
    <>
      <Body>
        {formatTemp(reading.temperature)} · {formatFiDate(reading.dateISO)}{" "}
        {time}
      </Body>
      {reading.location ? <Body>{reading.location}</Body> : null}
    </>
  );
}

function streakLines(streak: Streak | null, empty: string) {
  if (!streak) return <Body>{empty}</Body>;
  return (
    <Body>
      {daysLabel(streak.length)} · {formatRange(streak.startISO, streak.endISO)}
    </Body>
  );
}

export default function ReviewScreen() {
  const colors = useThemeColors();
  const { setSeason } = useBackdrop();
  const insets = useSafeAreaInsets();
  const { entries, isLoading, reload } = useAllWeatherEntries();
  const [year, setYear] = useState(() => new Date().getFullYear());
  const [period, setPeriod] = useState<ReviewPeriod>({ kind: "year" });
  const [location, setLocation] = useState<string | null>(null);

  const backdropSeason = useMemo(() => {
    if (period.kind === "season") return period.season;
    if (period.kind === "month") return seasonForMonth(period.month);
    return seasonForDate(new Date());
  }, [period]);

  useFocusEffect(
    useCallback(() => {
      setSeason(backdropSeason);
      reload();
    }, [backdropSeason, reload, setSeason])
  );

  const range = useMemo(() => reviewYearRange(entries), [entries]);

  useEffect(() => {
    setYear((current) =>
      Math.min(range.latest, Math.max(range.earliest, current))
    );
  }, [range.earliest, range.latest]);

  const periodEntries = useMemo(
    () => filterEntriesForPeriod(entries, year, period),
    [entries, year, period]
  );
  const locations = useMemo(
    () => listLocations(periodEntries),
    [periodEntries]
  );

  useEffect(() => {
    if (location && !locations.includes(location)) setLocation(null);
  }, [location, locations]);

  const filtered = useMemo(
    () => filterEntriesByLocation(periodEntries, location),
    [periodEntries, location]
  );
  const stats = useMemo(() => computeReviewStats(filtered), [filtered]);
  const wholeYear = period.kind === "year";
  const maxConditionDays = Math.max(
    1,
    ...stats.conditionDays.map((item) => item.days)
  );

  const chooseSeason = (season: SeasonId) => {
    setPeriod({ kind: "season", season });
  };

  const chooseMonth = (month: number) => {
    setPeriod({ kind: "month", month });
  };

  const accentFor = (key: ConditionKey) => {
    if (key === "sunny") return colors.sunny;
    if (key === "rainy") return colors.rainy;
    if (key === "snowy") return colors.snowy;
    if (key === "thunderstorm") return colors.stormy;
    return colors.cloudy;
  };

  const styles = useMemo(
    () =>
      StyleSheet.create({
        content: {
          paddingTop: insets.top + Spacing.md,
          paddingBottom: Spacing.xxl,
          paddingHorizontal: Spacing.md,
          gap: Spacing.md,
        },
        title: {
          ...Typography.headlineSmall,
          color: colors.onGradient,
          fontFamily: FontFamilies.regular,
          textAlign: "center",
        },
        caption: {
          ...Typography.bodyMedium,
          color: colors.onGradient,
          fontFamily: FontFamilies.regular,
          textAlign: "center",
          opacity: 0.85,
        },
        yearRow: {
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
        },
        yearButton: {
          width: 44,
          height: 44,
          alignItems: "center",
          justifyContent: "center",
        },
        yearButtonDisabled: {
          opacity: 0.25,
        },
        yearCaret: {
          ...Typography.headlineSmall,
          color: colors.onGradient,
          fontFamily: FontFamilies.regular,
        },
        yearLabel: {
          ...Typography.headlineSmall,
          color: colors.onGradient,
          fontFamily: FontFamilies.regular,
          minWidth: 88,
          textAlign: "center",
        },
        periodRow: {
          flexDirection: "row",
          gap: Spacing.sm,
          alignItems: "stretch",
        },
        chip: {
          flex: 1,
          minHeight: 48,
          borderRadius: BorderRadius.lg,
          borderWidth: 1,
          borderColor: "rgba(232, 238, 244, 0.35)",
          paddingHorizontal: Spacing.sm,
          paddingVertical: Spacing.sm,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          gap: Spacing.xs,
        },
        chipSelected: {
          backgroundColor: "rgba(143, 180, 184, 0.35)",
          borderColor: TabBarColors.active,
        },
        chipText: {
          ...Typography.labelMedium,
          color: colors.onGradient,
          fontFamily: FontFamilies.regular,
          textAlign: "center",
          flexShrink: 1,
        },
        menuAnchor: {
          flex: 1,
        },
        heroRow: {
          flexDirection: "row",
          gap: Spacing.sm,
        },
        metric: {
          flex: 1,
          backgroundColor: colors.card,
          borderRadius: BorderRadius.lg,
          padding: Spacing.sm,
          ...Shadows.sm,
        },
        metricValue: {
          ...Typography.titleLarge,
          color: colors.text,
          fontFamily: FontFamilies.regular,
        },
        metricLabel: {
          ...Typography.labelSmall,
          color: colors.text,
          opacity: 0.7,
          fontFamily: FontFamilies.regular,
        },
        pair: {
          flexDirection: "row",
          gap: Spacing.sm,
          alignItems: "stretch",
        },
        stack: {
          gap: Spacing.md,
        },
        empty: {
          ...Typography.bodyLarge,
          color: colors.onGradient,
          fontFamily: FontFamilies.regular,
          textAlign: "center",
          paddingVertical: Spacing.xl,
        },
        barRow: {
          flexDirection: "row",
          alignItems: "center",
          gap: Spacing.sm,
          marginTop: Spacing.xs,
        },
        barLabel: {
          ...Typography.bodySmall,
          color: colors.text,
          fontFamily: FontFamilies.regular,
          width: 108,
        },
        barTrack: {
          flex: 1,
          height: 8,
          borderRadius: BorderRadius.round,
          backgroundColor: colors.border,
          overflow: "hidden",
        },
        barCount: {
          ...Typography.bodySmall,
          color: colors.text,
          fontFamily: FontFamilies.regular,
          width: 24,
          textAlign: "right",
        },
      }),
    [colors, insets.top]
  );

  return (
    <ScreenBackground season={backdropSeason}>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Katsaus</Text>

      <View style={styles.yearRow}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Edellinen vuosi"
          disabled={year <= range.earliest}
          onPress={() => setYear((current) => current - 1)}
          style={[
            styles.yearButton,
            year <= range.earliest && styles.yearButtonDisabled,
          ]}
        >
          <Text style={styles.yearCaret}>‹</Text>
        </Pressable>
        <Text style={styles.yearLabel}>{year}</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Seuraava vuosi"
          disabled={year >= range.latest}
          onPress={() => setYear((current) => current + 1)}
          style={[
            styles.yearButton,
            year >= range.latest && styles.yearButtonDisabled,
          ]}
        >
          <Text style={styles.yearCaret}>›</Text>
        </Pressable>
      </View>

      <View style={styles.periodRow}>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ selected: wholeYear }}
          onPress={() => setPeriod({ kind: "year" })}
          style={[styles.chip, wholeYear && styles.chipSelected]}
        >
          <Text style={styles.chipText}>Koko vuosi</Text>
        </Pressable>
        <View style={styles.menuAnchor}>
          <FilterMenu
            label={menuLabel(period)}
            accessibilityLabel={menuLabel(period)}
            selected={!wholeYear}
            items={[
              { key: "seasons", title: "Vuodenajat", disabled: true },
              ...SEASON_ORDER.map((season) => ({
                key: season,
                title: SEASONS[season].label,
                onPress: () => chooseSeason(season),
              })),
              { key: "months", title: "Kuukaudet", disabled: true },
              ...FINNISH_MONTHS.map((label, index) => ({
                key: label,
                title: label,
                onPress: () => chooseMonth(index + 1),
              })),
            ]}
          />
        </View>
      </View>

      {locations.length > 0 ? (
        <FilterMenu
          label={location ?? "Paikka"}
          accessibilityLabel={location ?? "Paikka"}
          selected={location !== null}
          items={[
            {
              key: "all",
              title: "Kaikki paikat",
              onPress: () => setLocation(null),
            },
            ...locations.map((name) => ({
              key: name,
              title: name,
              onPress: () => setLocation(name),
            })),
          ]}
        />
      ) : null}

      <Text style={styles.caption}>
        {periodCaption(year, period, location)}
      </Text>

      {isLoading && entries.length === 0 ? (
        <ActivityIndicator color={colors.onGradient} />
      ) : stats.entryCount === 0 ? (
        <Text style={styles.empty}>Ei merkintöjä tältä jaksolta.</Text>
      ) : (
        <View style={styles.stack}>
          <View style={styles.heroRow}>
            <View style={styles.metric}>
              <Text style={styles.metricValue}>{stats.loggedDays}</Text>
              <Text style={styles.metricLabel}>Kirjattuja päiviä</Text>
            </View>
            <View style={styles.metric}>
              <Text style={styles.metricValue}>
                {stats.meanTemperature === null
                  ? "—"
                  : formatTemp(stats.meanTemperature)}
              </Text>
              <Text style={styles.metricLabel}>Keskilämpötila</Text>
            </View>
            <View style={styles.metric}>
              <Text style={styles.metricValue}>{stats.entryCount}</Text>
              <Text style={styles.metricLabel}>Merkintöjä</Text>
            </View>
          </View>

          <View style={styles.pair}>
            <HighlightCard title="Kylmin hetki" accent={colors.rainy} fill>
              {stats.coldest ? readingLines(stats.coldest) : <Body>—</Body>}
            </HighlightCard>
            <HighlightCard title="Lämpimin hetki" accent={colors.sunny} fill>
              {stats.hottest ? readingLines(stats.hottest) : <Body>—</Body>}
            </HighlightCard>
          </View>

          <View style={styles.pair}>
            <HighlightCard title="Pisin helleputki" accent={colors.sunny} fill>
              {streakLines(stats.hotStreak, "Ei hellepäiviä")}
            </HighlightCard>
            <HighlightCard title="Pisin pakkasputki" accent={colors.rainy} fill>
              {streakLines(stats.frostStreak, "Ei pakkaspäiviä")}
            </HighlightCard>
          </View>

          <HighlightCard title="Sade" accent={colors.rainy}>
            {wholeYear && stats.rainiestMonth ? (
              <Body>
                Eniten: {FINNISH_MONTHS[stats.rainiestMonth.month - 1]},{" "}
                {rainyDaysLabel(stats.rainiestMonth.days)}
              </Body>
            ) : null}
            <Body>
              {stats.rainyDays === 0
                ? "Ei sadepäiviä"
                : `Yhteensä ${rainyDaysLabel(stats.rainyDays)}`}
            </Body>
            {stats.rainyStreak ? (
              <Body>
                Pisin jakso {daysLabel(stats.rainyStreak.length)} ·{" "}
                {formatRange(
                  stats.rainyStreak.startISO,
                  stats.rainyStreak.endISO
                )}
              </Body>
            ) : null}
          </HighlightCard>

          <HighlightCard title="Lumi" accent={colors.info}>
            {stats.snowDays === 0 ? (
              <Body>Ei lumipäiviä</Body>
            ) : (
              <>
                <Body>{daysLabel(stats.snowDays)}</Body>
                {stats.firstSnowISO && stats.lastSnowISO ? (
                  <Body>
                    {stats.firstSnowISO === stats.lastSnowISO
                      ? formatFiDate(stats.firstSnowISO)
                      : `Ensimmäinen ${formatFiDate(stats.firstSnowISO)} · viimeinen ${formatFiDate(stats.lastSnowISO)}`}
                  </Body>
                ) : null}
              </>
            )}
          </HighlightCard>

          <HighlightCard title="Ukkonen" accent={colors.stormy}>
            <Body>
              {stats.thunderDays === 0
                ? "Ei ukkospäiviä"
                : daysLabel(stats.thunderDays)}
            </Body>
          </HighlightCard>

          {stats.biggestSwing ? (
            <HighlightCard
              title="Suurin vuorokausivaihtelu"
              accent={colors.warning}
            >
              <Body>
                {formatTemp(stats.biggestSwing.swing)} ·{" "}
                {formatFiDate(stats.biggestSwing.dateISO)}
              </Body>
            </HighlightCard>
          ) : null}

          {stats.topLocation ? (
            <HighlightCard title="Usein kirjattu paikka" accent={colors.cloudy}>
              <Body>
                {stats.topLocation.name} · {entriesLabel(stats.topLocation.count)}
              </Body>
            </HighlightCard>
          ) : null}

          <HighlightCard title="Sään luonne" accent={colors.cloudy}>
            {stats.conditionDays.map((item) => (
              <View key={item.key} style={styles.barRow}>
                <Text style={styles.barLabel}>{CONDITION_LABELS[item.key]}</Text>
                <View style={styles.barTrack}>
                  <View
                    style={{
                      width: `${(item.days / maxConditionDays) * 100}%`,
                      height: "100%",
                      borderRadius: BorderRadius.round,
                      backgroundColor: accentFor(item.key),
                    }}
                  />
                </View>
                <Text style={styles.barCount}>{item.days}</Text>
              </View>
            ))}
          </HighlightCard>
        </View>
      )}
      </ScrollView>
    </ScreenBackground>
  );
}
