import { Ionicons } from "@expo/vector-icons";
import { useEffect, useMemo, useState } from "react";
import { Dimensions, Pressable, StyleSheet, Text, View } from "react-native";
import { Calendar, DateData, LocaleConfig } from "react-native-calendars";
import { Modal, Portal } from "react-native-paper";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { Colors } from "../constants/Colors";
import { useThemeColors } from "../constants/ThemeColors";
import { BorderRadius, Spacing, useGlobalStyles } from "../styles/globalStyles";

const { height: SCREEN_HEIGHT } = Dimensions.get("window");

// Configure Finnish locale
LocaleConfig.locales["fi"] = {
  monthNames: [
    "Tammikuu",
    "Helmikuu",
    "Maaliskuu",
    "Huhtikuu",
    "Toukokuu",
    "Kesäkuu",
    "Heinäkuu",
    "Elokuu",
    "Syyskuu",
    "Lokakuu",
    "Marraskuu",
    "Joulukuu",
  ],
  monthNamesShort: [
    "Tammi",
    "Helmi",
    "Maalis",
    "Huhti",
    "Touko",
    "Kesä",
    "Heinä",
    "Elo",
    "Syys",
    "Loka",
    "Marras",
    "Joulu",
  ],
  dayNames: [
    "Sunnuntai",
    "Maanantai",
    "Tiistai",
    "Keskiviikko",
    "Torstai",
    "Perjantai",
    "Lauantai",
  ],
  dayNamesShort: ["Su", "Ma", "Ti", "Ke", "To", "Pe", "La"],
  today: "Tänään",
};

LocaleConfig.defaultLocale = "fi";

export interface CalendarModalProps {
  /**
   * Whether the modal is visible
   */
  visible: boolean;
  /**
   * Callback to close the modal
   */
  onClose: () => void;
  /**
   * Array of dates that have entries (in YYYY-MM-DD format)
   */
  datesWithEntries?: string[];
  /**
   * Currently selected date (in YYYY-MM-DD format)
   */
  selectedDate?: string | null;
  /**
   * Callback when a date is pressed
   */
  onDayPress?: (day: DateData) => void;
}

/**
 * Calendar Modal component with horizontally scrollable calendar.
 * Displays a calendar in a modal with dots for dates that have entries.
 */
