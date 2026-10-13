// components/estimator/MaterialsPricing.tsx
import React from "react";
import { View, Text, StyleSheet } from "react-native";
import NumberField from "../NumberField";
import { scale } from "../../utils/responsive";
import { COLORS, FONTS } from "../../theme";
import { formatNumber } from "../../utils/format";
import { MaterialBreakdown } from "../../services/materialService";
import { calcMaterialCost } from "../../utils/computeQuote";

// price per material, keyed the same as breakdown (e.g. { Formica: 8000 }), null = not entered yet
export type MaterialPrices = Record<string, number | null>;

// ASSUMPTION (unconfirmed with Wale): price is per board, multiplied by boardsNeeded.
// The screen uses this for the collapsed header value and the live Grand Total, so it is
// exported. Fold it into computeQuote() once Wale's formulas arrive.

type MaterialsPricingProps = {
  breakdown: MaterialBreakdown;
  prices: MaterialPrices;
  onPriceChange: (material: string, price: number | null) => void;
};

// Body of the Materials accordion card. Controlled: the screen owns the prices.
// Pass bodyStyle={{ padding: 0 }} to AccordionCard so the subtotal strip can bleed to the edges.
// Prices map to materialPrices in POST /estimate (every material in the breakdown needs one).
export default function MaterialsPricing({
  breakdown,
  prices,
  onPriceChange,
}: MaterialsPricingProps) {
  const subtotal = calcMaterialCost(breakdown, prices);

  return (
    <View style={styles.container}>
      <View style={styles.table}>
        <View style={styles.row}>
          <Text style={[styles.headerCell, styles.colMaterial]}>MATERIAL</Text>
          <Text style={[styles.headerCell, styles.colQty]}>QTY</Text>
          <Text style={[styles.headerCell, styles.colPrice]}>PRICE/PC</Text>
        </View>

        {Object.entries(breakdown).map(([material, totals]) => (
          <View key={material} style={styles.row}>
            <Text style={[styles.materialName, styles.colMaterial]}>
              {material}
            </Text>
            <Text style={[styles.qty, styles.colQty]}>
              x{totals.boardsNeeded}
            </Text>
            <View style={styles.colPrice}>
              <NumberField
                value={prices[material] ?? null}
                onChange={(price) => onPriceChange(material, price)}
                placeholder="0"
                variant="compact"
              />
            </View>
          </View>
        ))}
      </View>

      <View style={styles.subtotalStrip}>
        <Text style={styles.subtotalLabel}>Materials subtotal</Text>
        <Text style={styles.subtotalValue}>₦ {formatNumber(subtotal)}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { width: "100%", bottom: scale(-16) },
  table: {
    paddingHorizontal: scale(16),
    paddingVertical: scale(16),
    gap: scale(12),
  },
  row: { flexDirection: "row", alignItems: "center", gap: scale(8) },
  colMaterial: { flex: 3 },
  colQty: { flex: 1.5, textAlign: "justify" },
  colPrice: { flex: 3 },
  headerCell: {
    fontFamily: FONTS.inter.regular,
    fontSize: scale(12),
    letterSpacing: scale(1),
    color: COLORS.text.light.muted,
  },
  materialName: {
    fontFamily: FONTS.inter.regular,
    fontSize: scale(12),
    color: COLORS.text.light.primary,
  },
  qty: {
    fontFamily: FONTS.inter.regular,
    fontSize: scale(12),
    color: COLORS.text.light.primary,
  },
  subtotalStrip: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: scale(12),
    paddingHorizontal: scale(24),
    backgroundColor: COLORS.brand.surface.light[100],
    marginHorizontal: scale(-16),
  },
  subtotalLabel: {
    fontFamily: FONTS.inter.regular,
    fontSize: scale(12),
    color: COLORS.text.light.secondary,
  },
  subtotalValue: {
    fontFamily: FONTS.inter.medium,
    fontSize: scale(14),
    color: COLORS.text.light.primary,
  },
});
