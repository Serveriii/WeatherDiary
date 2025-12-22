import { Ionicons } from "@expo/vector-icons";
import { Timestamp } from "firebase/firestore";
import { useEffect, useMemo, useState } from "react";
import {
  Keyboard,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TouchableWithoutFeedback,
  View,
} from "react-native";
import { ActivityIndicator } from "react-native-paper";
import { WeatherEntryType } from "../constants/ObjectTypes";
import { useThemeColors } from "../constants/ThemeColors";
import { useLocations } from "../hooks/useLocations";
import {
  BorderRadius,
  Shadows,
  Spacing,
  Typography,
} from "../styles/globalStyles";
import { getReadableOnColor } from "../utils/color";
import { FontFamilies } from "../utils/fonts";
import LocationInput from "./LocationInput";

interface WeatherEntryFormProps {
  selectedDate?: string | null; // YYYY-MM-DD
  onSave?: (entries: WeatherEntryType[]) => void | Promise<void>;
  onCancel?: () => void;
  isSaving?: boolean;
  /**
   * Prefill the form for editing.
   */
  initialEntries?: EntryFormData[];
  /**
   * Disable the "add another entry" flow (useful for editing a single entry).
   */
  allowAddAnother?: boolean;
  /**
   * Button label override.
   */
  submitLabel?: string;
  /**
   * Used for showing/saving a stable time when editing.
   */
  timeMs?: number;
}

