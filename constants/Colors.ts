/**
 * Color palette for the Weather Diary app.
 * Colors are defined for both light and dark modes with weather-themed tones.
 */

const tintColorLight = "#F3A321FF";
/** Light highlight used for buttons and accents on the dark seasonal backdrops. */
const tintColorDark = "#E7F0F4"; 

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
    onGradient: "#E8EEF4",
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
    background: "#252525FF",
    surface: "#1E1E1E",
    tint: tintColorDark,
    icon: tintColorDark,
    tabIconDefault: "#757575",
    tabIconSelected: tintColorDark,
    button: "#0E151A",
    buttonText: "#FFFFFF",
    border: "#424242",
    card: "#152028",
    cardShadow: "rgba(0, 0, 0, 0.3)",
    onGradient: "#F7FBFF",
    // Weather-specific colors
    sunny: "#FFE082",
    cloudy: "#E0E6EC",
    rainy: "#A9D4FF",
    snowy: "#F2F8FF",
    stormy: "#D0D7DE",
    // Status colors
    success: "#66BB6A",
    warning: "#FFA726",
    error: "#EF5350",
    info: "#42A5F5",
  },
};
