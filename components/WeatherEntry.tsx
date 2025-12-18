import { Ionicons } from "@expo/vector-icons";
import React, { useMemo } from "react";
import { Alert, Pressable, StyleSheet, Text, View } from "react-native";
import { LocalWeatherEntry } from "../constants/ObjectTypes";
import { useThemeColors } from "../constants/ThemeColors";
import {
  BorderRadius,
  Shadows,
  Spacing,
  Typography,
} from "../styles/globalStyles";
import { getReadableOnColor } from "../utils/color";
import { FontFamilies } from "../utils/fonts";

type WeatherEntryProps = {
  entry: LocalWeatherEntry;
  onDelete?: (entry: LocalWeatherEntry) => void;
  onEdit?: (entry: LocalWeatherEntry) => void;
};

type ConditionKey =
  | "sunny"
  | "overcast"
  | "cloudy"
  | "rainy"
  | "snowy"
  | "windy"
  | "foggy"
  | "thunderstorm";

const CONDITION_META: {
  key: ConditionKey;
  label: string;
  icon: string;
  colorKey: "sunny" | "cloudy" | "rainy" | "snowy" | "stormy";
}[] = [
  { key: "sunny", label: "Aurinkoinen", icon: "sunny", colorKey: "sunny" },
  {
    key: "overcast",
    label: "Puolipilvinen",
    icon: "partly-sunny",
    colorKey: "cloudy",
  },
  { key: "cloudy", label: "Pilvinen", icon: "cloudy", colorKey: "cloudy" },
  { key: "rainy", label: "Sateinen", icon: "rainy", colorKey: "rainy" },
  { key: "snowy", label: "Luminen", icon: "snow", colorKey: "snowy" },
  { key: "windy", label: "Tuulee", icon: "leaf", colorKey: "cloudy" },
  { key: "foggy", label: "Sumua", icon: "cloudy-outline", colorKey: "cloudy" },
  {
    key: "thunderstorm",
    label: "Ukkosta",
    icon: "thunderstorm",
    colorKey: "stormy",
  },
];

const formatTime = (ms: number) =>
  new Date(ms).toLocaleTimeString("fi-FI", {
    hour: "2-digit",
    minute: "2-digit",
  });

function WeatherEntry({ entry, onDelete, onEdit }: WeatherEntryProps) {
  const colors = useThemeColors();

  const colorByKey = {
    sunny: colors.sunny,
    cloudy: colors.cloudy,
    rainy: colors.rainy,
    snowy: colors.snowy,
    stormy: colors.stormy,
  } as const;

  const active = CONDITION_META.filter(({ key }) =>
    Boolean((entry as any)[key])
  );

  const primary =
    (entry.thunderstorm && colorByKey.stormy) ||
    (entry.rainy && colorByKey.rainy) ||
    (entry.snowy && colorByKey.snowy) ||
    (entry.sunny && colorByKey.sunny) ||
    ((entry.cloudy || entry.overcast || entry.foggy || entry.windy) &&
      colorByKey.cloudy) ||
    colors.tint;

  const styles = useMemo(
    () =>
      StyleSheet.create({
        card: {
          backgroundColor: colors.card,
          borderRadius: BorderRadius.lg,
          padding: Spacing.md,
          marginBottom: Spacing.md,
          borderLeftWidth: 6,
          borderLeftColor: primary,
          ...Shadows.md,
        },
        topRow: {
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "baseline",
          marginBottom: Spacing.sm,
        },
        topRight: {
          flexDirection: "row",
          alignItems: "center",
          gap: Spacing.sm,
        },
        actions: {
          flexDirection: "column",
          alignItems: "flex-end",
          gap: Spacing.md,
        },
        temp: {
          ...Typography.headlineSmall,
          color: colors.text,
          fontFamily: FontFamilies.regular,
        },
        time: {
          ...Typography.bodyMedium,
          color: colors.text,
          opacity: 0.8,
          fontFamily: FontFamilies.regular,
        },
        deleteButton: {
          padding: Spacing.xs,
          borderRadius: BorderRadius.round,
        },
        editButton: {
          padding: Spacing.xs,
          borderRadius: BorderRadius.round,
        },
        location: {
          ...Typography.titleMedium,
          color: colors.text,
          fontFamily: FontFamilies.regular,
          marginBottom: Spacing.xs,
        },
        description: {
          ...Typography.bodyMedium,
          color: colors.text,
          opacity: 0.95,
          fontFamily: FontFamilies.regular,
          marginBottom: Spacing.sm,
        },
        chipsRow: {
          flexDirection: "row",
          flexWrap: "wrap",
          gap: Spacing.sm,
        },
        chip: {
          flexDirection: "row",
          alignItems: "center",
          borderRadius: BorderRadius.md,
          paddingVertical: Spacing.xs,
          paddingHorizontal: Spacing.sm,
        },
        chipText: {
          ...Typography.bodySmall,
          fontFamily: FontFamilies.regular,
          marginLeft: Spacing.xs,
        },
        syncNote: {
          ...Typography.bodySmall,
          color: colors.text,
          opacity: 0.7,
          fontFamily: FontFamilies.regular,
          marginTop: Spacing.sm,
        },
      }),
    [colors, primary]
  );

  return (
    <View style={styles.card}>
      <View style={styles.topRow}>
        <Text style={styles.temp}>{entry.temperature}°C</Text>
        <View style={styles.topRight}>
          <Text style={styles.time}>{formatTime(entry.createdAt)}</Text>
          {onDelete || onEdit ? (
            <View style={styles.actions}>
              {onDelete ? (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Poista merkintä"
                  style={styles.deleteButton}
                  onPress={() => {
                    Alert.alert(
                      "Poista merkintä?",
                      "Haluatko varmasti poistaa tämän merkinnän? Tätä ei voi kumota.",
                      [
                        { text: "Peruuta", style: "cancel" },
                        {
                          text: "Poista",
                          style: "destructive",
                          onPress: () => onDelete(entry),
                        },
                      ]
                    );
                  }}
                >
                  <Ionicons
                    name="trash-outline"
                    size={22}
                    color={colors.error}
                  />
                </Pressable>
              ) : null}

              {onEdit ? (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Muokkaa merkintää"
                  style={styles.editButton}
                  onPress={() => onEdit(entry)}
                >
                  <Ionicons
                    name="pencil-outline"
                    size={22}
                    color={colors.text}
                  />
                </Pressable>
              ) : null}
            </View>
          ) : null}
        </View>
      </View>

      {entry.location ? (
        <Text style={styles.location}>{entry.location}</Text>
      ) : null}
      {entry.description ? (
        <Text style={styles.description}>{entry.description}</Text>
      ) : null}

      {active.length > 0 ? (
        <View style={styles.chipsRow}>
          {active.map((c) => {
            const bg = colorByKey[c.colorKey];
            const fg = getReadableOnColor(bg);
            return (
              <View key={c.key} style={[styles.chip, { backgroundColor: bg }]}>
                <Ionicons name={c.icon as any} size={16} color={fg} />
                <Text style={[styles.chipText, { color: fg }]}>{c.label}</Text>
              </View>
            );
          })}
        </View>
      ) : null}

      {!entry.synced || entry.dirty ? (
        <Text style={styles.syncNote}>
          {!entry.synced
            ? "Tallennettu – synkronoidaan."
            : "Muokattu – synkronoidaan."}
        </Text>
      ) : null}
    </View>
  );
}

export default React.memo(WeatherEntry);
