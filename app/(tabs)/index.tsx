import { useCallback, useEffect, useMemo, useState } from "react";
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { DateData } from "react-native-calendars";
import { ActivityIndicator } from "react-native-paper";
import { useFocusEffect } from "@react-navigation/native";
import CalendarModal from "../../components/CalendarModal";
import Header from "../../components/Header";
import ScreenBackground from "../../components/ScreenBackground";
import WeatherEntry from "../../components/WeatherEntry";
import WeatherEntryModal from "../../components/WeatherEntryModal";
import { EntryFormData } from "../../components/WeatherEntryForm";
import { seasonForDate } from "../../constants/seasonBackdrops";
import { LocalWeatherEntry, WeatherEntryType } from "../../constants/ObjectTypes";
import { useThemeColors } from "../../constants/ThemeColors";
import { useBackdrop } from "../../contexts/BackdropContext";
import { useWeatherEntries } from "../../hooks/useWeatherEntries";
import { Spacing, Typography } from "../../styles/globalStyles";
import { FontFamilies } from "../../utils/fonts";

const pad2 = (n: number) => String(n).padStart(2, "0");
const toISODateLocal = (date: Date): string =>
  `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;

const questions = [
  "millainen sää tänään on?",
  "mille sää näyttää?",
  "onko kelejä pidellyt?",
  "suosiiko sää?",
  "sataako vai paistaako?",
  "millainen keli?",
  "miltä ulkona näyttää?",
  "mitä sää sanoo?",
];

const getGreeting = (): string => {
  const hour = new Date().getHours();

  if (hour >= 0 && hour < 6) return "Yöllinen tervehdys";
  if (hour >= 6 && hour < 10) return "Hyvää huomenta";
  if (hour >= 10 && hour < 14) return "Päivää";
  if (hour >= 14 && hour < 18) return "Mukavaa iltapäivää";
  if (hour >= 18 && hour < 22) return "Hyvää iltaa";
  return "Myöhäistä iltaa";
};

const entryToForm = (entry: LocalWeatherEntry): EntryFormData => ({
  temperature: String(entry.temperature ?? ""),
  description: entry.description ?? "",
  location: entry.location ?? "",
  time: new Date(entry.createdAt).toLocaleTimeString("fi-FI", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }),
  sunny: Boolean(entry.sunny),
  overcast: Boolean(entry.overcast),
  cloudy: Boolean(entry.cloudy),
  rainy: Boolean(entry.rainy),
  snowy: Boolean(entry.snowy),
  windy: Boolean(entry.windy),
  foggy: Boolean(entry.foggy),
  thunderstorm: Boolean(entry.thunderstorm),
});

export default function DiaryScreen() {
  const colors = useThemeColors();
  const { setSeason } = useBackdrop();
  const todaySeason = seasonForDate(new Date());
  const [isCalendarVisible, setIsCalendarVisible] = useState(false);
  const [selectedDate, setSelectedDate] = useState<string | null>(
    toISODateLocal(new Date())
  );
  const [greeting, setGreeting] = useState(getGreeting());
  const [question] = useState(
    questions[Math.floor(Math.random() * questions.length)]
  );

  useEffect(() => {
    const interval = setInterval(() => setGreeting(getGreeting()), 60000);
    return () => clearInterval(interval);
  }, []);

  const isToday = useMemo(() => {
    const todayISO = toISODateLocal(new Date());
    return (selectedDate ?? todayISO) === todayISO;
  }, [selectedDate]);

  const localStyles = useMemo(
    () =>
      StyleSheet.create({
        introText: {
          ...Typography.headlineSmall,
          color: colors.onGradient,
          fontFamily: FontFamilies.regular,
          paddingHorizontal: Spacing.md,
          paddingTop: Spacing.xs,
          paddingBottom: Spacing.md,
          textAlign: "center",
        },
        statusRow: {
          flexDirection: "row",
          alignItems: "center",
          paddingHorizontal: Spacing.md,
          paddingBottom: Spacing.sm,
          gap: Spacing.sm,
          position: "absolute",
          bottom: -20,
          left: "30%",
          right: 0,
        },
        statusText: {
          ...Typography.bodySmall,
          color: colors.onGradient,
          opacity: 0.85,
          fontFamily: FontFamilies.regular,
        },
        emptyText: {
          ...Typography.bodyLarge,
          color: colors.onGradient,
          fontFamily: FontFamilies.regular,
          textAlign: "center",
          paddingHorizontal: Spacing.lg,
          paddingBottom: Spacing.md,
          opacity: 0.9,
        },
        addEntryButton: {
          marginHorizontal: Spacing.md,
          marginBottom: Spacing.md,
          backgroundColor: colors.tint,
          borderRadius: 12,
          borderWidth: 1,
          borderColor: colors.onGradient,
          paddingVertical: Spacing.md,
          alignItems: "center",
          justifyContent: "center",
        },
        addEntryButtonText: {
          ...Typography.labelLarge,
          color: colors.buttonText,
          fontFamily: FontFamilies.regular,
        },
      }),
    [colors]
  );

  useFocusEffect(
    useCallback(() => {
      setSeason(todaySeason);
    }, [setSeason, todaySeason])
  );

  const dateISO = selectedDate ?? toISODateLocal(new Date());
  const {
    entries,
    datesWithEntries,
    isLoading,
    isSyncing,
    isOnline,
    addEntries,
    deleteEntry,
    updateEntry,
  } = useWeatherEntries(dateISO);

  const [isFormVisible, setIsFormVisible] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [editingEntry, setEditingEntry] = useState<LocalWeatherEntry | null>(
    null
  );

  const handleDayPress = (day: DateData) => {
    setSelectedDate(day.dateString);
    setIsCalendarVisible(false);
  };

  useEffect(() => {
    setIsFormVisible(false);
    setEditingEntry(null);
  }, [dateISO]);

  const closeForm = useCallback(() => {
    setIsFormVisible(false);
    setEditingEntry(null);
  }, []);

  const handleSaveEntries = useCallback(
    async (newEntries: WeatherEntryType[]) => {
      setIsSaving(true);
      try {
        await addEntries(newEntries);
        closeForm();
      } finally {
        setIsSaving(false);
      }
    },
    [addEntries, closeForm]
  );

  const handleUpdateEntry = useCallback(
    async (newEntries: WeatherEntryType[]) => {
      if (!editingEntry) return;
      if (newEntries.length < 1) return;
      setIsSaving(true);
      try {
        await updateEntry(editingEntry, newEntries[0]);
        closeForm();
      } finally {
        setIsSaving(false);
      }
    },
    [closeForm, editingEntry, updateEntry]
  );

  const renderEntryItem = useCallback(
    ({ item: e }: { item: LocalWeatherEntry }) => (
      <View style={{ paddingHorizontal: Spacing.md }}>
        <WeatherEntry
          entry={e}
          onDelete={deleteEntry}
          onEdit={(entry) => {
            setEditingEntry(entry);
            setIsFormVisible(true);
          }}
        />
      </View>
    ),
    [deleteEntry]
  );

  const headerContent = (
    <>
      <Header
        selectedDate={dateISO}
        onChangeDate={setSelectedDate}
        onOpenCalendar={() => setIsCalendarVisible(true)}
      />

      {(!isOnline || isLoading || isSyncing) && (
        <View style={localStyles.statusRow}>
          {isSyncing ? (
            <ActivityIndicator size="small" color={colors.onGradient} />
          ) : null}
          <Text style={localStyles.statusText}>
            {!isOnline
              ? "Offline – tallennetaan laitteelle."
              : isSyncing
                ? "Synkronoidaan…"
                : ""}
          </Text>
        </View>
      )}

      <Text style={localStyles.introText}>
        {isToday ? `${greeting}, ${question}` : "Sää oli:"}
      </Text>
    </>
  );

  return (
    <ScreenBackground season={todaySeason}>
      <FlatList
        style={{ flex: 1 }}
        data={entries}
        keyExtractor={(item) => item.id}
        keyboardShouldPersistTaps="always"
        contentContainerStyle={{
          paddingTop: Spacing.xxl,
          paddingBottom: Spacing.xxl,
        }}
        ListHeaderComponent={headerContent}
        renderItem={renderEntryItem}
        ListEmptyComponent={
          isLoading ? (
            <ActivityIndicator color={colors.onGradient} />
          ) : (
            <Text style={localStyles.emptyText}>
              Ei merkintöjä tältä päivältä.
            </Text>
          )
        }
        ListFooterComponent={
          !isLoading ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Lisää uusi merkintä"
              onPress={() => {
                setEditingEntry(null);
                setIsFormVisible(true);
              }}
              style={localStyles.addEntryButton}
            >
              <Text style={localStyles.addEntryButtonText}>
                Lisää uusi merkintä
              </Text>
            </Pressable>
          ) : null
        }
        removeClippedSubviews={true}
        initialNumToRender={6}
        windowSize={7}
        maxToRenderPerBatch={10}
        updateCellsBatchingPeriod={50}
      />

      <CalendarModal
        visible={isCalendarVisible}
        onClose={() => setIsCalendarVisible(false)}
        datesWithEntries={datesWithEntries}
        selectedDate={dateISO}
        onDayPress={handleDayPress}
      />

      {isFormVisible ? (
        <WeatherEntryModal
          visible
          title={editingEntry ? "Muokkaa merkintää" : "Uusi merkintä"}
          selectedDate={dateISO}
          onClose={closeForm}
          onSave={editingEntry ? handleUpdateEntry : handleSaveEntries}
          isSaving={isSaving}
          allowAddAnother={!editingEntry}
          submitLabel={editingEntry ? "Tallenna muutokset" : "Tallenna"}
          timeMs={editingEntry?.createdAt}
          initialEntries={editingEntry ? [entryToForm(editingEntry)] : undefined}
        />
      ) : null}
    </ScreenBackground>
  );
}
