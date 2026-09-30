// components/ConfirmationPopup.tsx
import React from "react";
import { Modal, View, Text, Pressable, StyleSheet } from "react-native";
import { COLORS, FONTS } from "../theme";
import { scale } from "../utils/responsive";

type ConfirmationPopupProps = {
  visible: boolean;
  furnitureType: string | null;
  material: string | null;
  onConfirm: () => void;
  onCancel: () => void;
};

function articleFor(word: string | null): string {
  if (!word) return "A";
  return /^[aeiou]/i.test(word) ? "An" : "A";
}

export default function ConfirmationPopup({
  visible,
  furnitureType,
  material,
  onConfirm,
  onCancel,
}: ConfirmationPopupProps) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onCancel}
    >
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <Text style={styles.headline}>Here's what we're building.</Text>
          <Text style={styles.body}>
            {articleFor(furnitureType)}{" "}
            <Text style={styles.bodyStrong}>{furnitureType}</Text> in{" "}
            <Text style={styles.bodyStrong}>{material}</Text>. Grain takes it
            from here.
          </Text>

          <View style={styles.actions}>
            <Pressable style={styles.confirmButton} onPress={onConfirm}>
              <Text style={styles.confirmText}>Confirm</Text>
            </Pressable>

            <Pressable style={styles.cancelButton} onPress={onCancel}>
              <Text style={styles.cancelText}>Go back</Text>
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
    // Warm dark-brown scrim instead of flat black — surface.dark[700] at
    // ~55% opacity, same 8-digit-hex-with-alpha pattern your text.dark
    // colors already use.
    backgroundColor: COLORS.brand.surface.dark[700] + "8C",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: scale(28),
  },
  card: {
    width: "100%",
    gap: scale(16),
    backgroundColor: COLORS.neutrals[100],
    paddingHorizontal: scale(24),
    // Bumped from scale(20) to match ErrorCard's vertical rhythm now that
    // both share the same card pattern.
    paddingVertical: scale(24),
    borderRadius: scale(20),
    // Depth comes from a soft shadow, not a border. Same reasoning as
    // ErrorCard — a stroke reads flat here, and dashed strokes specifically
    // are reserved elsewhere in the app for "not available yet" states.
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.18,
    shadowRadius: 28,
    elevation: 10,
  },
  headline: {
    fontFamily: FONTS.fraunces.semiBoldItalic,
    fontSize: scale(23),
    color: COLORS.text.light.primary,
  },
  body: {
    fontFamily: FONTS.inter.regular,
    fontSize: scale(15),
    color: COLORS.text.light.secondary,
  },
  // The actual thing being confirmed — furnitureType and material — now
  // gets real visual weight instead of sitting in the same muted run as
  // the connecting words.
  bodyStrong: {
    fontFamily: FONTS.inter.semiBold,
    color: COLORS.text.light.primary,
  },
  actions: {
    gap: scale(10),
  },
  confirmButton: {
    paddingVertical: scale(14),
    alignItems: "center",
    backgroundColor: COLORS.brand.primaryAccent[900],
    borderRadius: scale(14),
  },
  confirmText: {
    fontFamily: FONTS.inter.semiBold,
    color: COLORS.text.dark.primary,
  },
  cancelButton: {
    paddingVertical: scale(12),
    paddingHorizontal: scale(16),
    alignItems: "center",
  },
  cancelText: {
    fontFamily: FONTS.inter.regular,
    color: COLORS.text.light.secondary,
  },
});
