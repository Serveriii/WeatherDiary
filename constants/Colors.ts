/**
 * Color palette for the Weather Diary app.
 * Colors are defined for both light and dark modes with weather-themed tones.
 */

const tintColorLight = "#2196F3"; // Sky blue
const tintColorDark = "#64B5F6"; // Light blue

export const Colors = {
  light: {
    text: "#1A1A1A",
    background: "#FFFFFF",
    surface: "#F5F5F5",
    tint: tintColorLight,
    icon: tintColorLight,
    tabIconDefault: "#9E9E9E",
    tabIconSelected: tintColorLight,
    button: "#2196F3",
    buttonText: "#FFFFFF",
    border: "#E0E0E0",
    card: "#FFFFFF",
    cardShadow: "rgba(0, 0, 0, 0.1)",
    // Weather-specific colors
    sunny: "#FFC107",
    cloudy: "#9E9E9E",
    rainy: "#2196F3",
    snowy: "#E3F2FD",
    stormy: "#424242",
    // Status colors
    success: "#4CAF50",
    warning: "#FF9800",
    error: "#F44336",
    info: "#2196F3",
  },
  dark: {
    text: "#FFFFFF",
    background: "#151B32FF",
    surface: "#1E1E1E",
    tint: tintColorDark,
    icon: tintColorDark,
    tabIconDefault: "#757575",
    tabIconSelected: tintColorDark,
    button: "#64B5F6",
    buttonText: "#FFFFFF",
    border: "#424242",
    card: "#1E1E1E",
    cardShadow: "rgba(0, 0, 0, 0.3)",
    // Weather-specific colors
    sunny: "#FFD54F",
    cloudy: "#BDBDBD",
    rainy: "#64B5F6",
    snowy: "#90CAF9",
    stormy: "#616161",
    // Status colors
    success: "#66BB6A",
    warning: "#FFA726",
    error: "#EF5350",
    info: "#42A5F5",
  },
};
