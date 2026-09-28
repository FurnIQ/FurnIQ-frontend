// components/SecondaryButton.tsx
import { Pressable, Text, ActivityIndicator, StyleSheet } from "react-native";
import { scale } from "../utils/responsive";
import { COLORS, FONTS } from "../theme";

type SecondaryButtonProps = {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
};

export default function SecondaryButton({
  label,
  onPress,
  disabled = false,
  loading = false,
}: SecondaryButtonProps) {
  return (
    <Pressable
      style={[styles.button, disabled && styles.buttonDisabled]}
      onPress={onPress}
      disabled={disabled || loading}
    >
      {loading ? (
        <ActivityIndicator color={COLORS.brand.primaryAccent[900]} /> // TODO(Phase LAST): swap for Rive small-loader animation
      ) : (
        <Text style={styles.label}>{label}</Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: "center",
    paddingVertical: scale(20),
    borderWidth: scale(1),
    borderColor: COLORS.neutrals[400],
    borderRadius: scale(8),
    backgroundColor: "transparent",
  },
  buttonDisabled: {
    opacity: 0.3,
  },
  label: {
    fontSize: scale(16),
    letterSpacing: 0.3,
    color: COLORS.text.light.primary,
    fontFamily: FONTS.inter.semiBold,
  },
});
