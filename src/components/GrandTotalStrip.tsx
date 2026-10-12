// components/GrandTotalStrip.tsx
import React from "react";
import { View, Text, StyleSheet } from "react-native";
import Svg, { Path } from "react-native-svg";
import { scale } from "../utils/responsive";
import { COLORS, FONTS } from "../theme";
import { formatNumber } from "../utils/format";

type GrandTotalStripProps = {
  total: number | null; // null = nothing to total yet, shows a dash
  clientName: string;
  furnitureType: string;
};

// Torn top edge. Each number is a tooth height (0 = high point, higher = deeper dip).
// Tweak the array freely to match the Figma teeth.
const TEETH = [0, 9, 1, 10, 0, 8, 1, 10, 0, 9, 1, 8, 0];
const VIEW_W = 356;
const EDGE_H = 12;

function buildEdgePath() {
  const step = VIEW_W / (TEETH.length - 1);
  const pts = TEETH.map((y, i) => `L${(i * step).toFixed(1)} ${y}`).join(" ");
  return `M0 ${EDGE_H} ${pts} L${VIEW_W} ${EDGE_H} Z`;
}

const EDGE_PATH = buildEdgePath();

export default function GrandTotalStrip({
  total,
  clientName,
  furnitureType,
}: GrandTotalStripProps) {
  return (
    <View style={styles.wrapper}>
      <Svg
        width="100%"
        height={scale(14)}
        viewBox={`0 0 ${VIEW_W} ${EDGE_H}`}
        preserveAspectRatio="none"
        style={styles.edge}
      >
        <Path d={EDGE_PATH} fill={COLORS.brand.primaryAccent[900]} />
      </Svg>

      <View style={styles.body}>
        <View style={styles.left}>
          <Text style={styles.label}>GRAND TOTAL</Text>
          <Text style={styles.sub} numberOfLines={1}>
            {clientName}
          </Text>
          <Text style={styles.sub} numberOfLines={1}>
            {furnitureType}
          </Text>
        </View>

        <View style={styles.right}>
          <Text
            style={styles.value}
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.5}
          >
            {total === null ? "—" : `₦${formatNumber(total)}`}
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { width: "100%" },
  edge: { marginBottom: -1 },
  body: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: scale(12),
    paddingTop: scale(28),
    paddingBottom: scale(32),
    paddingHorizontal: scale(24),
    backgroundColor: COLORS.brand.primaryAccent[900],
  },
  left: { flexShrink: 1, gap: scale(2), maxWidth: "45%" },
  label: {
    fontFamily: FONTS.inter.medium,
    fontSize: scale(14),
    letterSpacing: scale(1),
    color: COLORS.neutrals[300],
  },
  sub: {
    fontFamily: FONTS.inter.regular,
    fontSize: scale(14),
    color: COLORS.neutrals[500],
  },
  right: { flex: 1, alignItems: "flex-end" },
  value: {
    fontFamily: FONTS.fraunces.bold,
    fontSize: scale(40),
    color: COLORS.brand.primaryAccent[400],
    textAlign: "right",
  },
});
