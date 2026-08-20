import { useState } from "react";
import { View, Text, TextInput, Pressable, StyleSheet } from "react-native";
import { COLORS, FONTS } from "../theme";
import { scale } from "../utils/responsive";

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
      />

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
  input: {
    fontSize: scale(15),
    borderBottomWidth: scale(1),
    paddingVertical: scale(16),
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
