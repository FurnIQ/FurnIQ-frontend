// screens/settings/HubScreen.tsx
import React, { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  ActivityIndicator,
  StyleSheet,
} from "react-native";
import * as Haptics from "expo-haptics";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import LogoMark from "../../components/LogoMark";
import WordMark from "../../components/WordMark";
import ErrorCard from "../../components/ErrorCard";
import CurvedUnderline from "../../components/CurvedUnderline";
import { MainStackParamList } from "../../navigation/MainNavigator";
import { useWorkshopSettings } from "../../store/WorkshopSettingsStore";
import { updateWorkshopHub } from "../../services/userService";
import { getErrorType } from "../../services/api";
import { matchState, suggestStates } from "../../constants/nigerianStates";
import { scale } from "../../utils/responsive";
import { COLORS, FONTS } from "../../theme";

type HubScreenProps = {
  navigation: NativeStackNavigationProp<MainStackParamList, "Hub">;
};

export default function HubScreen({ navigation }: HubScreenProps) {
  const { settings, loaded, update } = useWorkshopSettings();

  const [stateText, setStateText] = useState("");
  const [cityText, setCityText] = useState("");
  const [stateFocused, setStateFocused] = useState(false);
  const [cityFocused, setCityFocused] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorVisible, setErrorVisible] = useState(false);
  const [errorType, setErrorType] = useState<"network" | "server" | "ai">(
    "server",
  );

  const cityRef = useRef<TextInput>(null);
  const prefilled = useRef(false);

  // if a hub was set before, start from it (once, after the stored settings have loaded)
  useEffect(() => {
    if (!loaded || prefilled.current) return;
    prefilled.current = true;
    if (settings.state) setStateText(settings.state);
    if (settings.city) setCityText(settings.city);
  }, [loaded, settings.state, settings.city]);

  const matchedState = matchState(stateText);
  const suggestions =
    stateFocused && !matchedState ? suggestStates(stateText) : [];
  const stateInvalid =
    stateText.trim().length > 0 && !matchedState && !stateFocused;
  const canSubmit = !!matchedState && !submitting;

  const goHome = () =>
    navigation.reset({ index: 0, routes: [{ name: "Home" }] });

  const handleSetHub = async () => {
    if (!matchedState || submitting) return;
    setErrorVisible(false);
    setSubmitting(true);
    const city = cityText.trim();
    try {
      // backend first (it is the source of truth), then the local copy the estimator reads
      await updateWorkshopHub(matchedState, city);
      await update({ state: matchedState, city: city || null });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      goHome();
    } catch (err) {
      setErrorType(getErrorType(err));
      setErrorVisible(true);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.logoMark} pointerEvents="none">
        <LogoMark />
      </View>

      <View style={styles.topRow}>
        <WordMark background="dark" />
        <Pressable onPress={goHome} hitSlop={12} accessibilityRole="button">
          <Text style={styles.skip}>Skip for now</Text>
        </Pressable>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        automaticallyAdjustKeyboardInsets
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.headerBlock}>
          <Text style={styles.eyebrow}>YOUR HUB</Text>
          <Text style={styles.headline}>Where is your workshop?</Text>
          <Text style={styles.subtext}>
            Sets your default delivery hub across all jobs.
          </Text>
        </View>

        <View style={styles.fields}>
          <View style={styles.field}>
            <Text style={styles.label}>STATE</Text>
            <TextInput
              value={stateText}
              onChangeText={setStateText}
              onFocus={() => setStateFocused(true)}
              onBlur={() => setStateFocused(false)}
              placeholder="e.g. Lagos, Oyo, Abuja..."
              placeholderTextColor={COLORS.text.dark.muted}
              autoCapitalize="words"
              autoCorrect={false}
              returnKeyType="next"
              onSubmitEditing={() => cityRef.current?.focus()}
              selectionColor={COLORS.brand.primaryAccent[400]}
              style={styles.input}
            />
            <CurvedUnderline
              color={
                stateInvalid
                  ? COLORS.status.error
                  : stateFocused
                    ? COLORS.brand.secondaryAccent[400]
                    : COLORS.neutrals[300]
              }
            />

            {suggestions.length > 0 && (
              <View style={styles.suggestions}>
                {suggestions.map((s) => (
                  <Pressable
                    key={s}
                    onPress={() => {
                      setStateText(s);
                      Haptics.selectionAsync();
                      cityRef.current?.focus();
                    }}
                    style={styles.suggestion}
                    accessibilityRole="button"
                  >
                    <Text style={styles.suggestionText}>{s}</Text>
                  </Pressable>
                ))}
              </View>
            )}

            {stateInvalid && (
              <Text style={styles.fieldError}>
                Pick one of Nigeria's states from the list.
              </Text>
            )}
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>CITY</Text>
            <TextInput
              ref={cityRef}
              value={cityText}
              onChangeText={setCityText}
              onFocus={() => setCityFocused(true)}
              onBlur={() => setCityFocused(false)}
              placeholder="e.g. Ikeja, Bodija, Abule-Egba..."
              placeholderTextColor={COLORS.text.dark.muted}
              autoCapitalize="words"
              autoCorrect={false}
              returnKeyType="done"
              onSubmitEditing={handleSetHub}
              selectionColor={COLORS.brand.primaryAccent[400]}
              style={styles.input}
            />
            <CurvedUnderline
              color={
                cityFocused
                  ? COLORS.brand.secondaryAccent[400]
                  : COLORS.neutrals[300]
              }
            />
          </View>
        </View>
      </ScrollView>

      <Pressable
        onPress={handleSetHub}
        disabled={!canSubmit}
        accessibilityRole="button"
        accessibilityState={{ disabled: !canSubmit, busy: submitting }}
        style={[styles.button, !canSubmit && styles.buttonDisabled]}
      >
        {submitting ? (
          <ActivityIndicator color={COLORS.text.dark.primary} />
        ) : (
          <Text style={styles.buttonText}>Set my hub</Text>
        )}
      </Pressable>

      <ErrorCard
        visible={errorVisible}
        type={errorType}
        onRetry={handleSetHub}
        onDismiss={() => setErrorVisible(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: "100%",
    paddingHorizontal: scale(28),
    paddingTop: scale(56),
    paddingBottom: scale(48),
    gap: scale(24),
    backgroundColor: COLORS.brand.surface.dark[800],
  },
  // the big background F, placed the same way the Landing screen places it
  logoMark: {
    position: "absolute",
    top: 0,
    right: 0,
  },
  topRow: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  skip: {
    fontFamily: FONTS.inter.regular,
    fontSize: scale(14),
    color: COLORS.text.dark.muted,
  },
  scroll: { flex: 1 },
  scrollContent: { flexGrow: 1, gap: scale(40), paddingBottom: scale(24) },
  headerBlock: { gap: scale(8), paddingTop: scale(24) },
  eyebrow: {
    fontFamily: FONTS.inter.medium,
    fontSize: scale(14),
    letterSpacing: 1.2,
    color: COLORS.brand.primaryAccent[400],
  },
  headline: {
    fontFamily: FONTS.fraunces.semiBold,
    fontSize: scale(36),
    lineHeight: scale(42),
    color: COLORS.text.dark.primary,
  },
  subtext: {
    fontFamily: FONTS.inter.light,
    fontSize: scale(15),
    color: COLORS.text.dark.secondary,
  },
  fields: { gap: scale(32), marginTop: scale(80) },
  field: { gap: scale(2) },
  label: {
    fontFamily: FONTS.inter.regular,
    fontSize: scale(13),
    letterSpacing: 1.5,
    color: COLORS.text.dark.secondary,
  },
  input: {
    fontFamily: FONTS.fraunces.regularItalic,
    fontSize: scale(24),
    color: COLORS.text.dark.primary,
    paddingVertical: scale(14),
  },
  suggestions: {
    marginTop: scale(8),
    borderRadius: scale(10),
    backgroundColor: COLORS.brand.surface.dark[600],
    overflow: "hidden",
  },
  suggestion: {
    paddingVertical: scale(12),
    paddingHorizontal: scale(16),
  },
  suggestionText: {
    fontFamily: FONTS.inter.medium,
    fontSize: scale(15),
    color: COLORS.text.dark.primary,
  },
  fieldError: {
    marginTop: scale(6),
    fontFamily: FONTS.inter.regular,
    fontSize: scale(13),
    color: COLORS.status.error,
  },
  button: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: scale(18),
    borderRadius: scale(12),
    backgroundColor: COLORS.brand.primaryAccent[400],
  },
  buttonDisabled: { opacity: 0.45 },
  buttonText: {
    fontFamily: FONTS.inter.semiBold,
    fontSize: scale(16),
    letterSpacing: 0.5,
    color: COLORS.text.dark.primary,
  },
});
