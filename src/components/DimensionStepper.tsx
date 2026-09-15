// components/DimensionStepper.tsx
import React from "react";
import { View, Text, TextInput, Pressable, StyleSheet } from "react-native";
import { COLORS, FONTS } from "../theme";
import { scale } from "../utils/responsive";
import Svg, { Path, Defs, G, Rect, ClipPath } from "react-native-svg";

type DimensionStepperProps = {
  label: string;
  value: number;
  unit: "mm" | "ft";
  step?: number;
  min?: number;
  max?: number;
  onChange: (value: number) => void;
};

export default function DimensionStepper({
  label,
  value,
  unit,
  step = 1,
  min,
  max,
  onChange,
}: DimensionStepperProps) {
  const clamp = (n: number) => {
    if (min !== undefined && n < min) return min;
    if (max !== undefined && n > max) return max;
    return n;
  };

  const handleIncrement = () => onChange(clamp(value + step));
  const handleDecrement = () => onChange(clamp(value - step));

  const handleTextChange = (text: string) => {
    const parsed = parseFloat(text);
    if (!isNaN(parsed)) {
      onChange(clamp(parsed));
    } else if (text === "") {
      onChange(0);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.label}>
        {label} (<Text style={styles.unit}>{unit}</Text>)
      </Text>

      <View style={styles.valueRow}>
        <TextInput
          style={styles.valueInput}
          value={String(value)}
          onChangeText={handleTextChange}
          keyboardType="numeric"
        />

        <View style={styles.stepperButton}>
          <Pressable onPress={handleIncrement} style={styles.stepperHalf}>
            <Text style={styles.stepperIcon}>
              <Svg
                width={scale(24)}
                height={scale(24)}
                viewBox="0 0 12 12"
                fill="none"
              >
                <G clip-path="url(#clip0_738_121)">
                  <Path
                    d="M0 1.5C0 1.10218 0.158035 0.720644 0.43934 0.43934C0.720644 0.158035 1.10218 0 1.5 0L10.5 0C10.8978 0 11.2794 0.158035 11.5607 0.43934C11.842 0.720644 12 1.10218 12 1.5V10.5C12 10.8978 11.842 11.2794 11.5607 11.5607C11.2794 11.842 10.8978 12 10.5 12H1.5C1.10218 12 0.720644 11.842 0.43934 11.5607C0.158035 11.2794 0 10.8978 0 10.5V1.5ZM3 8.25H9C9.07229 8.25002 9.14304 8.22915 9.20374 8.18989C9.26443 8.15064 9.3125 8.09468 9.34213 8.02875C9.37177 7.96282 9.38172 7.88973 9.37078 7.81827C9.35985 7.74682 9.3285 7.68005 9.2805 7.626L6.2805 4.251C6.24532 4.21135 6.20212 4.1796 6.15377 4.15787C6.10542 4.13613 6.05301 4.12489 6 4.12489C5.94699 4.12489 5.89458 4.13613 5.84623 4.15787C5.79788 4.1796 5.75468 4.21135 5.7195 4.251L2.7195 7.626C2.6715 7.68005 2.64015 7.74682 2.62921 7.81827C2.61828 7.88973 2.62823 7.96282 2.65787 8.02875C2.6875 8.09468 2.73557 8.15064 2.79626 8.18989C2.85696 8.22915 2.92771 8.25002 3 8.25Z"
                    fill={COLORS.brand.primaryAccent[900]}
                  />
                </G>
                <Defs>
                  <ClipPath id="clip0_738_121">
                    <Rect width={scale(12)} height={scale(12)} fill="white" />
                  </ClipPath>
                </Defs>
              </Svg>
            </Text>
          </Pressable>
          <Pressable onPress={handleDecrement} style={styles.stepperHalf}>
            <Text style={styles.stepperIcon}>
              <Svg
                width={scale(24)}
                height={scale(24)}
                viewBox="0 0 12 12"
                fill="none"
              >
                <G clipPath="url(#clip0_738_123)">
                  <Path
                    d="M0 1.5C0 1.10218 0.158035 0.720644 0.43934 0.43934C0.720644 0.158035 1.10218 0 1.5 0L10.5 0C10.8978 0 11.2794 0.158035 11.5607 0.43934C11.842 0.720644 12 1.10218 12 1.5V10.5C12 10.8978 11.842 11.2794 11.5607 11.5607C11.2794 11.842 10.8978 12 10.5 12H1.5C1.10218 12 0.720644 11.842 0.43934 11.5607C0.158035 11.2794 0 10.8978 0 10.5V1.5ZM3 4.5C2.92771 4.49998 2.85696 4.52085 2.79626 4.56011C2.73557 4.59936 2.6875 4.65532 2.65787 4.72125C2.62823 4.78718 2.61828 4.86027 2.62921 4.93173C2.64015 5.00318 2.6715 5.06995 2.7195 5.124L5.7195 8.499C5.75468 8.53865 5.79788 8.5704 5.84623 8.59213C5.89458 8.61387 5.94699 8.62511 6 8.62511C6.05301 8.62511 6.10542 8.61387 6.15377 8.59213C6.20212 8.5704 6.24532 8.53865 6.2805 8.499L9.2805 5.124C9.3285 5.06995 9.35985 5.00318 9.37078 4.93173C9.38172 4.86027 9.37177 4.78718 9.34213 4.72125C9.3125 4.65532 9.26443 4.59936 9.20374 4.56011C9.14304 4.52085 9.07229 4.49998 9 4.5H3Z"
                    fill={COLORS.brand.primaryAccent[900]}
                  />
                </G>
                <Defs>
                  <ClipPath id="clip0_738_123">
                    <Rect width={scale(12)} height={scale(12)} fill="white" />
                  </ClipPath>
                </Defs>
              </Svg>
            </Text>
          </Pressable>
        </View>
      </View>

      {/* <View style={styles.underline} /> */}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: scale(10),
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  label: {
    // textTransform: "uppercase",
    fontFamily: FONTS.inter.regular,
    fontSize: scale(12),
    color: COLORS.text.light.secondary,
  },
  valueRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    paddingHorizontal: scale(8),
    paddingVertical: scale(16),
    gap: scale(4), // 2. Explicit gaps dictate spacing rather than viewport alignment
  },
  valueInput: {
    textAlign: "center",
    paddingBottom: scale(4),
    fontSize: scale(20),
    fontFamily: FONTS.fraunces.regular,
    minWidth: scale(40),
    borderBottomWidth: scale(1),
    borderRadius: scale(4),
    borderColor: COLORS.brand.primaryAccent[400],
  },

  stepperButton: {
    gap: scale(2),
  },
  stepperHalf: {},
  stepperIcon: {},
  unit: {
    fontSize: scale(12),
    fontFamily: FONTS.inter.regular,
    color: COLORS.text.light.secondary,
  },
  // underline: {
  //   borderWidth: scale(1),
  //   borderColor: COLORS.brand.primaryAccent[400],
  // },
});
