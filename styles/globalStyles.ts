import { FontFamilies } from "@/utils/fonts";
import { StyleSheet, TextStyle, ViewStyle } from "react-native";
import { useThemeColors } from "../constants/ThemeColors";

export const TabBarColors = {
  active: "#FFFFFF",
  inactive: "rgba(247, 251, 255, 0.68)",
  border: "rgba(247, 251, 255, 0.16)",
} as const;

/**
 * Global styles for the Weather Diary app.
 * These styles provide consistent spacing, typography, and layout patterns.
 */

// Typography scale
export const Typography = {
  // Display
  displayLarge: {
    fontSize: 57,
    lineHeight: 64,
    fontWeight: "400" as const,
    letterSpacing: -0.25,
  },
  displayMedium: {
    fontSize: 45,
    lineHeight: 52,
    fontWeight: "400" as const,
    letterSpacing: 0,
  },
  displaySmall: {
    fontSize: 36,
    lineHeight: 44,
    fontWeight: "400" as const,
    letterSpacing: 0,
  },
  // Headline
  headlineLarge: {
    fontSize: 32,
    lineHeight: 40,
    fontWeight: "400" as const,
    letterSpacing: 0,
  },
  headlineMedium: {
    fontSize: 28,
    lineHeight: 36,
    fontWeight: "400" as const,
    letterSpacing: 0,
  },
  headlineSmall: {
    fontSize: 24,
    lineHeight: 32,
    fontWeight: "400" as const,
    letterSpacing: 0,
  },
  // Title
  titleLarge: {
    fontSize: 22,
    lineHeight: 28,
    fontWeight: "500" as const,
    letterSpacing: 0,
  },
  titleMedium: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: "500" as const,
    letterSpacing: 0.15,
  },
  titleSmall: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: "500" as const,
    letterSpacing: 0.1,
  },
  // Body
  bodyLarge: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: "400" as const,
    letterSpacing: 0.5,
  },
  bodyMedium: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: "400" as const,
    letterSpacing: 0.25,
  },
  bodySmall: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: "400" as const,
    letterSpacing: 0.4,
  },
  // Label
  labelLarge: {
    fontSize: 16,
    lineHeight: 20,
    fontWeight: "500" as const,
    letterSpacing: 0.1,
  },
  labelMedium: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: "500" as const,
    letterSpacing: 0.5,
  },
  labelSmall: {
    fontSize: 11,
    lineHeight: 16,
    fontWeight: "500" as const,
    letterSpacing: 0.5,
  },
};

// Spacing scale (8px base unit)
export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
  xxxl: 64,
};

// Border radius scale
export const BorderRadius = {
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  xxl: 24,
  round: 9999,
};

// Shadow presets
export const Shadows = {
  sm: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.18,
    shadowRadius: 1.0,
    elevation: 1,
  },
  md: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.23,
    shadowRadius: 2.62,
    elevation: 4,
  },
  lg: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4.65,
    elevation: 8,
  },
  xl: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.37,
    shadowRadius: 6.27,
    elevation: 12,
  },
};

/**
 * Hook to get themed global styles
 */
export const useGlobalStyles = () => {
  const colors = useThemeColors();

  return StyleSheet.create({
    // Container styles
    container: {
      flex: 1,
      backgroundColor: "transparent",
      paddingVertical: Spacing.xxl,
      paddingHorizontal: Spacing.sm,
    } as ViewStyle,
    safeContainer: {
      flex: 1,
      backgroundColor: "transparent",
    } as ViewStyle,
    contentContainer: {
      padding: Spacing.md,
    } as ViewStyle,
    centeredContainer: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      backgroundColor: "transparent",
    } as ViewStyle,

    // Card styles
    card: {
      backgroundColor: colors.card,
      borderRadius: BorderRadius.lg,
      padding: Spacing.md,
      marginVertical: Spacing.sm,
      ...Shadows.md,
    } as ViewStyle,
    cardFlat: {
      backgroundColor: colors.card,
      borderRadius: BorderRadius.lg,
      padding: Spacing.md,
      marginVertical: Spacing.sm,
    } as ViewStyle,

    // Text styles
    text: {
      ...Typography.bodyMedium,
      color: colors.text,
      fontFamily: FontFamilies.regular,
    } as TextStyle,
    heading: {
      ...Typography.headlineMedium,
      color: colors.text,
      fontFamily: FontFamilies.regular,
    } as TextStyle,
    subheading: {
      ...Typography.titleLarge,
      color: colors.text,
      fontFamily: FontFamilies.regular,
    } as TextStyle,
    caption: {
      ...Typography.bodySmall,
      color: colors.text,
      fontFamily: FontFamilies.regular,
    } as TextStyle,
    label: {
      ...Typography.labelMedium,
      color: colors.text,
      fontFamily: FontFamilies.regular,
    } as TextStyle,

    // Button styles
    button: {
      backgroundColor: colors.button,
      borderRadius: BorderRadius.md,
      paddingVertical: Spacing.md,
      paddingHorizontal: Spacing.lg,
      alignItems: "center",
      justifyContent: "center",
      ...Shadows.sm,
    } as ViewStyle,
    buttonText: {
      ...Typography.labelLarge,
      color: colors.buttonText,
    } as TextStyle,
    buttonOutline: {
      backgroundColor: "transparent",
      borderWidth: 1,
      borderColor: colors.button,
      borderRadius: BorderRadius.md,
      paddingVertical: Spacing.md,
      paddingHorizontal: Spacing.lg,
      alignItems: "center",
      justifyContent: "center",
    } as ViewStyle,
    buttonOutlineText: {
      ...Typography.labelLarge,
      color: colors.button,
    } as TextStyle,

    // Input styles
    input: {
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: BorderRadius.md,
      padding: Spacing.md,
      ...Typography.bodyMedium,
      color: colors.text,
    } as TextStyle & ViewStyle,
    inputFocused: {
      borderColor: colors.tint,
      borderWidth: 2,
    } as ViewStyle,

    // Divider
    divider: {
      height: 1,
      backgroundColor: colors.border,
      marginVertical: Spacing.md,
    } as ViewStyle,

    // Row/Column utilities
    row: {
      flexDirection: "row",
      alignItems: "center",
    } as ViewStyle,
    rowBetween: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
    } as ViewStyle,
    column: {
      flexDirection: "column",
    } as ViewStyle,
  });
};
