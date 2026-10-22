// components/settings/CreditsBlock.tsx
//
// The credits section at the top of My Workshop: eyebrow, the big balance number, "remaining",
// a Buy credits button, and a collapsible "What your balance covers" row (in place of a progress
// bar, which needs a "full" value the backend doesn't provide). The coverage lines come from
// utils/creditCoverage.ts, which reads constants/credits.ts, so cost changes flow through.
//
// `balance` is null while it is loading. When the balance is below the cheapest paid action the
// Buy button turns solid (it is the only useful thing left to press) and the coverage row says so.
import React, { useState } from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import SettingsRow from "./SettingsRow";
import { creditCoverage } from "../../utils/creditCoverage";
import { scale } from "../../utils/responsive";
import { COLORS, FONTS } from "../../theme";

type CreditsBlockProps = {
  balance: number | null;
  onBuy: () => void;
};

export default function CreditsBlock({ balance, onBuy }: CreditsBlockProps) {
  const [coverageOpen, setCoverageOpen] = useState(false);

  const coverage = balance !== null ? creditCoverage(balance) : null;
  const solidBuy = coverage !== null && !coverage.canDoAnything;

  return (
    <View style={styles.container}>
      <Text style={styles.eyebrow}>GRAIN CREDITS</Text>

      <View style={styles.balanceRow}>
        <View style={styles.balanceBlock}>
          <Text style={styles.number}>{balance === null ? "–" : balance}</Text>
          <Text style={styles.remaining}>remaining</Text>
        </View>

        <Pressable
          onPress={onBuy}
          accessibilityRole="button"
          style={[styles.buyBtn, solidBuy && styles.buyBtnSolid]}
        >
          <Text style={[styles.buyText, solidBuy && styles.buyTextSolid]}>
            Buy credits
          </Text>
        </Pressable>
      </View>

      <SettingsRow
        label="What your balance covers"
        expanded={coverageOpen}
        onToggle={() => setCoverageOpen((open) => !open)}
        bodyStyle={styles.coverageBody}
      >
        {coverage === null ? (
          <Text style={styles.muted}>Checking your balance…</Text>
        ) : !coverage.canDoAnything ? (
          <Text style={styles.muted}>Not enough for the next step yet.</Text>
        ) : (
          coverage.lines.map((line) => (
            <View key={line.key} style={styles.line}>
              <View style={styles.lineTexts}>
                <Text style={styles.lineLabel}>{line.label}</Text>
                <Text style={styles.lineDetail}>{line.detail}</Text>
              </View>
              <Text style={styles.lineCount}>×{line.count}</Text>
            </View>
          ))
        )}
      </SettingsRow>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { width: "100%", gap: scale(8) },
  eyebrow: {
    fontFamily: FONTS.inter.medium,
    fontSize: scale(12),
    letterSpacing: 0.8,
    color: COLORS.brand.secondaryAccent[400],
  },
  balanceRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
  },
  balanceBlock: { gap: scale(0) },
  number: {
    fontFamily: FONTS.fraunces.bold,
    fontSize: scale(40),
    lineHeight: scale(40),
    color: COLORS.brand.secondaryAccent[400],
  },
  remaining: {
    fontFamily: FONTS.inter.regular,
    fontSize: scale(12),
    color: COLORS.brand.secondaryAccent[400],
  },
  buyBtn: {
    paddingVertical: scale(8),
    paddingHorizontal: scale(16),
    borderRadius: scale(8),
    borderWidth: 1,
    borderColor: COLORS.brand.secondaryAccent[400],
    marginBottom: scale(2),
  },
  buyBtnSolid: { backgroundColor: COLORS.brand.secondaryAccent[400] },
  buyText: {
    fontFamily: FONTS.inter.medium,
    fontSize: scale(14),
    color: COLORS.brand.secondaryAccent[400],
  },
  buyTextSolid: { color: COLORS.text.dark.primary },
  coverageBody: { gap: scale(14) },
  muted: {
    fontFamily: FONTS.inter.regular,
    fontSize: scale(14),
    color: COLORS.text.light.muted,
  },
  line: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: scale(12),
  },
  lineTexts: { flex: 1, gap: scale(1) },
  lineLabel: {
    fontFamily: FONTS.inter.medium,
    fontSize: scale(13),
    color: COLORS.text.light.secondary,
  },
  lineDetail: {
    fontFamily: FONTS.inter.regular,
    fontSize: scale(12),
    color: COLORS.text.light.muted,
  },
  lineCount: {
    fontFamily: FONTS.inter.semiBold,
    fontSize: scale(12),
    color: COLORS.text.light.secondary,
  },
});
