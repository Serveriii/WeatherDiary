import { useColorScheme as useRNColorScheme } from "react-native";

/**
 * Hook to get the current color scheme (light/dark mode)
 * This is a wrapper around React Native's useColorScheme for consistency
 */
export function useColorScheme() {
  return useRNColorScheme();
}
