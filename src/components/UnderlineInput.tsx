import { useState } from "react";
import { View, Text, TextInput, Pressable, StyleSheet } from "react-native";
import { COLORS, FONTS } from "../theme";
import { scale } from "../utils/responsive";
import Svg, { Path } from "react-native-svg";

type Props = {
  label?: string;
  placeholder: string;
  value: string;
  onChangeText: (text: string) => void;
  secureTextEntry?: boolean;
  optional?: boolean;
  error?: string;
  keyboardType?: "default" | "email-address";
  // style overrides — each has a sensible default, override only where Figma differs
  textColor?: string;
  labelColor?: string;
  borderColor?: string;
  fontFamily?: string;
  multiline?: boolean;
};

export default function UnderlineInput({
  label,
  placeholder,
  value,
  onChangeText,
  secureTextEntry = false,
  optional = false,
  error,
  keyboardType = "default",
  textColor = COLORS.text.light.primary,
  labelColor = COLORS.text.light.secondary,
  borderColor = COLORS.neutrals[300],
  fontFamily = FONTS.fraunces.regularItalic,
  multiline = false,
}: Props) {
  const [isVisible, setIsVisible] = useState(false);

  return (
    <View style={styles.container}>
      {label && (
        <View style={styles.labelRow}>
          <Text style={[styles.label, { color: labelColor }]}>{label}</Text>
          {optional && <Text style={styles.optionalTag}>optional</Text>}
          {secureTextEntry && (
            <Pressable onPress={() => setIsVisible(!isVisible)}>
              <Text style={styles.showToggle}>
                {isVisible ? "HIDE" : "SHOW"}
              </Text>
            </Pressable>
          )}
        </View>
      )}

      <View style={styles.inputBox}>
        <TextInput
          style={[
            styles.input,
            { color: textColor, borderBottomColor: borderColor, fontFamily },
          ]}
          placeholder={placeholder}
          placeholderTextColor={COLORS.text.light.muted}
          value={value}
          onChangeText={onChangeText}
          secureTextEntry={secureTextEntry && !isVisible}
          keyboardType={keyboardType}
          autoCapitalize="none"
          multiline={multiline}
          textAlignVertical="top"
        />
        <Svg width="100%" height={scale(11)} viewBox="0 0 356 11" fill="none">
          <Path
            d="M0 0H356H0M356 5C356 8.03757 353.538 10.5 350.5 10.5H5.5C2.46243 10.5 0 8.03757 0 5C0 7.48528 2.23858 9.5 5 9.5H351C353.761 9.5 356 7.48528 356 5ZM356 5M0 10V0V10M0 10M356 0V10V0"
            fill="#C4B5A8"
          />
        </Svg>
      </View>

      {error && <Text style={styles.errorText}>{error}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { width: "100%" },
  labelRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  label: {
    fontSize: scale(13),
    fontFamily: FONTS.inter.light,
    letterSpacing: 1,
  },
  optionalTag: {
    color: COLORS.text.light.muted,
    fontSize: scale(13),
    fontFamily: FONTS.fraunces.regularItalic,
  },
  showToggle: {
    color: COLORS.brand.primaryAccent[500],
    fontSize: scale(12),
    fontFamily: FONTS.inter.regular,
    letterSpacing: 0.7,
  },
  inputBox: {
    gap: 0,
    padding: 0,
  },
  input: {
    fontSize: scale(15),
    // borderBottomWidth: scale(1),
    paddingTop: scale(16),
    paddingBottom: scale(10),
    borderRadius: scale(5),
    letterSpacing: 0.7,
  },
  errorText: {
    color: COLORS.status.error,
    fontSize: scale(10),
    fontFamily: FONTS.inter.regular,
    letterSpacing: 0.5,
  },
});
