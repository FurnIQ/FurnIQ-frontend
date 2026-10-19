// components/ConfirmDeleteSheet.tsx
//
// Confirmation step before deleting a project. LOGIC AND STRUCTURE ONLY: you said it should be a
// replica of the confirmation popup on the FurnitureType screen, which I haven't seen, so every
// style below is an empty name for you to fill in (or swap the inner JSX for that popup's own
// components and keep the props and behaviour).
//
// Behaviour:
//  - the backdrop and "Keep it" cancel, but both are locked while the delete is running
//  - the delete button shows a spinner and locks while deleting
//  - if the delete fails the sheet stays open with an inline message and the same button retries
import React from "react";
import {
  ActivityIndicator,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { COLORS, FONTS } from "../theme";
import { scale } from "../utils/responsive";

type ConfirmDeleteSheetProps = {
  visible: boolean;
  clientName: string;
  projectName: string;
  deleting: boolean;
  failed: "network" | "server" | null;
  onConfirm: () => void;
  onCancel: () => void;
};

export default function ConfirmDeleteSheet({
  visible,
  clientName,
  projectName,
  deleting,
  failed,
  onConfirm,
  onCancel,
}: ConfirmDeleteSheetProps) {
  return (
    <Modal
      transparent
      animationType="fade"
      statusBarTranslucent
      visible={visible}
      onRequestClose={deleting ? undefined : onCancel}
    >
      <View style={styles.root}>
        <Pressable
          style={styles.backdrop}
          onPress={deleting ? undefined : onCancel}
        />

        <View style={styles.sheet} accessibilityViewIsModal>
          <Text style={styles.title}>Delete this project?</Text>

          <Text style={styles.body}>
            <Text style={styles.bodyStrong}>
              {clientName} · {projectName}
            </Text>{" "}
            will be removed for good. Credits already spent on it won't come
            back.
          </Text>

          {failed && (
            <Text style={styles.error}>
              {failed === "network"
                ? "Couldn't reach the server. Check your connection and try again."
                : "Something went wrong on our side. Try again in a moment."}
            </Text>
          )}

          <View style={styles.actions}>
            <Pressable
              onPress={onConfirm}
              disabled={deleting}
              accessibilityRole="button"
              style={[styles.deleteBtn, deleting && styles.deleteBtnDisabled]}
            >
              {deleting ? (
                <ActivityIndicator color={COLORS.text.dark.primary} />
              ) : (
                <Text style={styles.deleteText}>
                  {failed ? "Try again" : "Delete project"}
                </Text>
              )}
            </Pressable>

            <Pressable
              onPress={onCancel}
              disabled={deleting}
              accessibilityRole="button"
              style={styles.keepBtn}
            >
              <Text style={styles.keepText}>Keep it</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  // your popup's "backdrop": scrim and centring live on the root here
  root: {
    flex: 1,
    backgroundColor: COLORS.brand.surface.dark[700] + "8C",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: scale(28),
  },
  // invisible tap target behind the card (tap outside = cancel)
  backdrop: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0 },
  sheet: {
    width: "100%",
    gap: scale(16),
    backgroundColor: COLORS.neutrals[100],
    paddingHorizontal: scale(24),
    paddingVertical: scale(24),
    borderRadius: scale(20),
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.18,
    shadowRadius: 28,
    elevation: 10,
  },
  title: {
    fontFamily: FONTS.fraunces.semiBoldItalic,
    fontSize: scale(23),
    color: COLORS.text.light.primary,
  },
  body: {
    fontFamily: FONTS.inter.regular,
    fontSize: scale(15),
    color: COLORS.text.light.secondary,
  },
  bodyStrong: {
    fontFamily: FONTS.inter.semiBold,
    color: COLORS.text.light.primary,
  },
  error: {
    fontFamily: FONTS.inter.medium,
    fontSize: scale(13),
    color: COLORS.status.error,
  },
  actions: { gap: scale(10) },
  deleteBtn: {
    paddingVertical: scale(14),
    alignItems: "center",
    backgroundColor: COLORS.status.error,
    borderRadius: scale(14),
  },
  deleteBtnDisabled: { opacity: 0.6 },
  deleteText: {
    fontFamily: FONTS.inter.semiBold,
    color: COLORS.text.dark.primary,
  },
  keepBtn: {
    paddingVertical: scale(12),
    paddingHorizontal: scale(16),
    alignItems: "center",
  },
  keepText: {
    fontFamily: FONTS.inter.regular,
    color: COLORS.text.light.secondary,
  },
});
