import * as Font from "expo-font";

/**
 * Font configuration for the Weather Diary app.
 * Add custom fonts here when they are added to the assets/fonts directory.
 */

export interface FontConfig {
  [fontName: string]: string;
}

// Add custom fonts here when available
// Example:
// export const customFonts: FontConfig = {
//   "CustomFont-Regular": require("../assets/fonts/CustomFont-Regular.ttf"),
//   "CustomFont-Bold": require("../assets/fonts/CustomFont-Bold.ttf"),
// };

export const customFonts: FontConfig = {
  "Molengo": require("../assets/fonts/Molengo-Regular.ttf"),
};

/**
 * Load all custom fonts
 */
export const loadFonts = async (): Promise<void> => {
  if (Object.keys(customFonts).length > 0) {
    await Font.loadAsync(customFonts);
  }
};

/**
 * Font family constants for use in styles
 * Update these when custom fonts are added
 */
export const FontFamilies = {
  regular: "Molengo", // or your custom font name
  medium: "System",
  bold: "System",
  light: "System",
};
