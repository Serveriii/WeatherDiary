import { Ionicons } from "@expo/vector-icons";
import { Timestamp } from "firebase/firestore";
import { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { WeatherEntryType } from "../constants/ObjectTypes";
import { useThemeColors } from "../constants/ThemeColors";
import {
  BorderRadius,
  Shadows,
  Spacing,
  Typography,
} from "../styles/globalStyles";
import { FontFamilies } from "../utils/fonts";

interface WeatherEntryFormProps {
  onSave?: (entries: WeatherEntryType[]) => void;
}

interface EntryFormData {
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

export default function WeatherEntryForm({ onSave }: WeatherEntryFormProps) {
  const colors = useThemeColors();
  const [entries, setEntries] = useState<EntryFormData[]>([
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

  const handleSave = () => {
    const now = new Date();
    const dateTimestamp = Timestamp.fromDate(
      new Date(now.getFullYear(), now.getMonth(), now.getDate())
    );
    const timeTimestamp = Timestamp.fromDate(now);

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
      onSave(weatherEntries);
      // Reset form after save
      setEntries([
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
    }
  };

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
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
    entryTitle: {
      ...Typography.titleMedium,
      color: colors.text,
      fontFamily: FontFamilies.regular,
    },
    removeButton: {
      padding: Spacing.xs,
    },
    label: {
      ...Typography.labelMedium,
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
      ...Typography.bodyMedium,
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
      backgroundColor: colors.tint,
      borderColor: colors.tint,
    },
    conditionButtonText: {
      ...Typography.labelSmall,
      color: colors.text,
      fontFamily: FontFamilies.regular,
      marginLeft: Spacing.xs,
    },
    conditionButtonTextActive: {
      color: colors.buttonText,
    },
    addButton: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.tint,
      borderRadius: BorderRadius.md,
      padding: Spacing.md,
      marginBottom: Spacing.lg,
      ...Shadows.sm,
    },
    addButtonText: {
      ...Typography.labelLarge,
      color: colors.buttonText,
      fontFamily: FontFamilies.regular,
      marginLeft: Spacing.sm,
    },
    saveButton: {
      backgroundColor: colors.button,
      borderRadius: BorderRadius.md,
      paddingVertical: Spacing.md,
      paddingHorizontal: Spacing.xl,
      alignItems: "center",
      justifyContent: "center",
      marginTop: Spacing.md,
      ...Shadows.md,
    },
    saveButtonText: {
      ...Typography.labelLarge,
      color: colors.buttonText,
      fontFamily: FontFamilies.regular,
    },
    timeInfo: {
      ...Typography.bodyMedium,
      color: colors.text,
      paddingLeft: Spacing.sm,
      opacity: 0.8,
      fontFamily: FontFamilies.regular,
      marginBottom: Spacing.sm,
    },
  });

  const formatTime = () => {
    const now = new Date();
    return now.toLocaleTimeString("fi-FI", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        keyboardShouldPersistTaps="always"
        style={styles.container}
        contentContainerStyle={styles.scrollContent}
      >
        <Text style={styles.timeInfo}>Aika: {formatTime()}</Text>

        {entries.map((entry, index) => (
          <View key={`entry-${index}`} style={styles.entryContainer}>
            <View style={styles.entryHeader}>
              <Text style={styles.entryTitle}>
                Merkintä {index + 1}{" "}
                {entries.length > 1 && `(${index + 1}/${entries.length})`}
              </Text>
              {entries.length > 1 && (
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
            <TextInput
              style={styles.input}
              value={entry.location}
              onChangeText={(text) => updateEntry(index, "location", text)}
              placeholder="Esim. Koti, Mökki, Möttönen"
              placeholderTextColor={colors.text + "80"}
            />

            {/* Weather Conditions */}
            <Text style={styles.label}>Säätila</Text>
            <View style={styles.conditionsContainer}>
              {WEATHER_CONDITIONS.map((condition) => {
                const conditionKey = condition.key as keyof EntryFormData;
                const isActive = Boolean(entry[conditionKey]);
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
                    ]}
                  >
                    <Ionicons
                      name={condition.icon as any}
                      size={18}
                      color={isActive ? colors.buttonText : colors.text}
                    />
                    <Text
                      style={[
                        styles.conditionButtonText,
                        isActive && styles.conditionButtonTextActive,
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

        {/* Add Entry Button */}
        <Pressable onPress={addEntry} style={styles.addButton}>
          <Ionicons name="add-circle" size={24} color={colors.buttonText} />
          <Text style={styles.addButtonText}>Lisää merkintä</Text>
        </Pressable>

        {/* Save Button */}
        <Pressable onPress={handleSave} style={styles.saveButton}>
          <Text style={styles.saveButtonText}>Tallenna</Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
