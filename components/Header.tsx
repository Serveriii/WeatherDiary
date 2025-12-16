import { useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { useThemeColors } from "../constants/ThemeColors";
import { Spacing, Typography } from "../styles/globalStyles";
import { FontFamilies } from "../utils/fonts";


const questions = [
  "millainen sää tänään on?",
  "mille sää näyttää?",
  "onko kelejä pidellyt?",
  "suosiiko sää?",
  "sataako vai paistaako?",
  "millainen keli?",
  "miltä ulkona näyttää?",
  "mitä sää sanoo?"
]

/**
 * Get greeting based on current time of day
 */
const getGreeting = (): string => {
  const hour = new Date().getHours();

  if (hour >= 0 && hour < 6) {
    // 00-06: night
    return "Yöllinen tervehdys";
  } else if (hour >= 6 && hour < 10) {
    // 06-10: morning
    return "Hyvää huomenta";
  } else if (hour >= 10 && hour < 14) {
    // 10-14: early day
    return "Mukavaa iltapäivää";
  } else if (hour >= 14 && hour < 18) {
    // 14-18: early evening
    return "Päivää";
  } else if (hour >= 18 && hour < 22) {
    // 18-22: evening
    return "Hyvää iltaa";
  } else {
    // 22-00: late evening
    return "Myöhäistä iltaa";
  }
};

export default function Header() {
  const colors = useThemeColors();
  const [greeting, setGreeting] = useState(getGreeting());
  const [date, setDate] = useState(new Date().toLocaleDateString("fi-FI"));
  const [question, setQuestion] = useState(questions[Math.floor(Math.random() * questions.length)]);

  const getFinnishWeekday = (): string => {
    const weekday = new Date().getDay();
    return ["sunnuntai", "maanantai", "tiistai", "keskiviikko", "torstai", "perjantai", "lauantai"][weekday];
  }

  useEffect(() => {
    // Update greeting every minute to handle hour changes
    const interval = setInterval(() => {
      setGreeting(getGreeting());
    }, 60000); // Check every minute

    return () => clearInterval(interval);
  }, []);


  const styles = StyleSheet.create({
    container: {
      paddingVertical: Spacing.md,
      paddingHorizontal: Spacing.md,
      backgroundColor: colors.background,
    },
    greeting: {
      ...Typography.headlineSmall,
      color: colors.text,
      fontFamily: FontFamilies.regular,
    },
  });

  return (
    <View style={styles.container}>
      <Text style={styles.greeting}>Tänään on {getFinnishWeekday()}, {date}.</Text>
      <Text style={styles.greeting}>{greeting}, {question}</Text>
    </View>
  );
}