export interface EntryFormData {
  temperature: string;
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

const WEATHER_CONDITIONS = [
  { key: "sunny", label: "Aurinkoinen", icon: "sunny" },
  { key: "overcast", label: "Puolipilvinen", icon: "partly-sunny" },
  { key: "cloudy", label: "Pilvinen", icon: "cloudy" },
  { key: "rainy", label: "Sateinen", icon: "rainy" },
  { key: "snowy", label: "Luminen", icon: "snow" },
  { key: "windy", label: "Tuulee", icon: "leaf" },
  { key: "foggy", label: "Sumua", icon: "cloudy-outline" },
  { key: "thunderstorm", label: "Ukkosta", icon: "thunderstorm" },
] as const;

export default function WeatherEntryForm({
  selectedDate = null,
  onSave,
  onCancel,
  isSaving = false,
  initialEntries,
  allowAddAnother = true,
  submitLabel = "Tallenna",
  timeMs,
}: WeatherEntryFormProps) {
  const colors = useThemeColors();
  const { addLocation } = useLocations();

  const emptyEntry: EntryFormData = useMemo(
    () => ({
      temperature: "",
      description: "",
      location: "",
      sunny: false,
      overcast: false,
      cloudy: false,
      rainy: false,
      snowy: false,
      windy: false,
      foggy: false,
      thunderstorm: false,
    }),
    []
  );

  const [entries, setEntries] = useState<EntryFormData[]>(
    initialEntries && initialEntries.length > 0 ? initialEntries : [emptyEntry]
  );

  useEffect(() => {
    if (initialEntries && initialEntries.length > 0) {
      setEntries(initialEntries);
    } else {
      setEntries([emptyEntry]);
    }
  }, [initialEntries, emptyEntry]);

  const updateEntry = (
    index: number,
    field: keyof EntryFormData,
    value: string | boolean
  ) => {
    setEntries((prevEntries) => {
      const newEntries = [...prevEntries];
      newEntries[index] = { ...newEntries[index], [field]: value };
      return newEntries;
    });
  };

  const addEntry = () => {
    if (!allowAddAnother) return;
    setEntries([
      ...entries,
      {
        temperature: "",
        description: "",
        location: "",
        sunny: false,
        overcast: false,
        cloudy: false,
        rainy: false,
        snowy: false,
        windy: false,
        foggy: false,
        thunderstorm: false,
      },
    ]);
  };

  const removeEntry = (index: number) => {
    if (entries.length > 1) {
      const newEntries = entries.filter((_, i) => i !== index);
      setEntries(newEntries);
    }
  };

  const handleSave = async () => {
    const now = new Date();
    const effectiveTime = timeMs ? new Date(timeMs) : now;
    const parseISOToLocalDateStart = (iso: string): Date => {
      const [y, m, d] = iso.split("-").map((x) => Number(x));
      return new Date(y, m - 1, d);
    };

    const dateTimestamp = Timestamp.fromDate(
      selectedDate
        ? parseISOToLocalDateStart(selectedDate)
        : new Date(now.getFullYear(), now.getMonth(), now.getDate())
    );
    const timeTimestamp = Timestamp.fromDate(effectiveTime);

    const weatherEntries: WeatherEntryType[] = entries
      .filter(
        (entry) =>
          entry.temperature.trim() !== "" ||
          entry.description.trim() !== "" ||
          entry.location.trim() !== "" ||
          entry.sunny ||
          entry.overcast ||
          entry.cloudy ||
          entry.rainy ||
          entry.snowy ||
          entry.windy ||
          entry.foggy ||
          entry.thunderstorm
      )
      .map((entry) => ({
        id: undefined,
        date: dateTimestamp,
        time: timeTimestamp,
        temperature: parseFloat(entry.temperature) || 0,
        description: entry.description.trim(),
        location: entry.location.trim(),
        sunny: entry.sunny,
        overcast: entry.overcast,
        cloudy: entry.cloudy,
        rainy: entry.rainy,
        snowy: entry.snowy,
        windy: entry.windy,
        foggy: entry.foggy,
        thunderstorm: entry.thunderstorm,
      }));

    if (weatherEntries.length > 0 && onSave) {
      try {
        // Save new locations to the saved locations list
        const uniqueLocations = new Set<string>();
        entries.forEach((entry) => {
          const trimmed = entry.location.trim();
          if (trimmed) {
            uniqueLocations.add(trimmed);
          }
        });

        // Add all new locations (addLocation handles deduplication)
        for (const location of uniqueLocations) {
          await addLocation(location);
        }

        await onSave(weatherEntries);
        // Reset form after save
        setEntries([emptyEntry]);
      } catch (e) {
        console.warn("Save failed:", e);
      }
    }
  };

  const styles = StyleSheet.create({
    container: {
      backgroundColor: "transparent",
    },
    scrollContent: {
      padding: Spacing.md,
    },
    entryContainer: {
      backgroundColor: colors.card,
      borderRadius: BorderRadius.lg,
      padding: Spacing.md,
      marginBottom: Spacing.lg,
      ...Shadows.md,
    },
    entryHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: Spacing.md,
    },
    entryHeaderRight: {
      flexDirection: "row",
      alignItems: "center",
      gap: Spacing.sm,
    },
    entryTitle: {
      ...Typography.titleMedium,
      color: colors.text,
      fontFamily: FontFamilies.regular,
    },
    removeButton: {
      padding: Spacing.xs,
    },
    label: {
      ...Typography.labelLarge,
      color: colors.text,
      fontFamily: FontFamilies.regular,
      marginBottom: Spacing.xs,
      marginTop: Spacing.sm,
    },
    input: {
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: BorderRadius.md,
      padding: Spacing.md,
      ...Typography.bodyLarge,
      color: colors.text,
      fontFamily: FontFamilies.regular,
    },
    textArea: {
      minHeight: 80,
      textAlignVertical: "top",
    },
    conditionsContainer: {
      flexDirection: "row",
      flexWrap: "wrap",
      marginTop: Spacing.sm,
      gap: Spacing.sm,
    },
    conditionButton: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: BorderRadius.md,
      paddingVertical: Spacing.sm,
      paddingHorizontal: Spacing.md,
    },
    conditionButtonActive: {
      // base active style; actual color is set per condition
      borderWidth: 1,
    },
    conditionButtonText: {
      ...Typography.bodyMedium,
      color: colors.text,
      fontFamily: FontFamilies.regular,
      marginLeft: Spacing.xs,
    },
    addButton: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.tint,
      borderRadius: BorderRadius.md,
      padding: Spacing.md,
      marginTop: Spacing.lg,
      ...Shadows.sm,
    },
    addButtonText: {
      ...Typography.labelLarge,
      color: colors.buttonText,
      fontFamily: FontFamilies.regular,
      marginLeft: Spacing.sm,
    },
    cancelButton: {
      alignItems: "center",
      justifyContent: "center",
      marginBottom: Spacing.lg,
      paddingVertical: Spacing.sm,
    },
    cancelButtonText: {
      ...Typography.bodyMedium,
      color: colors.text,
      opacity: 0.9,
      fontFamily: FontFamilies.regular,
      textDecorationLine: "underline",
    },
    saveButton: {
      backgroundColor: colors.tint,
      borderRadius: BorderRadius.md,
      paddingVertical: Spacing.md,
      paddingHorizontal: Spacing.xl,
      alignItems: "center",
      justifyContent: "center",
      marginBottom: Spacing.md,
      ...Shadows.md,
    },
    saveButtonText: {
      ...Typography.labelLarge,
      color: colors.buttonText,
      fontFamily: FontFamilies.regular,
    },
    timeInfo: {
      ...Typography.bodyLarge,
      color: colors.text,
      opacity: 0.8,
      fontFamily: FontFamilies.regular,
    },
  });

  const formatTime = () => {
    const t = timeMs ? new Date(timeMs) : new Date();
    return t.toLocaleTimeString("fi-FI", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
      <View style={styles.container}>
        <View style={styles.scrollContent}>
          {entries.map((entry, index) => (
            <View key={`entry-${index}`} style={styles.entryContainer}>
              <View style={styles.entryHeader}>
                <Text style={styles.entryTitle}>
                  Merkintä {index + 1}{" "}
                  {entries.length > 1 && `(${index + 1}/${entries.length})`}
                </Text>
                <View style={styles.entryHeaderRight}>
                  {index === 0 && (
                    <Text style={styles.timeInfo}>Aika: {formatTime()}</Text>
                  )}
                  {entries.length > 1 && allowAddAnother && (
                    <Pressable
                      onPress={() => removeEntry(index)}
                      style={styles.removeButton}
                    >
                      <Ionicons
                        name="close-circle"
                        size={24}
                        color={colors.error}
                      />
                    </Pressable>
                  )}
                </View>
              </View>

              {/* Temperature */}
              <Text style={styles.label}>Lämpötila (°C)</Text>
              <TextInput
                style={styles.input}
                value={entry.temperature}
                onChangeText={(text) => updateEntry(index, "temperature", text)}
                placeholder="Kylymä vai kuuma?"
                placeholderTextColor={colors.text + "80"}
                keyboardType="decimal-pad"
              />

              {/* Description */}
              <Text style={styles.label}>Kuvaus</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                value={entry.description}
                onChangeText={(text) => updateEntry(index, "description", text)}
                placeholder="Millainen sää on?"
                placeholderTextColor={colors.text + "80"}
                multiline
                numberOfLines={4}
              />

              {/* Location */}
              <Text style={styles.label}>Sijainti</Text>
              <LocationInput
                value={entry.location}
                onChangeText={(text) => updateEntry(index, "location", text)}
                placeholder="Esim. Koti, Mökki, Möttönen"
              />

              {/* Weather Conditions */}
              <Text style={styles.label}>Säätila</Text>
              <View style={styles.conditionsContainer}>
                {WEATHER_CONDITIONS.map((condition) => {
                  const conditionKey = condition.key as keyof EntryFormData;
                  const isActive = Boolean(entry[conditionKey]);

                  const activeBackground =
                    condition.key === "sunny"
                      ? colors.sunny
                      : condition.key === "rainy"
                      ? colors.rainy
                      : condition.key === "snowy"
                      ? colors.snowy
                      : condition.key === "thunderstorm"
                      ? colors.stormy
                      : // overcast / cloudy / foggy / windy
                        colors.cloudy;

                  const activeForeground = getReadableOnColor(activeBackground);

                  return (
                    <Pressable
                      key={`${index}-${condition.key}`}
                      onPress={() => {
                        const newValue = !isActive;
                        updateEntry(index, conditionKey, newValue);
                      }}
                      style={[
                        styles.conditionButton,
                        isActive && styles.conditionButtonActive,
                        isActive && {
                          backgroundColor: activeBackground,
                          borderColor: activeBackground,
                        },
                      ]}
                    >
                      <Ionicons
                        name={condition.icon as any}
                        size={18}
                        color={isActive ? activeForeground : colors.text}
                      />
                      <Text
                        style={[
                          styles.conditionButtonText,
                          isActive && { color: activeForeground },
                        ]}
                      >
                        {condition.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          ))}

          {/* Save Button */}
          <Pressable
            onPress={handleSave}
            style={[styles.saveButton, isSaving && { opacity: 0.7 }]}
            disabled={isSaving}
          >
            {isSaving ? (
              <ActivityIndicator color={colors.buttonText} />
            ) : (
              <Text style={styles.saveButtonText}>{submitLabel}</Text>
            )}
          </Pressable>

          {/* Add Entry Button */}
          {allowAddAnother ? (
            <Pressable
              onPress={addEntry}
              style={styles.addButton}
              disabled={isSaving}
            >
              <Ionicons name="add-circle" size={24} color={colors.buttonText} />
              <Text style={styles.addButtonText}>Lisää toinen merkintä</Text>
            </Pressable>
          ) : null}

          {onCancel ? (
            <Pressable
              onPress={onCancel}
              style={styles.cancelButton}
              disabled={isSaving}
            >
              <Text style={styles.cancelButtonText}>Sulje</Text>
            </Pressable>
          ) : null}
        </View>
      </View>
    </TouchableWithoutFeedback>
  );
}
