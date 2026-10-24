// screens/settings/Settings.tsx
import React, { useCallback, useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  ActivityIndicator,
  Alert,
  StyleSheet,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import * as Haptics from "expo-haptics";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import BackHeader from "../../components/BackHeader";
import RulerDivider from "../../components/RulerDivider";
import CurvedUnderline from "../../components/CurvedUnderline";
import NumberField from "../../components/NumberField";
import SettingsRow from "../../components/settings/SettingsRow";
import CreditsBlock from "../../components/settings/CreditsBlock";
import GrainNote from "../../components/settings/GrainNote";
import DeliveryZones from "../../components/settings/DeliveryZones";
import { MainStackParamList } from "../../navigation/MainNavigator";
import { useAuth } from "../../store/authStore";
import { useWorkshopSettings } from "../../store/workshopSettingsStore";
import { getCreditBalance, updateProfile } from "../../services/userService";
import { getErrorType } from "../../services/api";
import { formatNumber } from "../../utils/format";
import { scale } from "../../utils/responsive";
import { COLORS, FONTS } from "../../theme";
import TopUpSheet from "../../components/credits/TopupSheet";
import { deleteAccount } from "../../services/userService";
import { clearLocalUserData } from "../../utils/clearUserData";
import DeleteAccountSheet from "../../components/DeleteAccountSheet";

type SettingsScreenProps = {
  navigation: NativeStackNavigationProp<MainStackParamList, "Settings">;
};

type RowKey = "identity" | "labour" | "overhead" | "profit" | "delivery";

function Section({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionLabel}>{label}</Text>
      <View style={styles.sectionRule} />
      {children}
    </View>
  );
}

