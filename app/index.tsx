import { View, Text, ScrollView, Pressable } from "react-native";
import { useGlobalStyles } from "../styles/globalStyles";
import { useThemeColors } from "../constants/ThemeColors";
import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import CalendarModal from "../components/CalendarModal";
import { DateData } from "react-native-calendars";

export default function Index() {
  const styles = useGlobalStyles();
  const colors = useThemeColors();
  const [isCalendarVisible, setIsCalendarVisible] = useState(false);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  // Example dates with entries - replace with actual data from your data source
  const datesWithEntries = [
    "2024-12-15",
    "2024-12-18",
    "2024-12-20",
    // Add more dates as needed
  ];

  const handleDayPress = (day: DateData) => {
    setSelectedDate(day.dateString);
    console.log("Selected date:", day.dateString);
    // You can add navigation or other logic here
  };

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.contentContainer}
      >
        <View style={styles.rowBetween}>
          <Text style={styles.heading}>Sääpäiväkirja</Text>
          <Pressable
            onPress={() => setIsCalendarVisible(true)}
            style={{
              backgroundColor: colors.tint,
              borderRadius: 8,
              padding: 12,
              ...styles.row,
            }}
          >
            <Ionicons
              name="calendar-outline"
              size={24}
              color={colors.buttonText}
            />
          </Pressable>
        </View>
      </ScrollView>

      <CalendarModal
        visible={isCalendarVisible}
        onClose={() => setIsCalendarVisible(false)}
        datesWithEntries={datesWithEntries}
        selectedDate={selectedDate}
        onDayPress={handleDayPress}
      />
    </View>
  );
}
