import React from "react";
import { View, Text, Pressable, Modal, StyleSheet } from "react-native";
import { COLORS, FONTS } from "../theme";
import { scale } from "../utils/responsive";

type ErrorType = "network" | "server" | "ai";

const ERROR_COPY: Record<ErrorType, { headline: string; sub: string }> = {
  network: {
    headline: "Grain lost the thread.",
    sub: "Check your connection — it can't reach the workshop right now.",
  },
  server: {
    headline: "The bench jammed.",
    sub: "Nothing you did — give it a moment and try again.",
  },
  ai: {
    headline: "Grain's stuck on this cut.",
    sub: "Try again, or tell it a little more about what you want.",
  },
};

type ErrorCardProps = {
  visible: boolean;
  type: ErrorType;
  onRetry: () => void;
  onDismiss?: () => void;
};

export default function ErrorCard({
  visible,
  type,
  onRetry,
  onDismiss,
}: ErrorCardProps) {
  const { headline, sub } = ERROR_COPY[type];

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onDismiss}
    >
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <Text style={styles.headline}>{headline}</Text>
          <Text style={styles.body}>{sub}</Text>

          <Pressable style={styles.button} onPress={onRetry}>
            <Text style={styles.buttonText}>Try again</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: scale(28),
  },
  card: {
    width: "100%",
    gap: scale(16),
    backgroundColor: COLORS.neutrals[100],
    paddingHorizontal: scale(24),
    paddingVertical: scale(20),
    borderColor: COLORS.neutrals[400],
    borderWidth: 1.5,
    borderStyle: "dashed",
    borderRadius: scale(8),
  },
  headline: {
    fontFamily: FONTS.fraunces.semiBoldItalic,
    fontSize: scale(23),
    letterSpacing: 0.3,
    color: COLORS.text.light.primary,
  },
  body: {
    fontFamily: FONTS.inter.regular,
    fontSize: scale(15),
    letterSpacing: 0.2,
    lineHeight: scale(21),
    color: COLORS.text.light.secondary,
  },
  button: {
    width: "100%",
    paddingVertical: scale(12),
    alignItems: "center",
    backgroundColor: COLORS.brand.primaryAccent[900],
    borderRadius: scale(8),
  },
  buttonText: {
    fontFamily: FONTS.inter.semiBold,
    fontSize: scale(16),
    letterSpacing: 0.3,
    color: COLORS.text.dark.primary,
  },
});