export default function SettingsScreen({ navigation }: SettingsScreenProps) {
  const { user, logout, updateUser } = useAuth(); // updateUser: see the note in the reply
  const { settings, update } = useWorkshopSettings();

  const [balance, setBalance] = useState<number | null>(null);
  const [openKey, setOpenKey] = useState<RowKey | null>(null);

  const [fullName, setFullName] = useState(user?.fullName ?? "");
  const [businessName, setBusinessName] = useState(user?.businessName ?? "");
  const [savingIdentity, setSavingIdentity] = useState(false);
  const [identityError, setIdentityError] = useState<string | null>(null);
  const [nameFocused, setNameFocused] = useState(false);
  const [businessFocused, setBusinessFocused] = useState(false);
  const [topUpOpen, setTopUpOpen] = useState(false);

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deletingAccount, setDeletingAccount] = useState(false);
  const [deleteError, setDeleteError] = useState<"network" | "server" | null>(
    null,
  );

  // refresh the balance every time the screen comes into focus (credits are spent elsewhere)
  useFocusEffect(
    useCallback(() => {
      let cancelled = false;
      getCreditBalance()
        .then((b) => {
          if (!cancelled) setBalance(b);
        })
        .catch(() => {
          // keep whatever we last showed; a failed refresh isn't worth an error screen
        });
      return () => {
        cancelled = true;
      };
    }, []),
  );

  const toggle = (key: RowKey) =>
    setOpenKey((current) => (current === key ? null : key));

  // ---- identity ----
  const identityDirty =
    fullName.trim() !== (user?.fullName ?? "") ||
    businessName.trim() !== (user?.businessName ?? "");
  const canSaveIdentity =
    identityDirty && fullName.trim().length > 0 && !savingIdentity;

  const handleSaveIdentity = async () => {
    if (!canSaveIdentity) return;
    setSavingIdentity(true);
    setIdentityError(null);
    try {
      const next = {
        fullName: fullName.trim(),
        businessName: businessName.trim(),
      };
      await updateProfile(next);
      updateUser(next);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setOpenKey(null);
    } catch (err) {
      setIdentityError(
        getErrorType(err) === "network"
          ? "Couldn't reach the server. Check your connection and try again."
          : "Something went wrong on our side. Try again in a moment.",
      );
    } finally {
      setSavingIdentity(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (deletingAccount) return;
    setDeletingAccount(true);
    setDeleteError(null);
    try {
      await deleteAccount();
      if (user?.id) await clearLocalUserData(user.id);
      await logout(); // the auth navigator then lands on the landing screen
    } catch (err) {
      setDeleteError(getErrorType(err));
      setDeletingAccount(false);
    }
  };

  const handleLogout = () => {
    Alert.alert("Log out?", "You'll need to sign in again.", [
      { text: "Stay", style: "cancel" },
      { text: "Log out", style: "destructive", onPress: () => logout() },
    ]);
  };

  // ---- display helpers ----
  const initial = (user?.fullName ?? user?.businessName ?? "?")
    .trim()
    .charAt(0)
    .toUpperCase();
  const money = (n: number | null) =>
    n === null ? "Not set" : `₦ ${formatNumber(n)}`;
  const percent = (n: number | null) => (n === null ? "Not set" : `${n}%`);
  const place = settings.state ?? "your state";
  const zoneLabel =
    settings.defaultZone === "within" ? `Within ${place}` : `Outside ${place}`;

  return (
    <View style={styles.container}>
      <BackHeader label="Home" onPress={() => navigation.goBack()} />
      <RulerDivider />

      {/* The scroll area ends exactly on the bottom ruler, so content slides into the ruler
          instead of into the screen edge. The empty strip below the ruler is the
          container's bottom padding. */}
      <View style={styles.scrollArea}>
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          automaticallyAdjustKeyboardInsets
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.headerBlock}>
            <Text style={styles.eyebrow}>CRAFTSMAN PROFILE</Text>
            <Text style={styles.headline}>My Workshop</Text>
          </View>

          <CreditsBlock
            balance={balance}
            onBuy={() => {
              setTopUpOpen(true);
            }}
          />
          <TopUpSheet visible={topUpOpen} onClose={() => setTopUpOpen(false)} />

          <Section label="IDENTITY">
            <SettingsRow
              serif
              label={user?.fullName || "Your name"}
              subtitle={user?.businessName || "Add your business name"}
              leading={
                <View style={styles.avatar}>
                  <Text style={styles.avatarText}>{initial}</Text>
                </View>
              }
              expanded={openKey === "identity"}
              onToggle={() => toggle("identity")}
            >
              <View style={styles.field}>
                <Text style={styles.fieldLabel}>FULL NAME</Text>
                <TextInput
                  value={fullName}
                  onChangeText={setFullName}
                  onFocus={() => setNameFocused(true)}
                  onBlur={() => setNameFocused(false)}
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
                <Text style={styles.fieldLabel}>BUSINESS NAME</Text>
                <TextInput
                  value={businessName}
                  onChangeText={setBusinessName}
                  onFocus={() => setBusinessFocused(true)}
                  onBlur={() => setBusinessFocused(false)}
                  autoCapitalize="words"
                  autoCorrect={false}
                  selectionColor={COLORS.brand.primaryAccent[400]}
                  style={styles.input}
                />
                <CurvedUnderline
                  color={
                    businessFocused
                      ? COLORS.brand.secondaryAccent[400]
                      : COLORS.neutrals[300]
                  }
                />
              </View>

              {identityError && (
                <Text style={styles.error}>{identityError}</Text>
              )}

              {identityDirty && (
                <Pressable
                  onPress={handleSaveIdentity}
                  disabled={!canSaveIdentity}
                  accessibilityRole="button"
                  style={[
                    styles.saveBtn,
                    !canSaveIdentity && styles.saveBtnDisabled,
                  ]}
                >
                  {savingIdentity ? (
                    <ActivityIndicator color={COLORS.text.dark.primary} />
                  ) : (
                    <Text style={styles.saveText}>Save changes</Text>
                  )}
                </Pressable>
              )}
            </SettingsRow>

            <SettingsRow
              label="Workshop location"
              value={settings.state ?? "Not set"}
              onPress={() => navigation.navigate("Hub")}
            />
          </Section>

          <Section label="DEFAULT RATES">
            <SettingsRow
              label="Labour rate"
              value={money(settings.labourRate)}
              expanded={openKey === "labour"}
              onToggle={() => toggle("labour")}
            >
              <NumberField
                label="Labour rate (₦)"
                value={settings.labourRate}
                onChange={(v) => update({ labourRate: v })}
                placeholder="0"
                variant="large"
              />
            </SettingsRow>

            <SettingsRow
              label="Overhead"
              value={percent(settings.overheadPercent)}
              expanded={openKey === "overhead"}
              onToggle={() => toggle("overhead")}
            >
              <NumberField
                label="Overhead (%)"
                value={settings.overheadPercent}
                onChange={(v) => update({ overheadPercent: v })}
                allowDecimals
                placeholder="0"
                variant="large"
              />
            </SettingsRow>

            <SettingsRow
              label="Profit margin"
              value={percent(settings.profitMarginPercent)}
              expanded={openKey === "profit"}
              onToggle={() => toggle("profit")}
            >
              <NumberField
                label="Profit margin (%)"
                value={settings.profitMarginPercent}
                onChange={(v) => update({ profitMarginPercent: v })}
                allowDecimals
                placeholder="0"
                variant="large"
              />
            </SettingsRow>

            <SettingsRow
              label="Delivery zone"
              value={zoneLabel}
              expanded={openKey === "delivery"}
              onToggle={() => toggle("delivery")}
            >
              <DeliveryZones
                stateName={settings.state}
                defaultZone={settings.defaultZone}
                prices={settings.deliveryPrices}
                onSelectZone={(zone) => update({ defaultZone: zone })}
                onPriceChange={(zone, price) =>
                  update({ deliveryPrices: { [zone]: price } })
                }
              />
            </SettingsRow>
          </Section>

          <GrainNote />

          <Section label="APP">
            {/* TODO(onboarding): "Replay guided tour" row goes here once onboarding exists */}
            <SettingsRow label="Log out" destructive onPress={handleLogout} />
            <SettingsRow
              label="Delete Account"
              destructive
              onPress={() => setDeleteOpen(true)}
            />
          </Section>
        </ScrollView>

        <RulerDivider flipped />
        <DeleteAccountSheet
          visible={deleteOpen}
          deleting={deletingAccount}
          failed={deleteError}
          onConfirm={handleDeleteAccount}
          onCancel={() => setDeleteOpen(false)}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    flex: 1,
    paddingHorizontal: scale(28),
    paddingTop: scale(56),
    paddingBottom: scale(56), // the empty strip under the bottom ruler
    gap: scale(24),
    backgroundColor: COLORS.brand.surface.light[50],
  },
  scrollArea: { flex: 1 },
  scroll: { flex: 1 },
  scrollContent: { gap: scale(28), paddingBottom: scale(24) },
  headerBlock: { gap: scale(4) },
  eyebrow: {
    fontFamily: FONTS.inter.medium,
    fontSize: scale(14),
    letterSpacing: 1.2,
    color: COLORS.brand.primaryAccent[400],
  },
  headline: {
    fontFamily: FONTS.fraunces.semiBoldItalic,
    fontSize: scale(27),
    color: COLORS.text.light.primary,
  },
  section: { width: "100%" },
  sectionLabel: {
    fontFamily: FONTS.inter.regular,
    fontSize: scale(10),
    letterSpacing: 1,
    color: COLORS.neutrals[400],
    paddingBottom: scale(10),
  },
  sectionRule: {
    height: 1,
    backgroundColor: COLORS.neutrals[300],
  },
  avatar: {
    width: scale(48),
    height: scale(48),
    borderRadius: scale(24),
    alignItems: "center",
    justifyContent: "center",
    borderWidth: scale(2),
    borderColor: COLORS.brand.primaryAccent[500],
    backgroundColor: COLORS.brand.primaryAccent[50],
  },
  avatarText: {
    fontFamily: FONTS.fraunces.bold,
    fontSize: scale(20),
    color: COLORS.brand.primaryAccent[500],
  },
  field: { gap: scale(2) },
  fieldLabel: {
    fontFamily: FONTS.inter.regular,
    fontSize: scale(10),
    letterSpacing: 0.8,
    color: COLORS.neutrals[400],
  },
  input: {
    fontFamily: FONTS.inter.regular,
    fontSize: scale(18),
    color: COLORS.text.light.primary,
    paddingVertical: scale(12),
  },
  error: {
    fontFamily: FONTS.inter.regular,
    fontSize: scale(12),
    color: COLORS.status.error,
  },
  saveBtn: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: scale(12),
    borderRadius: scale(10),
    backgroundColor: COLORS.brand.primaryAccent[400],
  },
  saveBtnDisabled: { opacity: 0.5 },
  saveText: {
    fontFamily: FONTS.inter.semiBold,
    fontSize: scale(15),
    color: COLORS.text.dark.primary,
  },
});
