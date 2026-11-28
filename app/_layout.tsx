import { Colors } from "@/constants/Colors";
import { useThemeColors } from "@/constants/ThemeColors";
import {
  DarkTheme,
  ThemeProvider as NavigationThemeProvider,
} from "@react-navigation/native";
import { LinearGradient } from "expo-linear-gradient";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import * as SplashScreen from "expo-splash-screen";
import * as Updates from "expo-updates";
import { useEffect, useState } from "react";
import { MD3DarkTheme, MD3LightTheme, PaperProvider } from "react-native-paper";
import { BackdropProvider, useBackdrop } from "../contexts/BackdropContext";
import { ThemeProvider } from "../contexts/ThemeContext";
import { loadFonts } from "../utils/fonts";

const navigationTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: "transparent",
    card: "transparent",
  },
};

// Prevent the splash screen from auto-hiding
SplashScreen.preventAutoHideAsync();

let didCheckForUpdate = false;

function RootLayoutContent() {
  const colors = useThemeColors();
  const { gradient } = useBackdrop();

  const isDarkMode = colors.background === Colors.dark.background;
  const baseTheme = isDarkMode ? MD3DarkTheme : MD3LightTheme;

  const paperTheme = {
    ...baseTheme,
    colors: {
      ...baseTheme.colors,
      primary: colors.tint,
      onPrimary: colors.buttonText,
      background: colors.background,
      onBackground: colors.text,
      surface: colors.card,
      onSurface: colors.text,
      surfaceVariant: colors.surface,
      onSurfaceVariant: colors.text,
    },
  };

  return (
    <PaperProvider theme={paperTheme}>
      <StatusBar style="light" />
      <LinearGradient
        colors={[gradient.start, gradient.end]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{ flex: 1 }}
      >
        <NavigationThemeProvider value={navigationTheme}>
          <Stack
            screenOptions={{
              headerShown: false,
              headerStyle: { backgroundColor: "transparent" },
              headerTintColor: colors.onGradient,
              contentStyle: { backgroundColor: "transparent" },
            }}
          />
        </NavigationThemeProvider>
      </LinearGradient>
    </PaperProvider>
  );
}

export default function RootLayout() {
  const [fontsLoaded, setFontsLoaded] = useState(false);

  // EAS Updates: check once per cold start (skip in dev).
  useEffect(() => {
    if (__DEV__) return;
    if (didCheckForUpdate) return;
    didCheckForUpdate = true;

    (async () => {
      try {
        if (!Updates.isEnabled) return;
        const update = await Updates.checkForUpdateAsync();
        if (update.isAvailable) {
          await Updates.fetchUpdateAsync();
          await Updates.reloadAsync();
        }
      } catch (e) {
        // Don't block startup if update check fails.
        console.warn("Update check failed:", e);
      }
    })();
  }, []);

  useEffect(() => {
    async function prepare() {
      try {
        await loadFonts();
      } catch (e) {
        console.warn("Error loading fonts:", e);
      } finally {
        setFontsLoaded(true);
        await SplashScreen.hideAsync();
      }
    }

    prepare();
  }, []);

  if (!fontsLoaded) {
    return null;
  }

  return (
    <ThemeProvider>
      <BackdropProvider>
        <RootLayoutContent />
      </BackdropProvider>
    </ThemeProvider>
  );
}
