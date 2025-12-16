import { useMemo, useEffect, useState } from "react";
import { View, Text, Pressable, StyleSheet, Dimensions } from "react-native";
import { Portal, Modal } from "react-native-paper";
import { Calendar, LocaleConfig, DateData } from "react-native-calendars";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  Easing,
} from "react-native-reanimated";
import { useThemeColors } from "../constants/ThemeColors";
import { useGlobalStyles, Spacing, BorderRadius } from "../styles/globalStyles";
import { Ionicons } from "@expo/vector-icons";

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
  const colors = useThemeColors();
  const globalStyles = useGlobalStyles();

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

  // Navigate to previous month
  const goToPreviousMonth = () => {
    const date = new Date(currentMonth + "-01");
    date.setMonth(date.getMonth() - 1);
    const newMonth = date.toISOString().slice(0, 7) + "-01";
    setCurrentMonth(newMonth);
  };

  // Navigate to next month
  const goToNextMonth = () => {
    if (!canGoNext()) return;
    const date = new Date(currentMonth + "-01");
    date.setMonth(date.getMonth() + 1);
    const newMonth = date.toISOString().slice(0, 7) + "-01";
    setCurrentMonth(newMonth);
  };

  // Check if we can go to next month (not in the future)
  const canGoNext = () => {
    const date = new Date(currentMonth + "-01");
    const today = new Date();
    const nextMonth = new Date(date.getFullYear(), date.getMonth() + 1, 1);
    const todayStart = new Date(today.getFullYear(), today.getMonth(), 1);
    return nextMonth <= todayStart;
  };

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
        dotColor: colors.tint,
      };
    });

    // Mark selected date
    if (selectedDate) {
      marks[selectedDate] = {
        ...marks[selectedDate],
        selected: true,
        selectedColor: colors.tint,
        selectedTextColor: colors.buttonText,
        marked: marks[selectedDate]?.marked || false,
      };
    }

    return marks;
  }, [datesWithEntries, selectedDate, colors]);

  const calendarTheme = useMemo(
    () => ({
      calendarBackground: colors.card,
      textSectionTitleColor: colors.text,
      textSectionTitleDisabledColor: colors.border,
      selectedDayBackgroundColor: colors.tint,
      selectedDayTextColor: colors.buttonText,
      todayTextColor: colors.tint,
      dayTextColor: colors.text,
      textDisabledColor: colors.border,
      dotColor: colors.tint,
      selectedDotColor: colors.buttonText,
      arrowColor: colors.tint,
      monthTextColor: colors.text,
      indicatorColor: colors.tint,
      textDayFontFamily: "System",
      textMonthFontFamily: "System",
      textDayHeaderFontFamily: "System",
      textDayFontSize: 16,
      textMonthFontSize: 18,
      textDayHeaderFontSize: 14,
    }),
    [colors]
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
              <Ionicons name="close" size={24} color={colors.text} />
            </Pressable>
          </View>


          {/* Calendar */}
          <View style={styles.calendarContainer}>
            <Calendar
              current={currentMonth}
              markedDates={markedDates}
              markingType="multi-dot"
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
      backgroundColor: "rgba(0, 0, 0, 0.5)",
    },
    modalContent: {
      backgroundColor: colors.background,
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
      borderBottomColor: colors.border,
    },
    headerTitle: {
      ...globalStyles.subheading,
      fontSize: 20,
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
      backgroundColor: colors.card,
      borderRadius: BorderRadius.lg,
      padding: Spacing.md,
      width: "100%",
    },
  });
