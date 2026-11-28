import { LinearGradient } from "expo-linear-gradient";
import { ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import { SEASON_BACKDROPS } from "../constants/seasonBackdrops";
import { useBackdrop } from "../contexts/BackdropContext";
import { SeasonId } from "../utils/reviewStats";

/**
 * Opaque seasonal gradient so an inactive tab underneath cannot show through.
 */
export default function ScreenBackground({
  season,
  children,
}: {
  season?: SeasonId;
  children: ReactNode;
}) {
  const { season: activeSeason } = useBackdrop();
  const gradient = SEASON_BACKDROPS[season ?? activeSeason];

  return (
    <View style={[styles.fill, { backgroundColor: gradient.start }]}>
      <LinearGradient
        colors={[gradient.start, gradient.end]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  fill: {
    flex: 1,
  },
});
