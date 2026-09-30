// components/TertiaryButton.tsx
import { Pressable, Text, ActivityIndicator, StyleSheet } from "react-native";
import { scale } from "../utils/responsive";
import { COLORS, FONTS } from "../theme";

type TertiaryButtonProps = {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
};

export default function TertiaryButton({
  label,
  onPress,
  disabled = false,
  loading = false,
}: TertiaryButtonProps) {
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
    paddingHorizontal: scale(98),
    backgroundColor: "transparent",
    borderRadius: scale(8),
    borderColor: COLORS.neutrals[300],
    borderWidth: 1.5,
  },
  buttonDisabled: {
    opacity: 0.3,
    backgroundColor: COLORS.brand.primaryAccent[900],
  },
  label: {
    fontSize: scale(16),
    letterSpacing: 0.3,
    color: COLORS.text.light.secondary,
    fontFamily: FONTS.inter.semiBold,
  },
});
