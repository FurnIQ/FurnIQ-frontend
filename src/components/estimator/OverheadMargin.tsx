// components/estimator/OverheadMargin.tsx
import React from "react";
import { View } from "react-native";
import NumberField from "../NumberField";
import { scale } from "../../utils/responsive";

type OverheadMarginProps = {
  overhead: number | null;
  profitMargin: number | null;
  onOverheadChange: (value: number | null) => void;
  onProfitMarginChange: (value: number | null) => void;
};

// Body of the Overhead & Margin accordion card. Controlled: the screen owns both values.
// Map to overheadPercent and profitMarginPercent in POST /estimate.
export default function OverheadMargin({
  overhead,
  profitMargin,
  onOverheadChange,
  onProfitMarginChange,
}: OverheadMarginProps) {
  return (
    <View style={{ width: "100%", gap: scale(16) }}>
      <NumberField
        label="Overhead (%)"
        value={overhead}
        onChange={onOverheadChange}
        allowDecimals
        placeholder="0"
        variant="large"
      />
      <NumberField
        label="Profit margin (%)"
        value={profitMargin}
        onChange={onProfitMarginChange}
        allowDecimals
        placeholder="0"
        variant="large"
      />
    </View>
  );
}
