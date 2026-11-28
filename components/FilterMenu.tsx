import { Ionicons } from "@expo/vector-icons";
import { useRef, useState } from "react";
import {
  Dimensions,
  Modal,
  Pressable,
  ScrollView,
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

export type FilterMenuItem = {
  key: string;
  title: string;
  disabled?: boolean;
  onPress?: () => void;
};

type AnchorBox = { x: number; y: number; width: number; height: number };

/**
 * Dropdown whose panel matches the button width and toggles on every press.
 * Paper's Menu keeps an invisible overlay after close and sizes to its content.
 */
export default function FilterMenu({
  label,
  selected,
  accessibilityLabel,
  items,
}: {
  label: string;
  selected: boolean;
  accessibilityLabel: string;
  items: FilterMenuItem[];
}) {
  const colors = useThemeColors();
  const anchorRef = useRef<View>(null);
  const [open, setOpen] = useState(false);
  const [box, setBox] = useState<AnchorBox | null>(null);

  const close = () => setOpen(false);

  const toggle = () => {
    if (open) {
      close();
      return;
    }
    anchorRef.current?.measureInWindow((x, y, width, height) => {
      if (width <= 0 || height <= 0) return;
      setBox({ x, y, width, height });
      setOpen(true);
    });
  };

  const windowHeight = Dimensions.get("window").height;
  const spaceBelow = box ? windowHeight - (box.y + box.height) : 0;
  const openUpward = box ? spaceBelow < 220 && box.y > spaceBelow : false;
  const maxHeight = box
    ? Math.max(120, Math.min(360, (openUpward ? box.y : spaceBelow) - 12))
    : 360;

  return (
    <View ref={anchorRef} collapsable={false} style={styles.anchor}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        accessibilityState={{ expanded: open }}
        onPress={toggle}
        style={[
          styles.chip,
          { borderColor: "rgba(247, 251, 255, 0.35)" },
          selected && styles.chipSelected,
        ]}
      >
        <Text
          style={[styles.chipText, { color: colors.onGradient }]}
          numberOfLines={1}
        >
          {label}
        </Text>
        <Ionicons
          name={open ? "chevron-up" : "chevron-down"}
          size={16}
          color={colors.onGradient}
        />
      </Pressable>
      <Modal
        visible={open}
        transparent
        animationType="none"
        onRequestClose={close}
      >
        <View style={styles.modalFill}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Sulje valikko"
            style={StyleSheet.absoluteFill}
            onPress={close}
          />
          {box ? (
            <View
              style={[
                styles.panel,
                {
                  width: box.width,
                  left: box.x,
                  backgroundColor: colors.card,
                  maxHeight,
                  ...(openUpward
                    ? { bottom: windowHeight - box.y + 4 }
                    : { top: box.y + box.height + 4 }),
                },
              ]}
            >
              <ScrollView keyboardShouldPersistTaps="handled" bounces={false}>
                {items.map((item) =>
                  item.disabled ? (
                    <Text
                      key={item.key}
                      style={[styles.heading, { color: colors.text }]}
                    >
                      {item.title}
                    </Text>
                  ) : (
                    <Pressable
                      key={item.key}
                      accessibilityRole="button"
                      onPress={() => {
                        close();
                        item.onPress?.();
                      }}
                      style={styles.item}
                    >
                      <Text
                        style={[styles.itemText, { color: colors.text }]}
                        numberOfLines={2}
                      >
                        {item.title}
                      </Text>
                    </Pressable>
                  )
                )}
              </ScrollView>
            </View>
          ) : null}
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  anchor: {
    width: "100%",
  },
  chip: {
    width: "100%",
    minHeight: 48,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.sm,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.xs,
  },
  chipSelected: {
    backgroundColor: "rgba(143, 180, 184, 0.35)",
    borderColor: "#FFFFFF",
  },
  chipText: {
    ...Typography.labelMedium,
    fontFamily: FontFamilies.regular,
    textAlign: "center",
    flexShrink: 1,
  },
  modalFill: {
    flex: 1,
  },
  panel: {
    position: "absolute",
    borderRadius: BorderRadius.lg,
    overflow: "hidden",
    ...Shadows.lg,
  },
  heading: {
    ...Typography.labelSmall,
    fontFamily: FontFamilies.regular,
    opacity: 0.55,
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.xs,
  },
  item: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    minHeight: 44,
    justifyContent: "center",
  },
  itemText: {
    ...Typography.bodyMedium,
    fontFamily: FontFamilies.regular,
  },
});
