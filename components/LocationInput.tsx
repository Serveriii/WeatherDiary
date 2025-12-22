import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import {
  Alert,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useThemeColors } from "../constants/ThemeColors";
import { useLocations } from "../hooks/useLocations";
import { BorderRadius, Spacing, Typography } from "../styles/globalStyles";
import { getReadableOnColor } from "../utils/color";
import { FontFamilies } from "../utils/fonts";

interface LocationInputProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  style?: any;
}

export default function LocationInput({
  value,
  onChangeText,
  placeholder = "Esim. Koti, Mökki, Möttönen",
  style,
}: LocationInputProps) {
  const colors = useThemeColors();
  const { locations, removeLocation } = useLocations();
  const [isAddingNew, setIsAddingNew] = useState(false);

  // Show TextInput if no locations saved or if user is adding new
  const showTextInput = locations.length === 0 || isAddingNew;

  const handleSelectLocation = (location: string) => {
    // If clicking the same location, deselect it
    if (value === location) {
      onChangeText("");
    } else {
      onChangeText(location);
    }
    setIsAddingNew(false);
  };

  const handleAddNew = () => {
    setIsAddingNew(true);
    onChangeText(""); // Clear selection when adding new
  };

  const handleTextInputBlur = () => {
    // If user typed something, keep it
    // If empty and locations exist, switch back to chips mode
    if (value.trim() === "" && locations.length > 0) {
      setIsAddingNew(false);
    }
  };

  const handleTextInputSubmit = () => {
    // When user submits (presses enter/done), exit add mode if locations exist
    if (locations.length > 0 && value.trim() !== "") {
      setIsAddingNew(false);
    }
  };

  const handleLongPress = (location: string) => {
    // Show confirmation dialog before removing
    Alert.alert(
      "Poista sijainti?",
      `Haluatko varmasti poistaa sijainnin "${location}"?`,
      [
        { text: "Peruuta", style: "cancel" },
        {
          text: "Poista",
          style: "destructive",
          onPress: async () => {
            await removeLocation(location);
            // If the removed location was selected, clear the selection
            if (value === location) {
              onChangeText("");
            }
          },
        },
      ]
    );
  };

  const styles = StyleSheet.create({
    container: {
      position: "relative",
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
    chipsContainer: {
      flexDirection: "row",
      flexWrap: "wrap",
      marginTop: Spacing.sm,
      gap: Spacing.sm,
    },
    locationChip: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: BorderRadius.md,
      paddingVertical: Spacing.sm,
      paddingHorizontal: Spacing.md,
    },
    locationChipActive: {
      backgroundColor: colors.info,
      borderColor: colors.info,
    },
    locationChipText: {
      ...Typography.bodyMedium,
      color: colors.text,
      fontFamily: FontFamilies.regular,
    },
    locationChipTextActive: {
      color: getReadableOnColor(colors.info),
    },
    addNewButton: {
      flexDirection: "row",
      alignItems: "center",
      marginTop: Spacing.sm,
      paddingVertical: Spacing.xs,
    },
    addNewButtonText: {
      ...Typography.bodySmall,
      color: colors.info,
      fontFamily: FontFamilies.regular,
      marginLeft: Spacing.xs,
    },
  });

  if (showTextInput) {
    return (
      <View style={[styles.container, style]}>
        <TextInput
          style={styles.input}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={colors.text + "80"}
          onBlur={handleTextInputBlur}
          onSubmitEditing={handleTextInputSubmit}
          autoFocus={isAddingNew}
          returnKeyType="done"
        />
        {isAddingNew && locations.length > 0 && (
          <Pressable
            onPress={() => {
              setIsAddingNew(false);
              onChangeText("");
            }}
            style={{
              position: "absolute",
              right: Spacing.sm,
              top: "50%",
              transform: [{ translateY: -12 }],
            }}
          >
            <Ionicons name="close-circle" size={20} color={colors.text} />
          </Pressable>
        )}
      </View>
    );
  }

  // Show chips when locations exist
  return (
    <View style={[styles.container, style]}>
      <View style={styles.chipsContainer}>
        {locations.map((location) => {
          const isActive = value === location;
          return (
            <Pressable
              key={location}
              onPress={() => handleSelectLocation(location)}
              onLongPress={() => handleLongPress(location)}
              delayLongPress={1000}
              style={[
                styles.locationChip,
                isActive && styles.locationChipActive,
              ]}
            >
              <Text
                style={[
                  styles.locationChipText,
                  isActive && styles.locationChipTextActive,
                ]}
              >
                {location}
              </Text>
            </Pressable>
          );
        })}
      </View>
      <Pressable onPress={handleAddNew} style={styles.addNewButton}>
        <Ionicons name="add-circle" size={18} color={colors.info} />
        <Text style={styles.addNewButtonText}>Lisää uusi sijainti</Text>
      </Pressable>
    </View>
  );
}
