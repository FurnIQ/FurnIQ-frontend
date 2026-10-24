// components/DeleteAccountSheet.tsx
//
// Confirmation before deleting the whole account. Same structure and style names as
// ConfirmDeleteSheet (so the look matches the confirmation popup), plus a type-to-confirm field:
// the delete button stays locked until the user types DELETE. It is irreversible, so a tap isn't
// enough.
//
// The parent does the actual work (DELETE /users/me, clear local data, log out). This sheet only
// collects the decision and shows the busy/failed state.
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import CurvedUnderline from "./CurvedUnderline";
import { scale } from "../utils/responsive";
import { COLORS, FONTS } from "../theme";

const CONFIRM_WORD = "DELETE";

type DeleteAccountSheetProps = {
  visible: boolean;
  deleting: boolean;
  failed: "network" | "server" | null;
  onConfirm: () => void;
  onCancel: () => void;
};

export default function DeleteAccountSheet({
  visible,
  deleting,
  failed,
  onConfirm,
  onCancel,
}: DeleteAccountSheetProps) {
  const [typed, setTyped] = useState("");
  const [focused, setFocused] = useState(false);

  // start empty every time it opens
  useEffect(() => {
    if (visible) setTyped("");
  }, [visible]);

  const unlocked = typed.trim().toUpperCase() === CONFIRM_WORD;

  return (
    <Modal
      transparent
      animationType="fade"
      statusBarTranslucent
      visible={visible}
      onRequestClose={deleting ? undefined : onCancel}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={styles.root}
      >
        <Pressable
          style={styles.backdrop}
          onPress={deleting ? undefined : onCancel}
        />

        <View style={styles.sheet} accessibilityViewIsModal>
          <Text style={styles.title}>Delete your account?</Text>

          <Text style={styles.body}>
            This permanently removes your account, projects and designs, and any
            credits you have left.{" "}
            <Text style={styles.bodyStrong}>This can't be undone.</Text>
          </Text>

          <View style={styles.field}>
            <Text style={styles.fieldLabel}>
              TYPE {CONFIRM_WORD} TO CONFIRM
            </Text>
            <TextInput
              value={typed}
              onChangeText={setTyped}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              autoCapitalize="characters"
              autoCorrect={false}
              editable={!deleting}
              selectionColor={COLORS.brand.primaryAccent[400]}
              style={styles.input}
            />
            <CurvedUnderline
              color={
                unlocked
                  ? COLORS.status.error
                  : focused
                    ? COLORS.brand.secondaryAccent[400]
                    : COLORS.neutrals[300]
              }
            />
          </View>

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
              disabled={!unlocked || deleting}
              accessibilityRole="button"
              style={[
                styles.deleteBtn,
                (!unlocked || deleting) && styles.deleteBtnDisabled,
              ]}
            >
              {deleting ? (
                <ActivityIndicator color={COLORS.text.dark.primary} />
              ) : (
                <Text style={styles.deleteText}>
                  {failed ? "Try again" : "Delete my account"}
                </Text>
              )}
            </Pressable>

            <Pressable
              onPress={onCancel}
              disabled={deleting}
              accessibilityRole="button"
              style={styles.keepBtn}
            >
              <Text style={styles.keepText}>Keep my account</Text>
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.brand.surface.dark[700] + "8C",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: scale(28),
  },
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
  field: { gap: scale(2) },
  fieldLabel: {
    fontFamily: FONTS.inter.regular,
    fontSize: scale(11),
    letterSpacing: 1.3,
    color: COLORS.text.light.muted,
  },
  input: {
    fontFamily: FONTS.inter.semiBold,
    fontSize: scale(18),
    letterSpacing: 1.5,
    color: COLORS.text.light.primary,
    paddingVertical: scale(12),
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
  deleteBtnDisabled: { opacity: 0.45 },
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
