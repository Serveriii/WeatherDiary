import { Ionicons } from "@expo/vector-icons";
import { useEffect, useMemo } from "react";
import {
  Dimensions,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Modal, Portal } from "react-native-paper";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { WeatherEntryType } from "../constants/ObjectTypes";
import { useThemeColors } from "../constants/ThemeColors";
import { BorderRadius, Spacing, Typography } from "../styles/globalStyles";
import { FontFamilies } from "../utils/fonts";
import WeatherEntryForm, { EntryFormData } from "./WeatherEntryForm";

const { height: SCREEN_HEIGHT } = Dimensions.get("window");

type WeatherEntryModalProps = {
  visible: boolean;
  title: string;
  selectedDate: string;
  onClose: () => void;
  onSave: (entries: WeatherEntryType[]) => void | Promise<void>;
  isSaving?: boolean;
  allowAddAnother?: boolean;
  submitLabel?: string;
  timeMs?: number;
  initialEntries?: EntryFormData[];
};

export default function WeatherEntryModal({
  visible,
  title,
  selectedDate,
  onClose,
  onSave,
  isSaving = false,
  allowAddAnother = true,
  submitLabel = "Tallenna",
  timeMs,
  initialEntries,
}: WeatherEntryModalProps) {
  const colors = useThemeColors();
  const translateY = useSharedValue(SCREEN_HEIGHT);

  useEffect(() => {
    translateY.value = withTiming(visible ? 0 : SCREEN_HEIGHT, {
      duration: visible ? 400 : 300,
      easing: visible ? Easing.out(Easing.cubic) : Easing.in(Easing.cubic),
    });
  }, [visible, translateY]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  const styles = useMemo(
    () =>
      StyleSheet.create({
        overlay: {
          flex: 1,
          justifyContent: "flex-end",
          backgroundColor: "transparent",
        },
        backdrop: {
          ...StyleSheet.absoluteFillObject,
          backgroundColor: "rgba(0, 0, 0, 0.45)",
        },
        sheet: {
          backgroundColor: colors.background,
          borderTopLeftRadius: BorderRadius.xl,
          borderTopRightRadius: BorderRadius.xl,
          maxHeight: SCREEN_HEIGHT * 0.92,
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
        },
        header: {
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
          paddingHorizontal: Spacing.md,
          paddingVertical: Spacing.md,
          borderBottomWidth: 1,
          borderBottomColor: colors.border,
        },
        title: {
          ...Typography.titleLarge,
          color: colors.text,
          fontFamily: FontFamilies.regular,
          flex: 1,
        },
        closeButton: {
          padding: Spacing.xs,
        },
        scroll: {
          maxHeight: SCREEN_HEIGHT * 0.78,
        },
      }),
    [colors]
  );

  return (
    <Portal>
      <Modal
        visible={visible}
        onDismiss={onClose}
        contentContainerStyle={styles.overlay}
        dismissable
      >
        <Pressable style={styles.backdrop} onPress={onClose} />
        <Animated.View style={[styles.sheet, animatedStyle]}>
          <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : undefined}
          >
            <View style={styles.header}>
              <Text style={styles.title}>{title}</Text>
              <Pressable
                onPress={onClose}
                style={styles.closeButton}
                accessibilityRole="button"
                accessibilityLabel="Sulje"
              >
                <Ionicons name="close" size={24} color={colors.text} />
              </Pressable>
            </View>
            <ScrollView
              style={styles.scroll}
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={{ paddingBottom: Spacing.lg }}
            >
              <WeatherEntryForm
                selectedDate={selectedDate}
                onSave={onSave}
                onCancel={onClose}
                isSaving={isSaving}
                allowAddAnother={allowAddAnother}
                submitLabel={submitLabel}
                timeMs={timeMs}
                initialEntries={initialEntries}
              />
            </ScrollView>
          </KeyboardAvoidingView>
        </Animated.View>
      </Modal>
    </Portal>
  );
}
