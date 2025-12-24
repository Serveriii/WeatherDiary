import { Colors } from "./Colors";
import { useTheme } from "../contexts/ThemeContext";

export interface ThemeColors {
  // Base colors
  text: string;
  background: string;
  surface: string;
  tint: string;
  icon: string;
  tabIconDefault: string;
  tabIconSelected: string;
  button: string;
  buttonText: string;
  border: string;
  card: string;
  cardShadow: string;
  // Weather colors
  sunny: string;
  cloudy: string;
  rainy: string;
  snowy: string;
  stormy: string;
  // Status colors
  success: string;
  warning: string;
  error: string;
  info: string;
}

export const useThemeColors = (): ThemeColors => {
  const { theme } = useTheme();

  return theme === "light" ? Colors.light : Colors.dark;
};
