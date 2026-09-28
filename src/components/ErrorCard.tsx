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

          <View style={styles.actions}>
            {onDismiss && (
              <Pressable
                style={styles.ghostButton}
                onPress={onDismiss}
                hitSlop={8}
              >
                <Text style={styles.ghostButtonText}>Not now</Text>
              </Pressable>
            )}
            <Pressable style={styles.button} onPress={onRetry}>
              <Text style={styles.buttonText}>Try again</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    // Warm dark-brown scrim instead of flat black — keeps the dim
    // consistent with the app's palette rather than a generic modal fade.
    // Swap for a matching theme token if one already exists (e.g. an
    // ink/900 color at reduced opacity).
    backgroundColor: "rgba(31,22,13,0.55)",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: scale(28),
  },
  card: {
    width: "100%",
    gap: scale(16),
    backgroundColor: COLORS.neutrals[100],
    paddingHorizontal: scale(24),
    paddingVertical: scale(24),
    borderRadius: scale(20),
    // Depth comes from a soft shadow, not a border. Dashed strokes are
    // reserved elsewhere in the app for "not available yet" states, which
    // isn't the right signal for an error the person can actively act on.
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.18,
    shadowRadius: 28,
    elevation: 10,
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
  actions: {
    flexDirection: "row",
    gap: scale(12),
  },
  button: {
    flex: 1,
    paddingVertical: scale(14),
    alignItems: "center",
    backgroundColor: COLORS.brand.primaryAccent[900],
    borderRadius: scale(14),
  },
  buttonText: {
    fontFamily: FONTS.inter.semiBold,
    fontSize: scale(16),
    letterSpacing: 0.3,
    color: COLORS.text.dark.primary,
  },
  ghostButton: {
    flex: 1,
    paddingVertical: scale(14),
    alignItems: "center",
    justifyContent: "center",
  },
  ghostButtonText: {
    fontFamily: FONTS.inter.semiBold,
    fontSize: scale(15),
    color: COLORS.text.light.secondary,
  },
});
