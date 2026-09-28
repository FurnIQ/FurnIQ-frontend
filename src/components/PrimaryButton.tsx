// components/PrimaryButton.tsx
import { Pressable, Text, ActivityIndicator, StyleSheet } from "react-native";
import { scale } from "../utils/responsive";
import { COLORS, FONTS } from "../theme";

type PrimaryButtonProps = {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
};

export default function PrimaryButton({
  label,
  onPress,
  disabled = false,
  loading = false,
}: PrimaryButtonProps) {
  return (
    <Pressable
      style={[styles.button, disabled && styles.buttonDisabled]}
      onPress={onPress}
      disabled={disabled || loading}
    >
      {loading ? (
        <ActivityIndicator /> // TODO(Phase LAST): swap for Rive small-loader animation
      ) : (
        <Text style={styles.label}>{label}</Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    // width removed — sizing is now the parent's decision (flex, fixed width, whatever)
    alignItems: "center",
    paddingVertical: scale(20),
    backgroundColor: COLORS.brand.primaryAccent[900],
    borderRadius: scale(8),
  },
  buttonDisabled: {
    opacity: 0.3,
    backgroundColor: COLORS.brand.primaryAccent[900],
  },
  label: {
    fontSize: scale(16),
    letterSpacing: 0.3,
    color: COLORS.text.dark.primary,
    fontFamily: FONTS.inter.semiBold,
  },
});
