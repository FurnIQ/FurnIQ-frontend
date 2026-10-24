// components/credits/TopUpSheet.tsx
//
// The "Buy credits" popup. Manual top-up, three steps in one card:
//
//   pick  : how many credits (input + suggestion pills), live naira price, "Continue"
//           (local only: nothing is sent yet)
//   pay   : the exact amount to send (copyable), the account details (copyable), the name on the
//           transfer (+ optional note), "I have transferred"
//           -> ONE request carries the amount, the name and the note; Wale approves by hand
//   done  : "Submitted" stamp and how long to wait
//
// Looks like a job ticket on purpose: dark header band, dashed dividers, the copper total strip
// from the cut list, and the same rotated stamp the project cards use.
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from "react-native";
import * as Clipboard from "expo-clipboard";
import * as Haptics from "expo-haptics";
import Svg, { Path } from "react-native-svg";
import NumberField from "../NumberField";
import CurvedUnderline from "../CurvedUnderline";
import { useAuth } from "../../store/authStore";
import { requestTopup } from "../../services/creditService";
import { getErrorType } from "../../services/api";
import { priceFor } from "../../utils/creditPrice";
import { creditCoverage } from "../../utils/creditCoverage";
import {
  CREDIT_PRICE_NAIRA,
  PAYMENT_ACCOUNT,
  TOPUP_MAX_CREDITS,
  TOPUP_MIN_CREDITS,
  TOPUP_PACKS,
  TOPUP_WAIT,
} from "../../constants/payment";
import { scale } from "../../utils/responsive";
import { COLORS, FONTS } from "../../theme";

type Step = "pick" | "pay" | "done";

type TopUpSheetProps = {
  visible: boolean;
  onClose: () => void;
};

// ---------- small pieces ----------

function CopyChip({ value }: { value: string }) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 1600);
    return () => clearTimeout(t);
  }, [copied]);

  return (
    <Pressable
      onPress={async () => {
        await Clipboard.setStringAsync(value);
        Haptics.selectionAsync();
        setCopied(true);
      }}
      hitSlop={8}
      accessibilityRole="button"
      accessibilityLabel="Copy"
      style={[styles.chip, copied && styles.chipDone]}
    >
      <Text style={[styles.chipText, copied && styles.chipTextDone]}>
        {copied ? "Copied" : "Copy"}
      </Text>
    </Pressable>
  );
}

function DetailRow({
  label,
  value,
  copyValue,
}: {
  label: string;
  value: string;
  copyValue?: string;
}) {
  return (
    <View style={styles.detailRow}>
      <View style={styles.detailTexts}>
        <Text style={styles.detailLabel}>{label}</Text>
        <Text style={styles.detailValue}>{value}</Text>
      </View>
      {copyValue ? <CopyChip value={copyValue} /> : null}
    </View>
  );
}

const Dashed = () => <View style={styles.dashed} />;

// ---------- the sheet ----------