export default function CalendarModal({
  visible,
  onClose,
  datesWithEntries = [],
  selectedDate = null,
  onDayPress,
}: CalendarModalProps) {
  // Keep modal/calendar readable regardless of device theme:
  // the request is a dark-tinted calendar modal.
  const colors = useThemeColors();
  const globalStyles = useGlobalStyles();

  const modalBackground = Colors.dark.tint; // tintColorDark
  const modalText = Colors.dark.text;

  // Light teal for selected day + dots
  const calendarAccent = "#63D3DA";

  // Get current date in YYYY-MM-DD format
  const getCurrentDate = () => {
    const today = new Date();
    return today.toISOString().split("T")[0];
  };

  // State for current month being displayed
  const [currentMonth, setCurrentMonth] = useState<string>(getCurrentDate());

  // Reset to current month when modal opens
  useEffect(() => {
    if (visible) {
      setCurrentMonth(getCurrentDate());
    }
  }, [visible]);

  // Animation value for slide up/down
  const translateY = useSharedValue(SCREEN_HEIGHT);

  // Animate modal in/out
  useEffect(() => {
    if (visible) {
      translateY.value = withTiming(0, {
        duration: 400,
        easing: Easing.out(Easing.cubic),
      });
    } else {
      translateY.value = withTiming(SCREEN_HEIGHT, {
        duration: 300,
        easing: Easing.in(Easing.cubic),
      });
    }
  }, [visible, translateY]);

  // Animated style for the modal content
  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ translateY: translateY.value }],
    };
  });

  // Month navigation UI is currently hidden (Calendar shows built-in navigation).

  // Create marked dates object with dots for entries
  const markedDates = useMemo(() => {
    const marks: Record<
      string,
      {
        marked?: boolean;
        dotColor?: string;
        selected?: boolean;
        selectedColor?: string;
        selectedTextColor?: string;
      }
    > = {};

    // Add dots for dates with entries
    datesWithEntries.forEach((date) => {
      marks[date] = {
        marked: true,
        dotColor: calendarAccent,
      };
    });

    // Mark selected date
    if (selectedDate) {
      marks[selectedDate] = {
        ...marks[selectedDate],
        selected: true,
        selectedColor: calendarAccent,
        // dark text on light-teal pill
        selectedTextColor: modalBackground,
        marked: marks[selectedDate]?.marked || false,
      };
    }

    return marks;
  }, [datesWithEntries, selectedDate, calendarAccent, modalBackground]);

  const calendarTheme = useMemo(
    () => ({
      calendarBackground: modalBackground,
      textSectionTitleColor: modalText,
      textSectionTitleDisabledColor: "rgba(255, 255, 255, 0.45)",
      selectedDayBackgroundColor: calendarAccent,
      selectedDayTextColor: modalBackground,
      todayTextColor: calendarAccent,
      dayTextColor: modalText,
      textDisabledColor: "rgba(255, 255, 255, 0.30)",
      dotColor: calendarAccent,
      selectedDotColor: modalBackground,
      arrowColor: calendarAccent,
      monthTextColor: modalText,
      indicatorColor: calendarAccent,
      textDayFontFamily: "System",
      textMonthFontFamily: "System",
      textDayHeaderFontFamily: "System",
      textDayFontSize: 16,
      textMonthFontSize: 18,
      textDayHeaderFontSize: 14,
    }),
    [calendarAccent, modalBackground, modalText]
  );

  const styles = useMemo(
    () => getModalStyles(colors, globalStyles),
    [colors, globalStyles]
  );

  return (
    <Portal>
      <Modal
        visible={visible}
        onDismiss={onClose}
        contentContainerStyle={styles.modalOverlay}
        dismissable={true}
      >
        <Pressable style={styles.backdrop} onPress={onClose} />
        <Animated.View style={[styles.modalContent, animatedStyle]}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.headerTitle}>Valitse päivä</Text>
            <Pressable onPress={onClose} style={styles.closeButton}>
              <Ionicons name="close" size={24} color={modalText} />
            </Pressable>
          </View>

          {/* Calendar */}
          <View style={styles.calendarContainer}>
            <Calendar
              current={currentMonth}
              markedDates={markedDates}
              markingType="dot"
              onDayPress={onDayPress}
              firstDay={1} // Start week on Monday
              hideExtraDays={true}
              theme={calendarTheme}
              style={styles.calendar}
              minDate="2020-01-01"
              maxDate={getCurrentDate()}
            />
          </View>
        </Animated.View>
      </Modal>
    </Portal>
  );
}

const getModalStyles = (
  colors: ReturnType<typeof useThemeColors>,
  globalStyles: ReturnType<typeof useGlobalStyles>
) =>
  StyleSheet.create({
    modalOverlay: {
      flex: 1,
      justifyContent: "flex-end",
      backgroundColor: "transparent",
    },
    backdrop: {
      ...StyleSheet.absoluteFillObject,
      backgroundColor: "rgba(0, 0, 0, 0.45)",
    },
    modalContent: {
      backgroundColor: Colors.dark.tint,
      borderTopLeftRadius: BorderRadius.xl,
      borderTopRightRadius: BorderRadius.xl,
      maxHeight: "90%",
      paddingBottom: Spacing.md,
      marginHorizontal: 0,
      marginBottom: 0,
      position: "absolute",
      bottom: 0,
      left: 0,
      right: 0,
    },
    header: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      padding: Spacing.md,
      borderBottomWidth: 1,
      borderBottomColor: "rgba(255, 255, 255, 0.18)",
    },
    headerTitle: {
      ...globalStyles.subheading,
      fontSize: 20,
      color: Colors.dark.text,
    },
    closeButton: {
      padding: Spacing.xs,
    },
    monthNavigation: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      paddingHorizontal: Spacing.md,
      paddingVertical: Spacing.sm,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    navButton: {
      padding: Spacing.xs,
      minWidth: 40,
      alignItems: "center",
    },
    navButtonDisabled: {
      opacity: 0.3,
    },
    monthText: {
      ...globalStyles.subheading,
      fontSize: 18,
      textTransform: "capitalize",
    },
    calendarContainer: {
      padding: Spacing.sm,
      width: "100%",
    },
    calendar: {
      backgroundColor: Colors.dark.tint,
      borderRadius: BorderRadius.lg,
      padding: Spacing.md,
      width: "100%",
    },
  });
