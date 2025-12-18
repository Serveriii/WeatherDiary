import { Colors } from "@/constants/Colors";
import { useThemeColors } from "@/constants/ThemeColors";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { LinearGradient } from "expo-linear-gradient";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect, useState } from "react";
import { MD3DarkTheme, MD3LightTheme, PaperProvider } from "react-native-paper";
import LoadingScreen from "../components/LoadingScreen";
import { AppGradientColors } from "../styles/globalStyles";
import { loadFonts } from "../utils/fonts";

// Prevent the splash screen from auto-hiding
SplashScreen.preventAutoHideAsync();

const FIRST_LAUNCH_KEY = "@WeatherDiary:firstLaunch";

export default function RootLayout() {
  const [fontsLoaded, setFontsLoaded] = useState(false);
  const [isFirstLaunch, setIsFirstLaunch] = useState<boolean | null>(null);
  const [showLoadingScreen, setShowLoadingScreen] = useState(false);
  const colors = useThemeColors();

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

  // TESTING: Always show loading screen
  const content = showLoadingScreen ? (
    <LoadingScreen onFinish={handleLoadingFinish} />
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
