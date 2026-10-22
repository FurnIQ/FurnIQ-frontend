// components/estimator/DeliveryOptions.tsx
import React from "react";
import { View, Text, StyleSheet, Pressable } from "react-native";
import NumberField from "../NumberField";
import { scale } from "../../utils/responsive";
import { COLORS, FONTS } from "../../theme";
import { formatNumber } from "../../utils/format";

type Zone = "within" | "outside";

type DeliveryOptionsProps = {
  value: number | null;
  onChange: (value: number | null) => void;
  stateName: string | null;
  prices: { within: number | null; outside: number | null };
  defaultZone: Zone;
  onSetPrices?: () => void;
};

// Body of the Delivery accordion card. Maps to deliveryCost in POST /estimate.
//
// PRESETS (shown but NOT selectable yet), what they need before they can be enabled:
//  - label:  "Within {state}" / "Outside {state}", where {state} is the state saved on the
//            workshop-hub screen (backend stores hub state + city). Until that screen exists
//            the labels are hardcoded to "Lagos" below.
//  - amount: the user's own delivery prices. Where they come from is undecided: settings
//            screen first, last job as fallback (settings take precedence). Delivery prices
//            may be local-only for now. Until an amount exists the row stays disabled and
//            shows "Not set".
//  - when both exist: make the row Pressable, add `selected` + `onSelect` props (the screen
//            owns which one is picked), and fill `value` from the chosen preset's amount.
// Manual entry is the only working option for now, so it is always shown as selected.
const PRESETS: { key: string; label: string; amount: number | null }[] = [
  { key: "within", label: "Within Lagos", amount: null },
  { key: "outside", label: "Outside Lagos", amount: null },
];

export default function DeliveryOptions({
  value,
  onChange,
  stateName,
  prices,
  defaultZone,
  onSetPrices,
}: DeliveryOptionsProps) {
  const place = stateName ?? "your state";
  const zones: { key: Zone; label: string }[] = [
    { key: "within", label: `Within ${place}` },
    { key: "outside", label: `Outside ${place}` },
  ];
  const matching = zones
    .filter((z) => prices[z.key] !== null && prices[z.key] === value)
    .map((z) => z.key);
  const activeZone: Zone | null =
    matching.length === 0
      ? null
      : matching.includes(defaultZone)
        ? defaultZone
        : matching[0];

  return (
    <View style={styles.container}>
      {zones.map((zone) => {
        const price = prices[zone.key];
        const selected = activeZone === zone.key;
        return (
          <Pressable
            key={zone.key}
            onPress={() => (price !== null ? onChange(price) : onSetPrices?.())}
            accessibilityRole="button"
            style={[
              styles.row,
              price === null && styles.rowDisabled,
              selected && styles.rowSelected,
            ]}
          >
            <Text
              style={[styles.rowTitle, selected && styles.rowTitleSelected]}
            >
              {zone.label}
            </Text>
            <Text
              style={[styles.rowAmount, selected && styles.rowAmountSelected]}
            >
              {price !== null ? `₦ ${formatNumber(price)}` : "Set price"}
            </Text>
          </Pressable>
        );
      })}

      <View style={[styles.row, activeZone === null && styles.rowSelected]}>
        <Text
          style={[
            styles.rowTitle,
            activeZone === null && styles.rowTitleSelected,
          ]}
        >
          Manual entry
        </Text>
        <Text
          style={[
            styles.rowAmount,
            activeZone === null && styles.rowAmountSelected,
          ]}
        >
          Custom
        </Text>
      </View>

      <NumberField
        label="Delivery cost (₦)"
        value={value}
        onChange={onChange}
        placeholder="0"
        variant="large"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { width: "100%", gap: scale(8) },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: scale(14),
    paddingHorizontal: scale(16),
    borderRadius: scale(8),
    borderWidth: 1,
    borderColor: COLORS.neutrals[300],
    backgroundColor: COLORS.brand.surface.light[100],
  },
  rowDisabled: { opacity: 0.5 },
  rowSelected: {
    backgroundColor: COLORS.brand.surface.dark[600],
    borderColor: COLORS.brand.surface.dark[600],
  },
  rowTitle: {
    fontFamily: FONTS.inter.medium,
    fontSize: scale(14),
    color: COLORS.text.light.primary,
  },
  rowTitleSelected: { color: COLORS.text.dark.primary },
  rowAmount: {
    fontFamily: FONTS.inter.medium,
    fontSize: scale(14),
    color: COLORS.neutrals[400],
  },
  rowAmountSelected: { color: COLORS.brand.primaryAccent[500] },
});
