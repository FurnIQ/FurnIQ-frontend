// components/NumberField.tsx
import React, { useEffect, useState } from "react";
import { View, Text, TextInput, StyleSheet } from "react-native";
import Svg, { Path } from "react-native-svg";
import { scale } from "../utils/responsive";
import { COLORS, FONTS } from "../theme";

type NumberFieldProps = {
  label?: string;
  value: number | null; // null = empty (different from a typed 0)
  onChange: (value: number | null) => void;
  prefix?: string; // e.g. "₦"
  suffix?: string; // e.g. "%"
  placeholder?: string;
  allowDecimals?: boolean; // up to 2 decimal places
  max?: number; // typing past this is ignored
  error?: boolean;
  editable?: boolean;
  variant?: "large" | "compact"; // large = Fraunces left-aligned, compact = small centred (table rows)
};

// ---- helpers ----
function sanitize(raw: string, allowDecimals: boolean) {
  let cleaned = raw.replace(/[^0-9.]/g, "");
  if (!allowDecimals) cleaned = cleaned.replace(/\./g, "");
  const dot = cleaned.indexOf(".");
  if (dot !== -1) {
    const intPart = cleaned.slice(0, dot);
    const decPart = cleaned
      .slice(dot + 1)
      .replace(/\./g, "")
      .slice(0, 2);
    cleaned = `${intPart}.${decPart}`;
  }
  return cleaned;
}

function format(clean: string) {
  if (clean === "") return "";
  const [intRaw, dec] = clean.split(".");
  const trimmed = intRaw.replace(/^0+(?=\d)/, "") || "0";
  const grouped = trimmed.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return dec !== undefined ? `${grouped}.${dec}` : grouped;
}

function parse(clean: string): number | null {
  if (clean === "" || clean === ".") return null;
  return Number(clean);
}

// ---- curved underline (iOS can't do a curved borderBottom) ----
function CurvedUnderline({ color }: { color: string }) {
  return (
    <Svg
      width="100%"
      height={scale(11)}
      viewBox="0 0 356 11"
      preserveAspectRatio="none"
      fill="none"
    >
      <Path
        d="M0 0H356H0M356 5C356 8.03757 353.538 10.5 350.5 10.5H5.5C2.46243 10.5 0 8.03757 0 5C0 7.48528 2.23858 9.5 5 9.5H351C353.761 9.5 356 7.48528 356 5ZM356 5M0 10V0V10M0 10M356 0V10V0"
        fill={color}
      />
    </Svg>
  );
}

export default function NumberField({
  label,
  value,
  onChange,
  prefix,
  suffix,
  placeholder,
  allowDecimals = false,
  max,
  error = false,
  editable = true,
  variant = "large",
}: NumberFieldProps) {
  const [text, setText] = useState(value === null ? "" : format(String(value)));
  const [focused, setFocused] = useState(false);

  // keep the displayed text in sync when the parent changes the value (prefill, reset)
  useEffect(() => {
    const current = parse(text.replace(/,/g, ""));
    if (current !== value) {
      setText(value === null ? "" : format(String(value)));
    }
  }, [value]);

  const handleChange = (raw: string) => {
    const clean = sanitize(raw.replace(/,/g, ""), allowDecimals);
    const parsed = parse(clean);
    if (max !== undefined && parsed !== null && parsed > max) return;
    setText(format(clean));
    onChange(parsed);
  };

  const isLarge = variant === "large";

  const underlineColor = error
    ? COLORS.status.error
    : focused
      ? COLORS.brand.secondaryAccent[400]
      : COLORS.neutrals[300];

  return (
    <View style={styles.wrapper}>
      {label ? <Text style={styles.label}>{label}</Text> : null}

      <View style={[styles.row, !isLarge && styles.rowCompact]}>
        {prefix ? (
          <Text
            style={[
              styles.affix,
              isLarge ? styles.affixLarge : styles.affixCompact,
            ]}
          >
            {prefix}
          </Text>
        ) : null}

        <TextInput
          value={text}
          onChangeText={handleChange}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholder={placeholder}
          placeholderTextColor={COLORS.neutrals[400]}
          keyboardType={allowDecimals ? "decimal-pad" : "number-pad"}
          editable={editable}
          selectionColor={COLORS.brand.primaryAccent[500]}
          autoCorrect={false}
          style={[
            styles.input,
            isLarge ? styles.inputLarge : styles.inputCompact,
          ]}
        />

        {suffix ? (
          <Text
            style={[
              styles.affix,
              isLarge ? styles.affixLarge : styles.affixCompact,
            ]}
          >
            {suffix}
          </Text>
        ) : null}
      </View>

      <CurvedUnderline color={underlineColor} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { width: "100%" },
  label: {
    fontFamily: FONTS.inter.regular,
    fontSize: scale(12),
    letterSpacing: scale(1),
    color: COLORS.text.light.muted,
    textTransform: "uppercase",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: scale(6),
    paddingHorizontal: scale(8),
  },
  rowCompact: { justifyContent: "center" },
  affix: { color: COLORS.text.light.secondary },
  affixLarge: {
    fontFamily: FONTS.fraunces.bold,
    fontSize: scale(20),
    letterSpacing: 0.7,
  },
  affixCompact: {
    fontFamily: FONTS.inter.medium,
    fontSize: scale(14),
    letterSpacing: 0.8,
  },
  input: {
    flex: 1,
    color: COLORS.text.light.primary,
    paddingBottom: scale(0),
  },
  inputLarge: {
    fontFamily: FONTS.fraunces.semiBold,
    fontSize: scale(18),
    letterSpacing: 0.7,
    paddingTop: scale(16),
  },
  inputCompact: {
    fontFamily: FONTS.inter.medium,
    paddingTop: scale(8),
    fontSize: scale(12),
    letterSpacing: 0.8,
    textAlign: "center",
  },
});
