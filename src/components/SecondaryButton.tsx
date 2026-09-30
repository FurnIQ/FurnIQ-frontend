// components/SecondaryButton.tsx
import {
  Pressable,
  Text,
  ActivityIndicator,
  StyleSheet,
  View,
} from "react-native";
import { scale } from "../utils/responsive";
import { COLORS, FONTS } from "../theme";

type SecondaryButtonProps = {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
  cpa: string;
};

export default function SecondaryButton({
  label,
  onPress,
  disabled = false,
  loading = false,
  cpa,
}: SecondaryButtonProps) {
  return (
    <Pressable
      style={[styles.button, disabled && styles.buttonDisabled]}
      onPress={onPress}
      disabled={disabled || loading}
    >
      <Text style={styles.cpa}>-{cpa}cr</Text>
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
    minHeight: scale(54),
    alignItems: "center",
    justifyContent: "center",
    padding: scale(10),
    borderWidth: scale(1),
    borderColor: COLORS.neutrals[300],
    borderRadius: scale(8),
    backgroundColor: COLORS.brand.surface.light[100],
    position: "relative",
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
  cpa: {
    fontFamily: FONTS.inter.bold,
    fontSize: scale(10),
    letterSpacing: 0.2,
    top: scale(7),
    right: scale(7),
    position: "absolute",
  },
});
