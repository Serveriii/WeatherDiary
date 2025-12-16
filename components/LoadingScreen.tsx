import { Ionicons } from "@expo/vector-icons";
import { useEffect, useRef, useState } from "react";
import {
  Animated,
  Dimensions,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useThemeColors } from "../constants/ThemeColors";
import {
  BorderRadius,
  Shadows,
  Spacing,
  Typography,
} from "../styles/globalStyles";
import { FontFamilies } from "../utils/fonts";

const { width, height } = Dimensions.get("window");

interface LoadingScreenProps {
  onFinish: () => void;
}

// Snowflake component
const Snowflake = ({
  delay,
  startX,
  duration,
}: {
  delay: number;
  startX: number;
  duration: number;
}) => {
  const translateY = useRef(new Animated.Value(-50)).current;
  const translateX = useRef(new Animated.Value(0)).current;
  const rotate = useRef(new Animated.Value(0)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Create falling animation
    const fallAnimation = Animated.loop(
      Animated.sequence([
        Animated.delay(delay),
        Animated.parallel([
          Animated.timing(translateY, {
            toValue: height + 50,
            duration: duration,
            useNativeDriver: true,
          }),
          Animated.timing(translateX, {
            toValue: Math.random() * 100 - 50, // Random horizontal drift
            duration: duration,
            useNativeDriver: true,
          }),
          Animated.timing(rotate, {
            toValue: 1,
            duration: duration,
            useNativeDriver: true,
          }),
          Animated.sequence([
            Animated.timing(opacity, {
              toValue: 1,
              duration: 500,
              useNativeDriver: true,
            }),
            Animated.timing(opacity, {
              toValue: 0.8,
              duration: duration - 1000,
              useNativeDriver: true,
            }),
            Animated.timing(opacity, {
              toValue: 0,
              duration: 500,
              useNativeDriver: true,
            }),
          ]),
        ]),
      ])
    );

    fallAnimation.start();

    return () => fallAnimation.stop();
    // Refs are stable and don't need to be in deps; delay/duration are props
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [delay, duration, startX]);

  const rotation = rotate.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "360deg"],
  });

  return (
    <Animated.View
      style={{
        position: "absolute",
        left: startX,
        transform: [{ translateY }, { translateX }, { rotate: rotation }],
        opacity,
      }}
    >
      <Ionicons name="snow" size={20} color="#FFFFFF" />
    </Animated.View>
  );
};

