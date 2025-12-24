import { Colors } from "@/constants/Colors";
import { useThemeColors } from "@/constants/ThemeColors";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { LinearGradient } from "expo-linear-gradient";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import * as Updates from "expo-updates";
import { useEffect, useState } from "react";
import { MD3DarkTheme, MD3LightTheme, PaperProvider } from "react-native-paper";
import LoadingScreen from "../components/LoadingScreen";
import { ThemeProvider } from "../contexts/ThemeContext";
import { AppGradientColors } from "../styles/globalStyles";
import { loadFonts } from "../utils/fonts";

// Prevent the splash screen from auto-hiding
SplashScreen.preventAutoHideAsync();

const FIRST_LAUNCH_KEY = "@WeatherDiary:firstLaunch";

let didCheckForUpdate = false;

function RootLayoutContent({
  showLoadingScreen,
  onLoadingFinish,
}: {
  showLoadingScreen: boolean;
  onLoadingFinish: () => void;
}) {
  const colors = useThemeColors();

  // TESTING: Always show loading screen
  const content = showLoadingScreen ? (
    <LoadingScreen onFinish={onLoadingFinish} />
  ) : (
    <Stack
      screenOptions={{
        headerShown: false,
        headerStyle: { backgroundColor: "transparent" },
        headerTintColor: colors.text,
        contentStyle: { backgroundColor: "transparent" },
      }}
    />
  );

  // Configure Paper theme to match app theme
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
      <LinearGradient
        colors={[AppGradientColors.start, AppGradientColors.end]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{ flex: 1 }}
      >
        {content}
      </LinearGradient>
    </PaperProvider>
  );
}

export default function RootLayout() {
  const [fontsLoaded, setFontsLoaded] = useState(false);
  const [isFirstLaunch, setIsFirstLaunch] = useState<boolean | null>(null);
  const [showLoadingScreen, setShowLoadingScreen] = useState(false);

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
        // Load fonts if any are configured
        await loadFonts();

        // TESTING: Always show loading screen
        // setIsFirstLaunch(true);
        // setShowLoadingScreen(true);

        // Check if this is the first launch (commented out for testing)
        const hasLaunched = await AsyncStorage.getItem(FIRST_LAUNCH_KEY);
        if (hasLaunched === null) {
          setIsFirstLaunch(true);
          setShowLoadingScreen(true);
        } else {
          setIsFirstLaunch(false);
          setShowLoadingScreen(false);
        }
      } catch (e) {
        console.warn("Error loading fonts:", e);
        setIsFirstLaunch(false);
        setShowLoadingScreen(false);
      } finally {
        setFontsLoaded(true);
        // Hide the splash screen once fonts are loaded
        await SplashScreen.hideAsync();
      }
    }

    prepare();
  }, []);

  const handleLoadingFinish = async () => {
    try {
      // Mark that the app has been launched
      await AsyncStorage.setItem(FIRST_LAUNCH_KEY, "true");
      setShowLoadingScreen(false);
    } catch (e) {
      console.warn("Error saving first launch status:", e);
      setShowLoadingScreen(false);
    }
  };

  if (!fontsLoaded || isFirstLaunch === null) {
    return null;
  }

  return (
    <ThemeProvider>
      <RootLayoutContent
        showLoadingScreen={showLoadingScreen}
        onLoadingFinish={handleLoadingFinish}
      />
    </ThemeProvider>
  );
}
