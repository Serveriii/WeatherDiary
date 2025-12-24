import { Image } from "expo-image";
import { useCallback, useEffect, useMemo, useRef } from "react";
import {
  Dimensions,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useThemeColors } from "../constants/ThemeColors";
import { useTheme } from "../contexts/ThemeContext";
import { Spacing, Typography } from "../styles/globalStyles";
import { FontFamilies } from "../utils/fonts";

type HeaderProps = {
  /**
   * Selected date in YYYY-MM-DD format. If omitted/null, today is used.
   */
  selectedDate?: string | null;
  /**
   * Called when user changes day via swipe/carets.
   */
  onChangeDate?: (dateISO: string) => void;
  /**
   * Optional: open calendar modal when pressing the date.
   */
  onOpenCalendar?: () => void;
  /**
   * How many past days are available (including today).
   */
  rangeDays?: number;
};

const MS_PER_DAY = 24 * 60 * 60 * 1000;

const pad2 = (n: number) => String(n).padStart(2, "0");

const toISODateLocal = (date: Date): string => {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(
    date.getDate()
  )}`;
};

const parseISODateToLocalNoon = (iso: string): Date => {
  const [y, m, d] = iso.split("-").map((x) => Number(x));
  return new Date(y, m - 1, d, 12, 0, 0, 0);
};

const clamp = (n: number, min: number, max: number) =>
  Math.max(min, Math.min(max, n));

const FINNISH_WEEKDAYS = [
  "Sunnuntai",
  "Maanantai",
  "Tiistai",
  "Keskiviikko",
  "Torstai",
  "Perjantai",
  "Lauantai",
] as const;

export default function Header({
  selectedDate = null,
  onChangeDate,
  onOpenCalendar,
  // Keep this moderate for performance; older days are accessible via calendar modal.
  rangeDays = 120,
}: HeaderProps) {
  const colors = useThemeColors();
  const { theme, toggleTheme } = useTheme();

  const todayISO = toISODateLocal(new Date());
  const todayNoon = useMemo(
    () => parseISODateToLocalNoon(todayISO),
    [todayISO]
  );

  // Clamp any external selected date to today (no future dates).
  useEffect(() => {
    if (!onChangeDate) return;
    if (!selectedDate) {
      onChangeDate(todayISO);
      return;
    }
    const selectedNoon = parseISODateToLocalNoon(selectedDate);
    if (selectedNoon.getTime() > todayNoon.getTime()) {
      onChangeDate(todayISO);
    }
  }, [selectedDate, onChangeDate, todayISO, todayNoon]);

  const effectiveSelectedISO = selectedDate ?? todayISO;

  const list = useMemo(() => {
    // Build [oldest ... today] (rangeDays items)
    const oldestNoon = new Date(
      todayNoon.getTime() - (rangeDays - 1) * MS_PER_DAY
    );
    const data: string[] = [];
    for (let i = 0; i < rangeDays; i++) {
      const d = new Date(oldestNoon.getTime() + i * MS_PER_DAY);
      data.push(toISODateLocal(d));
    }
    return data;
  }, [rangeDays, todayNoon]);

  const selectedIndex = useMemo(() => {
    let idx = list.length - 1; // default: today
    if (effectiveSelectedISO) {
      const selectedNoon = parseISODateToLocalNoon(effectiveSelectedISO);
      const diffDays = Math.floor(
        (todayNoon.getTime() - selectedNoon.getTime()) / MS_PER_DAY
      );
      const clampedDiff = clamp(diffDays, 0, list.length - 1);
      idx = list.length - 1 - clampedDiff;
    }
    return idx;
  }, [effectiveSelectedISO, list, todayNoon]);

  const listRef = useRef<FlatList<string> | null>(null);

  const SCREEN_WIDTH = Dimensions.get("window").width;
  const ARROW_HIT = 44;
  const ITEM_WIDTH = Math.max(
    160,
    SCREEN_WIDTH - Spacing.md * 2 - ARROW_HIT * 2
  );

  const canGoNewer = selectedIndex < list.length - 1; // towards today
  const canGoOlder = selectedIndex > 0;

  const scrollToIndex = (index: number) => {
    const nextIndex = clamp(index, 0, list.length - 1);
    listRef.current?.scrollToOffset({
      offset: nextIndex * ITEM_WIDTH,
      animated: true,
    });
    const iso = list[nextIndex];
    if (iso && iso !== effectiveSelectedISO) onChangeDate?.(iso);
  };

  const handleMomentumEnd = (offsetX: number) => {
    const idx = clamp(Math.round(offsetX / ITEM_WIDTH), 0, list.length - 1);
    const iso = list[idx];
    if (iso && iso !== effectiveSelectedISO) onChangeDate?.(iso);
  };

  // Keep the pager position in sync when selectedDate changes externally (e.g. calendar modal)
  useEffect(() => {
    listRef.current?.scrollToOffset({
      offset: selectedIndex * ITEM_WIDTH,
      animated: false,
    });
  }, [selectedIndex, ITEM_WIDTH]);

  const styles = useMemo(
    () =>
      StyleSheet.create({
        container: {
          paddingVertical: Spacing.md,
          paddingHorizontal: Spacing.md,
          backgroundColor: "transparent",
        },
        dateRow: {
          flexDirection: "row",
          alignItems: "center",
        },
        arrowButton: {
          width: ARROW_HIT,
          height: ARROW_HIT,
          alignItems: "center",
          justifyContent: "center",
        },
        arrowDisabled: {
          opacity: 0.25,
        },
        datePager: {
          width: ITEM_WIDTH,
        },
        dateItem: {
          width: ITEM_WIDTH,
          paddingVertical: Spacing.xs,
          alignItems: "center",
          justifyContent: "center",
        },
        dateText: {
          ...Typography.headlineSmall,
          color: colors.text,
          fontFamily: FontFamilies.regular,
          textAlign: "center",
        },
        iconContainer: {
          marginBottom: Spacing.sm,
          position: "relative",
          alignSelf: "center",
          justifyContent: "center",
          alignItems: "center",
        },
        vector: {
          width: 210,
          height: 64,
        },
        caret: {
          ...Typography.titleLarge,
          color: colors.text,
          fontFamily: FontFamilies.regular,
          lineHeight: 28,
        },
      }),
    [colors, ITEM_WIDTH]
  );

  const renderDateItem = useCallback(
    ({ item }: { item: string }) => {
      const d = parseISODateToLocalNoon(item);
      const label = `${FINNISH_WEEKDAYS[d.getDay()]}, ${d.toLocaleDateString(
        "fi-FI"
      )}`;
      const isSelected = item === effectiveSelectedISO;

      return (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Avaa kalenteri"
          disabled={!onOpenCalendar}
          onPress={onOpenCalendar}
          style={styles.dateItem}
        >
          <Text
            style={[styles.dateText, isSelected ? null : { opacity: 0.55 }]}
          >
            {label}
          </Text>
        </Pressable>
      );
    },
    [effectiveSelectedISO, onOpenCalendar, styles.dateItem, styles.dateText]
  );

  return (
    <View style={styles.container}>
      <Pressable
        style={styles.iconContainer}
        onPress={toggleTheme}
        accessibilityRole="button"
        accessibilityLabel="Vaihda teemaa"
      >
        <Image
          source={
            theme === "dark"
              ? require("../assets/images/Vector.png")
              : require("../assets/images/Vector-light.png")
          }
          style={styles.vector}
          contentFit="contain"
        />
      </Pressable>

      <View style={styles.dateRow}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Edellinen päivä"
          style={[styles.arrowButton, !canGoOlder && styles.arrowDisabled]}
          onPress={() => scrollToIndex(selectedIndex - 1)}
          disabled={!canGoOlder}
        >
          <Text style={styles.caret}>‹</Text>
        </Pressable>

        <FlatList
          ref={(r) => {
            listRef.current = r;
          }}
          data={list}
          keyExtractor={(item) => item}
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.datePager}
          initialScrollIndex={selectedIndex}
          snapToInterval={ITEM_WIDTH}
          decelerationRate="fast"
          initialNumToRender={7}
          maxToRenderPerBatch={10}
          windowSize={5}
          removeClippedSubviews={true}
          getItemLayout={(_, index) => ({
            length: ITEM_WIDTH,
            offset: ITEM_WIDTH * index,
            index,
          })}
          onMomentumScrollEnd={(e) =>
            handleMomentumEnd(e.nativeEvent.contentOffset.x)
          }
          renderItem={renderDateItem}
        />

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Seuraava päivä"
          style={[styles.arrowButton, !canGoNewer && styles.arrowDisabled]}
          onPress={() => scrollToIndex(selectedIndex + 1)}
          disabled={!canGoNewer}
        >
          <Text style={styles.caret}>›</Text>
        </Pressable>
      </View>
    </View>
  );
}
