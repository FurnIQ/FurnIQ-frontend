// components/settings/DeliveryZones.tsx
//
// Body of the "Delivery zone" row. Two zones, "Within {state}" and "Outside {state}", each with
// its own price shown inline. Tapping a zone makes it the default AND opens that zone's price
// field (as Anjola described: whichever is tapped gets its own input). The estimator's Delivery
// presets read these prices.
//
// The state comes from the hub screen; until it is set the zones read "your state".
import React from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import Svg, { Path } from "react-native-svg";
import NumberField from "../NumberField";
import { formatNumber } from "../../utils/format";
import { scale } from "../../utils/responsive";
import { COLORS, FONTS } from "../../theme";
import type { DeliveryZone } from "../../store/workshopSettingsStore";

type DeliveryZonesProps = {
  stateName: string | null;
  defaultZone: DeliveryZone;
  prices: { within: number | null; outside: number | null };
  onSelectZone: (zone: DeliveryZone) => void;
  onPriceChange: (zone: DeliveryZone, price: number | null) => void;
};

export default function DeliveryZones({
  stateName,
  defaultZone,
  prices,
  onSelectZone,
  onPriceChange,
}: DeliveryZonesProps) {
  const place = stateName ?? "your state";
  const zones: { key: DeliveryZone; label: string }[] = [
    { key: "within", label: `Within ${place}` },
    { key: "outside", label: `Outside ${place}` },
  ];

  return (
    <View style={styles.container}>
      {zones.map((zone) => {
        const selected = defaultZone === zone.key;
        const price = prices[zone.key];

        return (
          <View key={zone.key} style={styles.zone}>
            <Pressable
              onPress={() => onSelectZone(zone.key)}
              accessibilityRole="radio"
              accessibilityState={{ selected }}
              style={[styles.option, selected && styles.optionSelected]}
            >
              <Text
                style={[
                  styles.optionLabel,
                  selected && styles.optionLabelSelected,
                ]}
              >
                {zone.label}
              </Text>

              <View style={styles.optionRight}>
                <Text
                  style={[
                    styles.optionPrice,
                    selected && styles.optionPriceSelected,
                  ]}
                >
                  {price !== null ? `₦ ${formatNumber(price)}` : "Set price"}
                </Text>
                {selected && (
                  <Svg
                    width={scale(18)}
                    height={scale(14)}
                    viewBox="0 0 18 14"
                    fill="none"
                  >
                    <Path
                      d="M1.5 7.5L6.5 12.5L16.5 1.5"
                      stroke={COLORS.brand.primaryAccent[400]}
                      strokeWidth={2}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </Svg>
                )}
              </View>
            </Pressable>

            {selected && (
              <NumberField
                label={`${zone.label} price (₦)`}
                value={price}
                onChange={(next) => onPriceChange(zone.key, next)}
                placeholder="0"
                variant="large"
              />
            )}
          </View>
        );
      })}

      {stateName === null && (
        <Text style={styles.hint}>
          Set your workshop location to name these zones.
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { width: "100%", gap: scale(12) },
  zone: { gap: scale(12) },
  option: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: scale(12),
    paddingVertical: scale(12),
    paddingHorizontal: scale(16),
    borderRadius: scale(10),
    borderWidth: 1,
    borderColor: COLORS.neutrals[300],
    // borderStyle: "dashed",
    backgroundColor: "transparent",
  },
  optionSelected: {
    backgroundColor: COLORS.brand.surface.dark[600],
    borderColor: COLORS.brand.surface.dark[600],
  },
  optionLabel: {
    flex: 1,
    fontFamily: FONTS.inter.medium,
    fontSize: scale(14),
    color: COLORS.text.light.secondary,
  },
  optionLabelSelected: { color: COLORS.text.dark.primary },
  optionRight: { flexDirection: "row", alignItems: "center", gap: scale(10) },
  optionPrice: {
    fontFamily: FONTS.inter.regular,
    fontSize: scale(13),
    color: COLORS.text.light.muted,
  },
  optionPriceSelected: { color: COLORS.brand.primaryAccent[400] },
  hint: {
    fontFamily: FONTS.inter.regular,
    fontSize: scale(12),
    color: COLORS.text.light.muted,
  },
});