export default function TopUpSheet({ visible, onClose }: TopUpSheetProps) {
  const { user } = useAuth();
  const { height } = useWindowDimensions();

  const [step, setStep] = useState<Step>("pick");
  const [credits, setCredits] = useState<number | null>(TOPUP_PACKS[0]);
  const [senderName, setSenderName] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [nameFocused, setNameFocused] = useState(false);
  const [noteFocused, setNoteFocused] = useState(false);

  // fresh start every time it opens
  useEffect(() => {
    if (!visible) return;
    setStep("pick");
    setCredits(TOPUP_PACKS[0]);
    setSenderName(user?.fullName ?? "");
    setNote("");
    setBusy(false);
    setError(null);
  }, [visible]);

  const validCredits =
    credits !== null &&
    credits >= TOPUP_MIN_CREDITS &&
    credits <= TOPUP_MAX_CREDITS;
  const price = validCredits ? priceFor(credits as number) : null;
  const fullProjects = validCredits
    ? creditCoverage(credits as number).lines[0].count
    : 0;
  const nameValid = senderName.trim().length >= 2;

  // pick -> pay is local only: nothing is sent until they say they've transferred
  const handleContinue = () => {
    if (!validCredits) return;
    Haptics.selectionAsync();
    setError(null);
    setStep("pay");
  };

  const handleTransferred = async () => {
    if (!price || !nameValid || busy) return;
    setBusy(true);
    setError(null);
    try {
      // the backend only takes an amount, so the credit count goes in the note for Wale
      const extra = note.trim();
      await requestTopup({
        amountPaid: price.totalKobo / 100,
        senderName: senderName.trim(),
        note: extra ? `${credits} credits · ${extra}` : `${credits} credits`,
      });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setStep("done");
    } catch (err) {
      setError(
        getErrorType(err) === "network"
          ? "Couldn't reach the server. Check your connection and try again."
          : "Something went wrong on our side. Try again in a moment.",
      );
    } finally {
      setBusy(false);
    }
  };

  const close = () => {
    if (!busy) onClose();
  };

  return (
    <Modal
      transparent
      animationType="fade"
      statusBarTranslucent
      visible={visible}
      onRequestClose={close}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={styles.root}
      >
        <Pressable style={styles.backdrop} onPress={close} />

        <View style={[styles.card, { maxHeight: height * 0.9 }]}>
          {/* dark header band, like the cut list's table header */}
          <View style={styles.header}>
            <Text style={styles.headerText}>
              Top up <Text style={styles.grain}>Grain</Text> credits
            </Text>
            <Pressable
              onPress={close}
              hitSlop={12}
              accessibilityRole="button"
              accessibilityLabel="Close"
              disabled={busy}
            >
              <Svg
                width={scale(14)}
                height={scale(14)}
                viewBox="0 0 14 14"
                fill="none"
              >
                <Path
                  d="M2 2l10 10M12 2L2 12"
                  stroke={COLORS.text.dark.primary}
                  strokeWidth={1.8}
                  strokeLinecap="round"
                />
              </Svg>
            </Pressable>
          </View>

          <ScrollView
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.body}
          >
            {/* ---------------- STEP 1: pick ---------------- */}
            {step === "pick" && (
              <>
                <Text style={styles.headline}>How many credits?</Text>

                <NumberField
                  label="CREDITS"
                  value={credits}
                  onChange={setCredits}
                  max={TOPUP_MAX_CREDITS}
                  placeholder="0"
                  variant="large"
                />

                <View style={styles.pills}>
                  {TOPUP_PACKS.map((pack) => {
                    const selected = credits === pack;
                    return (
                      <Pressable
                        key={pack}
                        onPress={() => {
                          Haptics.selectionAsync();
                          setCredits(pack);
                        }}
                        accessibilityRole="button"
                        accessibilityState={{ selected }}
                        style={[styles.pill, selected && styles.pillSelected]}
                      >
                        <Text
                          style={[
                            styles.pillText,
                            selected && styles.pillTextSelected,
                          ]}
                        >
                          {pack}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>

                {validCredits && fullProjects > 0 ? (
                  <Text style={styles.muted}>
                    About {fullProjects} full{" "}
                    {fullProjects === 1 ? "project" : "projects"}: image,
                    material list and quote.
                  </Text>
                ) : credits !== null && !validCredits ? (
                  <Text style={styles.muted}>
                    Top-ups start at {TOPUP_MIN_CREDITS} credits.
                  </Text>
                ) : null}

                <Dashed />

                <View style={styles.totalStrip}>
                  <View style={styles.totalTexts}>
                    <Text style={styles.totalLabel}>YOU SEND</Text>
                    <Text style={styles.rateText}>
                      ₦{CREDIT_PRICE_NAIRA} per credit
                    </Text>
                  </View>
                  <Text style={styles.totalValue}>
                    {price ? price.display : "—"}
                  </Text>
                </View>

                <Pressable
                  onPress={handleContinue}
                  disabled={!validCredits}
                  accessibilityRole="button"
                  style={[styles.cta, !validCredits && styles.ctaDisabled]}
                >
                  <Text style={styles.ctaText}>Continue</Text>
                </Pressable>
              </>
            )}

            {/* ---------------- STEP 2: pay ---------------- */}
            {step === "pay" && price && (
              <>
                <Text style={styles.headline}>Send it, then tell us.</Text>
                <Text style={styles.muted}>
                  Transfer exactly this amount for {credits} credits:
                </Text>

                <View style={styles.totalStrip}>
                  <View style={styles.totalTexts}>
                    <Text style={styles.totalLabel}>YOU SEND</Text>
                    <CopyChip value={price.plain} />
                  </View>
                  <Text style={styles.totalValue}>{price.display}</Text>
                </View>

                <Dashed />

                <DetailRow
                  label="BANK"
                  value={PAYMENT_ACCOUNT.bank}
                  copyValue={PAYMENT_ACCOUNT.bank}
                />
                <DetailRow
                  label="ACCOUNT NUMBER"
                  value={PAYMENT_ACCOUNT.number}
                  copyValue={PAYMENT_ACCOUNT.number}
                />
                <DetailRow label="ACCOUNT NAME" value={PAYMENT_ACCOUNT.name} />

                <Text style={styles.mutedSmall}>
                  Send from an account in your own name, so we can match your
                  payment.
                </Text>

                <Dashed />

                <View style={styles.field}>
                  <Text style={styles.fieldLabel}>NAME ON THE TRANSFER</Text>
                  <TextInput
                    value={senderName}
                    onChangeText={setSenderName}
                    onFocus={() => setNameFocused(true)}
                    onBlur={() => setNameFocused(false)}
                    placeholder="As it appears on your bank app"
                    placeholderTextColor={COLORS.text.light.disabled}
                    autoCapitalize="words"
                    autoCorrect={false}
                    selectionColor={COLORS.brand.primaryAccent[400]}
                    style={styles.input}
                  />
                  <CurvedUnderline
                    color={
                      nameFocused
                        ? COLORS.brand.secondaryAccent[400]
                        : COLORS.neutrals[300]
                    }
                  />
                </View>

                <View style={styles.field}>
                  <Text style={styles.fieldLabel}>NOTE (OPTIONAL)</Text>
                  <TextInput
                    value={note}
                    onChangeText={setNote}
                    onFocus={() => setNoteFocused(true)}
                    onBlur={() => setNoteFocused(false)}
                    placeholder="Transfer reference, time sent…"
                    placeholderTextColor={COLORS.text.light.disabled}
                    selectionColor={COLORS.brand.primaryAccent[400]}
                    style={styles.input}
                  />
                  <CurvedUnderline
                    color={
                      noteFocused
                        ? COLORS.brand.secondaryAccent[400]
                        : COLORS.neutrals[300]
                    }
                  />
                </View>

                {error && <Text style={styles.error}>{error}</Text>}

                <Pressable
                  onPress={handleTransferred}
                  disabled={!nameValid || busy}
                  accessibilityRole="button"
                  style={[
                    styles.cta,
                    (!nameValid || busy) && styles.ctaDisabled,
                  ]}
                >
                  {busy ? (
                    <ActivityIndicator color={COLORS.text.dark.primary} />
                  ) : (
                    <Text style={styles.ctaText}>I have transferred</Text>
                  )}
                </Pressable>

                <Pressable
                  onPress={() => setStep("pick")}
                  disabled={busy}
                  accessibilityRole="button"
                  style={styles.backLink}
                >
                  <Text style={styles.backLinkText}>Change amount</Text>
                </Pressable>
              </>
            )}

            {/* ---------------- STEP 3: done ---------------- */}
            {step === "done" && (
              <>
                <View style={styles.stamp}>
                  <Text style={styles.stampText}>SUBMITTED</Text>
                </View>

                <Text style={styles.headline}>Sit tight.</Text>
                <Text style={styles.bodyText}>
                  Your top-up of {credits} credits is logged. Once the transfer
                  is confirmed, the credits land in your balance. This can take{" "}
                  <Text style={styles.bodyStrong}>{TOPUP_WAIT}</Text>.
                </Text>

                <Dashed />

                <Pressable
                  onPress={onClose}
                  accessibilityRole="button"
                  style={styles.cta}
                >
                  <Text style={styles.ctaText}>Done</Text>
                </Pressable>
              </>
            )}
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: scale(20),
    backgroundColor: COLORS.brand.surface.dark[700] + "8C",
  },
  backdrop: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0 },
  card: {
    width: "100%",
    borderRadius: scale(16),
    overflow: "hidden",
    backgroundColor: COLORS.brand.surface.light[50],
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.18,
    shadowRadius: 28,
    elevation: 10,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: scale(16),
    paddingHorizontal: scale(20),
    backgroundColor: COLORS.neutrals[900],
  },
  headerText: {
    fontFamily: FONTS.inter.medium,
    fontSize: scale(13),
    letterSpacing: 1,
    color: COLORS.text.dark.primary,
    textTransform: "uppercase",
  },
  grain: {
    fontFamily: FONTS.inter.bold,
    color: COLORS.brand.secondaryAccent[300],
  },
  body: { padding: scale(20), gap: scale(16) },
  headline: {
    fontFamily: FONTS.fraunces.semiBoldItalic,
    fontSize: scale(25),
    color: COLORS.text.light.primary,
  },
  muted: {
    fontFamily: FONTS.inter.regular,
    fontSize: scale(14),
    color: COLORS.text.light.secondary,
  },
  mutedSmall: {
    fontFamily: FONTS.inter.regular,
    fontSize: scale(12),
    lineHeight: scale(17),
    color: COLORS.text.light.muted,
  },
  bodyText: {
    fontFamily: FONTS.inter.regular,
    fontSize: scale(15),
    lineHeight: scale(22),
    color: COLORS.text.light.secondary,
  },
  bodyStrong: {
    fontFamily: FONTS.inter.semiBold,
    color: COLORS.text.light.primary,
  },
  dashed: {
    borderBottomWidth: 1.5,
    borderStyle: "dashed",
    borderColor: COLORS.neutrals[300],
    marginHorizontal: scale(-20),
  },
  pills: { flexDirection: "row", flexWrap: "wrap", gap: scale(8) },
  pill: {
    paddingVertical: scale(9),
    paddingHorizontal: scale(18),
    borderRadius: scale(30),
    borderWidth: 1,
    borderColor: COLORS.neutrals[300],
    backgroundColor: COLORS.brand.surface.light[100],
  },
  pillSelected: {
    backgroundColor: COLORS.neutrals[900],
    borderColor: COLORS.neutrals[900],
  },
  pillText: {
    fontFamily: FONTS.inter.semiBold,
    fontSize: scale(15),
    color: COLORS.text.light.secondary,
  },
  pillTextSelected: { color: COLORS.text.dark.primary },
  totalStrip: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: scale(12),
    marginHorizontal: scale(-20),
    paddingVertical: scale(16),
    paddingHorizontal: scale(20),
    backgroundColor: COLORS.brand.primaryAccent[100],
  },
  totalTexts: { gap: scale(6), alignItems: "flex-start" },
  totalLabel: {
    fontFamily: FONTS.inter.medium,
    fontSize: scale(12),
    letterSpacing: 1.2,
    color: COLORS.text.light.secondary,
  },
  rateText: {
    fontFamily: FONTS.inter.regular,
    fontSize: scale(12),
    color: COLORS.text.light.secondary,
  },
  totalValue: {
    flexShrink: 1,
    fontFamily: FONTS.fraunces.bold,
    fontSize: scale(30),
    color: COLORS.text.light.primary,
  },
  detailRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: scale(12),
  },
  detailTexts: { flex: 1, gap: scale(2) },
  detailLabel: {
    fontFamily: FONTS.inter.regular,
    fontSize: scale(11),
    letterSpacing: 1.3,
    color: COLORS.text.light.muted,
  },
  detailValue: {
    fontFamily: FONTS.inter.semiBold,
    fontSize: scale(17),
    color: COLORS.text.light.primary,
  },
  chip: {
    paddingVertical: scale(6),
    paddingHorizontal: scale(12),
    borderRadius: scale(20),
    borderWidth: 1,
    borderColor: COLORS.brand.primaryAccent[400],
  },
  chipDone: {
    borderColor: COLORS.brand.secondaryAccent[400],
    backgroundColor: COLORS.brand.secondaryAccent[50],
  },
  chipText: {
    fontFamily: FONTS.inter.semiBold,
    fontSize: scale(12),
    letterSpacing: 0.4,
    color: COLORS.brand.primaryAccent[500],
  },
  chipTextDone: { color: COLORS.brand.secondaryAccent[600] },
  field: { gap: scale(2) },
  fieldLabel: {
    fontFamily: FONTS.inter.regular,
    fontSize: scale(11),
    letterSpacing: 1.3,
    color: COLORS.text.light.muted,
  },
  input: {
    fontFamily: FONTS.inter.regular,
    fontSize: scale(18),
    color: COLORS.text.light.primary,
    paddingVertical: scale(12),
  },
  error: {
    fontFamily: FONTS.inter.regular,
    fontSize: scale(13),
    color: COLORS.status.error,
  },
  cta: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: scale(16),
    borderRadius: scale(12),
    backgroundColor: COLORS.brand.primaryAccent[400],
  },
  ctaDisabled: { opacity: 0.45 },
  ctaText: {
    fontFamily: FONTS.inter.semiBold,
    fontSize: scale(16),
    letterSpacing: 0.4,
    color: COLORS.text.dark.primary,
  },
  backLink: { alignItems: "center", paddingVertical: scale(4) },
  backLinkText: {
    fontFamily: FONTS.inter.regular,
    fontSize: scale(14),
    color: COLORS.text.light.secondary,
  },
  stamp: {
    alignSelf: "flex-start",
    borderWidth: 2,
    borderColor: COLORS.brand.secondaryAccent[500],
    paddingHorizontal: scale(8),
    paddingVertical: scale(4),
    transform: [{ rotate: "-4deg" }],
  },
  stampText: {
    fontFamily: FONTS.inter.medium,
    fontSize: scale(14),
    letterSpacing: 1.2,
    color: COLORS.brand.secondaryAccent[500],
  },
});