export default function LoadingScreen({ onFinish }: LoadingScreenProps) {
  const colors = useThemeColors();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;
  const cloud1Anim = useRef(new Animated.Value(0)).current;
  const cloud2Anim = useRef(new Animated.Value(0)).current;
  const cloud3Anim = useRef(new Animated.Value(0)).current;
  const sunAnim = useRef(new Animated.Value(0)).current;
  const snowflakeAnim = useRef(new Animated.Value(0)).current;
  const progressAnim = useRef(new Animated.Value(0)).current;
  const progressOpacity = useRef(new Animated.Value(1)).current;
  const buttonAnim = useRef(new Animated.Value(0)).current;
  const [showButton, setShowButton] = useState(false);

  useEffect(() => {
    // Start all animations
    Animated.parallel([
      // Fade in main content
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      // Scale in logo
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 50,
        friction: 7,
        useNativeDriver: true,
      }),
      // Animate clouds
      Animated.sequence([
        Animated.delay(200),
        Animated.timing(cloud1Anim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
      ]),
      Animated.sequence([
        Animated.delay(400),
        Animated.timing(cloud2Anim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
      ]),
      Animated.sequence([
        Animated.delay(600),
        Animated.timing(cloud3Anim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
      ]),
      // Animate sun
      Animated.sequence([
        Animated.delay(300),
        Animated.timing(sunAnim, {
          toValue: 1,
          duration: 1200,
          useNativeDriver: true,
        }),
      ]),
      // Animate snowflake
      Animated.sequence([
        Animated.delay(500),
        Animated.timing(snowflakeAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
      ]),
      // Progress bar
      Animated.sequence([
        Animated.delay(500),
        Animated.timing(progressAnim, {
          toValue: 1,
          duration: 2000,
          useNativeDriver: false,
        }),
      ]),
    ]).start(() => {
      // After progress completes, fade out progress bar and show button
      Animated.parallel([
        Animated.timing(progressOpacity, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(buttonAnim, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true,
        }),
      ]).start(() => {
        setShowButton(true);
      });
    });
    // Refs are stable and don't need to be in deps
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Cloud positions
  const cloud1TranslateX = cloud1Anim.interpolate({
    inputRange: [0, 1],
    outputRange: [-100, 0],
  });
  const cloud1Opacity = cloud1Anim;

  const cloud2TranslateX = cloud2Anim.interpolate({
    inputRange: [0, 1],
    outputRange: [100, 0],
  });
  const cloud2Opacity = cloud2Anim;

  const cloud3TranslateX = cloud3Anim.interpolate({
    inputRange: [0, 1],
    outputRange: [-80, 0],
  });
  const cloud3Opacity = cloud3Anim;

  const sunRotation = sunAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "360deg"],
  });
  const sunScale = sunAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 1],
  });

  const snowflakeRotation = snowflakeAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "360deg"],
  });
  const snowflakeScale = snowflakeAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 1],
  });

  const progressWidth = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["0%", "100%"],
  });

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
      justifyContent: "center",
      alignItems: "center",
      position: "relative",
      overflow: "hidden",
    },
    backgroundGradient: {
      position: "absolute",
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: colors.tint,
      opacity: 0.1,
    },
    content: {
      alignItems: "center",
      zIndex: 1,
    },
    iconContainer: {
      marginBottom: Spacing.xl,
      position: "relative",
      width: 120,
      height: 120,
      justifyContent: "center",
      alignItems: "center",
    },
    sunContainer: {
      position: "absolute",
      justifyContent: "center",
      alignItems: "center",
    },
    cloud1: {
      position: "absolute",
      top: 20,
      left: -30,
    },
    cloud2: {
      position: "absolute",
      top: 40,
      right: -30,
    },
    cloud3: {
      position: "absolute",
      bottom: 10,
      left: 10,
    },
    snowflakeContainer: {
      position: "absolute",
      bottom: 20,
      right: -20,
    },
    title: {
      ...Typography.displaySmall,
      color: colors.text,
      fontFamily: FontFamilies.regular,
      marginBottom: Spacing.sm,
      textAlign: "center",
    },
    subtitle: {
      ...Typography.titleMedium,
      color: colors.text,
      opacity: 0.9,
      fontFamily: FontFamilies.regular,
      textAlign: "center",
      marginBottom: Spacing.xxl,
    },
    progressContainer: {
      width: width * 0.6,
      height: 4,
      backgroundColor: colors.surface,
      borderRadius: BorderRadius.round,
      overflow: "hidden",
      marginTop: Spacing.lg,
    },
    progressBar: {
      height: "100%",
      backgroundColor: colors.tint,
      borderRadius: BorderRadius.round,
    },
    button: {
      backgroundColor: colors.tint,
      borderRadius: BorderRadius.lg,
      paddingVertical: Spacing.md,
      paddingHorizontal: Spacing.xl,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      minWidth: 200,
      ...Shadows.md,
    },
    buttonText: {
      ...Typography.titleMedium,
      color: colors.buttonText,
      fontFamily: FontFamilies.regular,
      marginRight: Spacing.sm,
    },
  });

  return (
    <View style={styles.container}>
      <View style={styles.backgroundGradient} />

      <Animated.View
        style={[
          styles.content,
          {
            opacity: fadeAnim,
          },
        ]}
      >
        {/* Weather Icon Animation */}
        <Animated.View
          style={[
            styles.iconContainer,
            {
              transform: [{ scale: scaleAnim }],
            },
          ]}
        >
          {/* Sun */}
          <Animated.View
            style={[
              styles.sunContainer,
              {
                transform: [{ rotate: sunRotation }, { scale: sunScale }],
              },
            ]}
          >
            <Ionicons name="sunny" size={80} color={colors.sunny} />
          </Animated.View>

          {/* Cloud 1 */}
          <Animated.View
            style={[
              styles.cloud1,
              {
                opacity: cloud1Opacity,
                transform: [{ translateX: cloud1TranslateX }],
              },
            ]}
          >
            <Ionicons name="cloud" size={40} color={colors.cloudy} />
          </Animated.View>

          {/* Cloud 2 */}
          <Animated.View
            style={[
              styles.cloud2,
              {
                opacity: cloud2Opacity,
                transform: [{ translateX: cloud2TranslateX }],
              },
            ]}
          >
            <Ionicons name="cloud-outline" size={35} color={colors.cloudy} />
          </Animated.View>

          {/* Cloud 3 */}
          <Animated.View
            style={[
              styles.cloud3,
              {
                opacity: cloud3Opacity,
                transform: [{ translateX: cloud3TranslateX }],
              },
            ]}
          >
            <Ionicons name="cloud" size={30} color={colors.cloudy} />
          </Animated.View>

          {/* Snowflake */}
          <Animated.View
            style={[
              styles.snowflakeContainer,
              {
                opacity: snowflakeAnim,
                transform: [
                  { rotate: snowflakeRotation },
                  { scale: snowflakeScale },
                ],
              },
            ]}
          >
            <Ionicons name="snow" size={35} color={colors.snowy} />
          </Animated.View>
        </Animated.View>

        {/* Title */}
        <Text style={styles.title}>Sääpäiväkirja</Text>
        <Text style={styles.subtitle}>Hyvää Joulua 2025 Hannulle!</Text>

        {/* Progress Bar - fades out when complete */}
        <Animated.View
          style={[
            styles.progressContainer,
            {
              opacity: progressOpacity,
            },
          ]}
        >
          <Animated.View
            style={[
              styles.progressBar,
              {
                width: progressWidth,
              },
            ]}
          />
        </Animated.View>

        {/* Enter Button - replaces progress bar */}
        {showButton && (
          <Animated.View
            style={{
              opacity: buttonAnim,
              transform: [
                {
                  translateY: buttonAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [20, 0],
                  }),
                },
              ],
            }}
          >
            <Pressable
              style={styles.button}
              onPress={onFinish}
              android_ripple={{ color: colors.buttonText, borderless: false }}
            >
              <Text style={styles.buttonText}>Kirjaamaan!</Text>
              <Ionicons
                name="arrow-forward"
                size={24}
                color={colors.buttonText}
              />
            </Pressable>
          </Animated.View>
        )}
      </Animated.View>
    </View>
  );
}
