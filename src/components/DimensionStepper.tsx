// components/DimensionStepper.tsx
import React, { useState, useEffect } from "react";
import { View, Text, TextInput, Pressable, StyleSheet } from "react-native";
import { COLORS, FONTS } from "../theme";
import { scale } from "../utils/responsive";
import Svg, { Path } from "react-native-svg";

type DimensionStepperProps = {
  label: string;
  value: number;
  unit: "mm" | "ft";
  step?: number;
  min?: number;
  max?: number;
  onChange: (value: number) => void;
  onErrorChange?: (hasError: boolean) => void;
};

const decimalsOf = (n: number) => {
  const s = String(n);
  return s.includes(".") ? s.split(".")[1].length : 0;
};

export default function DimensionStepper({
  label,
  value,
  unit,
  step = 1,
  min,
  max,
  onChange,
  onErrorChange,
}: DimensionStepperProps) {
  // mm is always whole numbers; ft allows up to 2 decimals (or finer if the step is)
  const decimals = unit === "mm" ? 0 : Math.max(2, decimalsOf(step));
  const roundToStep = (n: number) => Number(n.toFixed(decimals));
  const toDisplay = (n: number) => (n === 0 ? "" : String(roundToStep(n)));

  const [inputText, setInputText] = useState(toDisplay(value));
  const [error, setError] = useState<string | null>(null);
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    onErrorChange?.(!!error);
  }, [error]);

  // clean up incoming values that have too many decimals (e.g. ft -> mm gives 304.8)
  useEffect(() => {
    const rounded = roundToStep(value);
    if (rounded !== value) onChange(rounded);
  }, [value, unit]);

  // keep the text in sync when the parent changes the value (e.g. reset to 0)
  useEffect(() => {
    if (parseFloat(inputText) !== value && !(inputText === "" && value === 0)) {
      setInputText(toDisplay(value));
    }
  }, [value]);

  const validate = (n: number): string | null => {
    if (min !== undefined && n < min)
      return `Min ${min}${unit} for this furniture type`;
    if (max !== undefined && n > max)
      return `Max ${max}${unit} for this furniture type`;
    return null;
  };

  const handleTextChange = (raw: string) => {
    const text = unit === "mm" ? raw.replace(/[^0-9]/g, "") : raw;
    setInputText(text);
    const parsed = parseFloat(text);
    if (isNaN(parsed)) {
      setError(null);
      onChange(0);
      return;
    }
    const validationError = validate(parsed);
    setError(validationError);
    if (!validationError) {
      onChange(parsed);
    }
  };

  // incrementing only ever blocked by the upper bound — walking up from below min is fine, expected
  const handleIncrement = () => {
    const next = roundToStep(value + step);
    if (max !== undefined && next > max) {
      setError(`Max ${max}${unit} for this furniture type`);
      return;
    }
    setError(null);
    setInputText(String(next));
    onChange(next);
  };

  // decrementing only ever blocked by the lower bound — walking down from above max is fine, expected
  const handleDecrement = () => {
    const next = roundToStep(value - step);
    if (min !== undefined && next < min) {
      setError(`Min ${min}${unit} for this furniture type`);
      return;
    }
    setError(null);
    setInputText(String(next));
    onChange(next);
  };

  const underlineActive = focused || !!error;

  return (
    <View style={styles.container}>
      <View style={styles.labelRow}>
        <Text style={styles.label}>{label}</Text>
        {min !== undefined && max !== undefined && (
          <Text style={styles.rangeHint}>
            {min}-{max}
            {unit}
          </Text>
        )}
      </View>

      <View style={styles.valueRow}>
        <Pressable
          onPress={handleDecrement}
          style={({ pressed }) => [
            styles.stepperButton,
            pressed && styles.stepperButtonActive,
          ]}
        >
          {({ pressed }) => (
            <Text
              style={[styles.stepperIcon, pressed && styles.stepperIconActive]}
            >
              −
            </Text>
          )}
        </Pressable>

        <View style={styles.inputBlock}>
          <View style={styles.inputRow}>
            <TextInput
              style={styles.valueInput}
              value={inputText}
              onChangeText={handleTextChange}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              keyboardType={unit === "mm" ? "number-pad" : "decimal-pad"}
              placeholder="-"
              placeholderTextColor={COLORS.text.light.muted}
            />
            <Text style={styles.unit}>{unit}</Text>
          </View>
          <Svg width="100%" height={scale(11)} viewBox="0 0 356 11" fill="none">
            <Path
              d="M0 0H356H0M356 5C356 8.03757 353.538 10.5 350.5 10.5H5.5C2.46243 10.5 0 8.03757 0 5C0 7.48528 2.23858 9.5 5 9.5H351C353.761 9.5 356 7.48528 356 5ZM356 5M0 10V0V10M0 10M356 0V10V0"
              fill={error ? COLORS.status.error : COLORS.neutrals[300]}
            />
          </Svg>
        </View>

        <Pressable
          onPress={handleIncrement}
          style={({ pressed }) => [
            styles.stepperButton,
            pressed && styles.stepperButtonActive,
          ]}
        >
          {({ pressed }) => (
            <Text
              style={[styles.stepperIcon, pressed && styles.stepperIconActive]}
            >
              +
            </Text>
          )}
        </Pressable>
      </View>

      {error && <Text style={styles.errorCaption}>{error}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { width: "100%", gap: scale(8) },
  labelRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  label: {
    fontFamily: FONTS.inter.semiBold,
    fontSize: scale(10),
    letterSpacing: 0.5,
    color: COLORS.text.light.primary,
  },
  rangeHint: {
    fontFamily: FONTS.inter.regular,
    fontSize: scale(12),
    color: COLORS.text.light.muted,
  },
  valueRow: {
    // width: "100%",
    flexDirection: "row",
    alignItems: "center",
    gap: scale(16),
  },
  stepperButton: {
    width: scale(36),
    height: scale(36),
    borderRadius: scale(8),
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COLORS.neutrals[300],
  },
  stepperButtonActive: { backgroundColor: COLORS.brand.primaryAccent[500] },
  stepperIcon: {
    fontSize: scale(20),
    fontFamily: FONTS.inter.semiBold,
    color: COLORS.text.dark.primary,
  },
  stepperIconActive: { color: COLORS.text.dark.primary },
  inputBlock: { flex: 1, gap: scale(0) },
  inputRow: {
    width: "100%",
    flexDirection: "row",
    alignItems: "baseline",
    // justifyContent: "space-between",
    paddingHorizontal: scale(2),
    // paddingTop: scale(2),
  },
  valueInput: {
    textAlign: "center",
    width: "100%",
    // flex: 1,
    fontFamily: FONTS.fraunces.regular,
    fontSize: scale(32),
    color: COLORS.text.light.primary,
    padding: 0,
  },
  unit: {
    fontFamily: FONTS.inter.regular,
    fontSize: scale(13),
    color: COLORS.text.light.muted,
  },
  underline: { backgroundColor: COLORS.neutrals[300] },
  underlineActive: { backgroundColor: COLORS.brand.secondaryAccent[500] },
  underlineError: { backgroundColor: COLORS.status.error },
  errorCaption: {
    fontFamily: FONTS.inter.regular,
    fontSize: scale(11),
    color: COLORS.status.error,
  },
});
