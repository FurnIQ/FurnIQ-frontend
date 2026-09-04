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
            A {furnitureType} in {material}. Grain takes it from here.
          </Text>

          <View style={styles.buttonRow}>
            <Pressable style={styles.cancelButton} onPress={onCancel}>
              <Text style={styles.cancelText}>Go back</Text>
            </Pressable>

            <Pressable style={styles.confirmButton} onPress={onConfirm}>
              <Text style={styles.confirmText}>Confirm</Text>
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
    borderWidth: 1,
    borderRadius: scale(8),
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
  buttonRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: scale(12),
  },
  cancelButton: {
    paddingVertical: scale(12),
    paddingHorizontal: scale(16),
  },
  cancelText: {
    fontFamily: FONTS.inter.regular,
    color: COLORS.text.light.secondary,
  },
  confirmButton: {
    paddingVertical: scale(12),
    paddingHorizontal: scale(20),
    backgroundColor: COLORS.brand.primaryAccent[900],
    borderRadius: scale(8),
  },
  confirmText: {
    fontFamily: FONTS.inter.semiBold,
    color: COLORS.text.dark.primary,
  },
});
