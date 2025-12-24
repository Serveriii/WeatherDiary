import { useCallback, useEffect, useMemo, useState } from "react";
import {
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { DateData } from "react-native-calendars";
import { ActivityIndicator } from "react-native-paper";
import CalendarModal from "../components/CalendarModal";
import Header from "../components/Header";
import WeatherEntry from "../components/WeatherEntry";
import WeatherEntryForm from "../components/WeatherEntryForm";
import { LocalWeatherEntry, WeatherEntryType } from "../constants/ObjectTypes";
import { useThemeColors } from "../constants/ThemeColors";
import { useWeatherEntries } from "../hooks/useWeatherEntries";
import { Spacing, Typography } from "../styles/globalStyles";
import { FontFamilies } from "../utils/fonts";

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

export default function Index() {
  const colors = useThemeColors();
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
          color: colors.text,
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
          color: colors.text,
          opacity: 0.85,
          fontFamily: FontFamilies.regular,
        },
        addEntryButton: {
          marginHorizontal: Spacing.md,
          marginBottom: Spacing.md,
          backgroundColor: colors.tint,
          borderRadius: 12,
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
    // You can add navigation or other logic here
  };

  useEffect(() => {
    // reset visibility on date change; we'll re-open automatically if empty after load
    setIsFormVisible(false);
    setEditingEntry(null);
  }, [dateISO]);

  useEffect(() => {
    if (!isLoading) {
      // Only auto-show create form when there are no entries and we're not editing.
      if (!editingEntry) setIsFormVisible(entries.length === 0);
    }
  }, [isLoading, entries.length, dateISO, editingEntry]);

  const handleSaveEntries = useCallback(
    async (newEntries: WeatherEntryType[]) => {
      setIsSaving(true);
      try {
        await addEntries(newEntries);
        setIsFormVisible(false);
      } finally {
        setIsSaving(false);
      }
    },
    [addEntries]
  );

  const handleUpdateEntry = useCallback(
    async (newEntries: WeatherEntryType[]) => {
      if (!editingEntry) return;
      if (newEntries.length < 1) return;
      setIsSaving(true);
      try {
        await updateEntry(editingEntry, newEntries[0]);
        setEditingEntry(null);
      } finally {
        setIsSaving(false);
      }
    },
    [editingEntry, updateEntry]
  );

  const renderEntryItem = useCallback(
    ({ item: e }: { item: LocalWeatherEntry }) => (
      <View style={{ paddingHorizontal: Spacing.md }}>
        <WeatherEntry
          entry={e}
          onDelete={deleteEntry}
          onEdit={(entry) => {
            setIsFormVisible(false);
            setEditingEntry(entry);
          }}
        />

        {editingEntry?.id === e.id ? (
          <WeatherEntryForm
            selectedDate={dateISO}
            onSave={handleUpdateEntry}
            isSaving={isSaving}
            allowAddAnother={false}
            submitLabel="Tallenna muutokset"
            timeMs={e.createdAt}
            initialEntries={[
              {
                temperature: String(e.temperature ?? ""),
                description: e.description ?? "",
                location: e.location ?? "",
                time: new Date(e.createdAt).toLocaleTimeString("fi-FI", {
                  hour: "2-digit",
                  minute: "2-digit",
                  hour12: false,
                }),
                sunny: Boolean(e.sunny),
                overcast: Boolean(e.overcast),
                cloudy: Boolean(e.cloudy),
                rainy: Boolean(e.rainy),
                snowy: Boolean(e.snowy),
                windy: Boolean(e.windy),
                foggy: Boolean(e.foggy),
                thunderstorm: Boolean(e.thunderstorm),
              },
            ]}
            onCancel={() => setEditingEntry(null)}
          />
        ) : null}
      </View>
    ),
    [
      dateISO,
      deleteEntry,
      editingEntry?.id,
      handleUpdateEntry,
      isSaving,
      setEditingEntry,
      setIsFormVisible,
    ]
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
            <ActivityIndicator size="small" color={colors.text} />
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
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <FlatList
        data={entries}
        keyExtractor={(item) => item.id}
        keyboardShouldPersistTaps="always"
        contentContainerStyle={{ paddingVertical: Spacing.xxl }}
        ListHeaderComponent={headerContent}
        renderItem={renderEntryItem}
        ListFooterComponent={
          <>
            {/* Add-entry toggle (only when there are already entries) */}
            {!isFormVisible && !editingEntry && entries.length > 0 ? (
              <Pressable
                onPress={() => setIsFormVisible(true)}
                style={localStyles.addEntryButton}
              >
                <Text style={localStyles.addEntryButtonText}>
                  Lisää uusi merkintä
                </Text>
              </Pressable>
            ) : null}

            {/* Form (auto-visible when empty day) */}
            {isFormVisible && !editingEntry ? (
              <WeatherEntryForm
                selectedDate={dateISO}
                onSave={handleSaveEntries}
                isSaving={isSaving}
                onCancel={
                  entries.length > 0 ? () => setIsFormVisible(false) : undefined
                }
              />
            ) : null}
          </>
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
    </KeyboardAvoidingView>
  );
}
