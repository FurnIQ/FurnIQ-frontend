// components/settings/GrainNote.tsx
//
// The reassurance line under the default rates. Anjola's rule: "Forge" in the old Figma means
// Grain, and Grain is always sage + bold wherever it appears in real copy.
import React from "react";
import { View, Text, StyleSheet } from "react-native";
import Svg, { Circle, Defs, RadialGradient, Stop } from "react-native-svg";
import { scale } from "../../utils/responsive";
import { COLORS, FONTS } from "../../theme";

function GrainOrb({ size }: { size: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Defs>
        <RadialGradient id="grainOrb" cx="35%" cy="30%" r="75%">
          <Stop offset="0%" stopColor={COLORS.brand.secondaryAccent[200]} />
          <Stop offset="55%" stopColor={COLORS.brand.secondaryAccent[400]} />
          <Stop offset="100%" stopColor={COLORS.brand.secondaryAccent[700]} />
        </RadialGradient>
      </Defs>
      <Circle cx={12} cy={12} r={11} fill="url(#grainOrb)" />
    </Svg>
  );
}

export default function GrainNote() {
  return (
    <View style={styles.container}>
      <View style={styles.orb}>
        <GrainOrb size={scale(24)} />
      </View>
      <Text style={styles.text}>
        <Text style={styles.grain}>Grain</Text> uses these on every new job — so
        you never start from zero.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: scale(12),
    paddingVertical: scale(8),
  },
  orb: { paddingTop: scale(2) },
  text: {
    flex: 1,
    fontFamily: FONTS.fraunces.regular,
    fontSize: scale(14),
    letterSpacing: 0.6,
    color: COLORS.text.light.muted,
  },
  grain: {
    fontFamily: FONTS.fraunces.bold,
    color: COLORS.brand.secondaryAccent[500],
  },
});
