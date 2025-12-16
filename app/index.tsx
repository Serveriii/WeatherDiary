import { useState } from "react";
import { View } from "react-native";
import { DateData } from "react-native-calendars";
import CalendarModal from "../components/CalendarModal";
import Header from "../components/Header";
import WeatherEntryForm from "../components/WeatherEntryForm";
import { WeatherEntryType } from "../constants/ObjectTypes";
import { useGlobalStyles } from "../styles/globalStyles";

export default function Index() {
  const styles = useGlobalStyles();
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

  const handleSaveEntries = (entries: WeatherEntryType[]) => {
    console.log("Saving entries:", entries);
    // TODO: Implement Firebase save logic here
  };

  return (
    <View style={styles.container}>
      <Header />
      <WeatherEntryForm onSave={handleSaveEntries} />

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
