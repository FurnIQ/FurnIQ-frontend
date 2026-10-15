// components/Toast.tsx
import React, { useEffect, useRef, useState } from "react";
import { View, Text, StyleSheet, PanResponder, Pressable } from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  runOnJS,
} from "react-native-reanimated";
import Svg, {
  Path,
  Circle,
  Defs,
  RadialGradient,
  Stop,
} from "react-native-svg";
import { COLORS, FONTS } from "../theme";
import { scale } from "../utils/responsive";

export type ToastType =
  | "editApplied"
  | "editUndone"
  | "creditsAdded"
  | "insufficientCredits"
  | "imageGenerated"
  | "designConfirmed"
  | "quoteGenerated"
  | "topupSubmitted"
  | "downloadStarted"
  | "projectDeleted";

type Tier = "neutral" | "positive" | "blocking" | "dark";
type IconName = "check" | "undo" | "coin" | "alert";

type ToastProps = {
  label?: string;
  visible: boolean;
  type: ToastType;
  /** Credits deducted (editApplied, imageGenerated, designConfirmed, quoteGenerated) or added (creditsAdded). Unused otherwise. */
  amount?: number;
  /** Auto-dismiss delay in ms. */
  duration?: number;
  /** Distance from the top of the screen — set this under your own header/safe-area. */
  topOffset?: number;
  /** Bump this to replay the toast when the same type fires twice in a row. ToastProvider does it. */
  showId?: number;
  onDismiss: () => void;
  /** Optional — wire to expo-haptics, react-native-haptic-feedback, or leave unset. */
  onHaptic?: (style: "light" | "success") => void;
};

const META: Record<ToastType, { tier: Tier; icon: IconName }> = {
  editApplied: { tier: "neutral", icon: "check" },
  editUndone: { tier: "neutral", icon: "undo" },
  creditsAdded: { tier: "positive", icon: "coin" },
  insufficientCredits: { tier: "blocking", icon: "alert" },
  imageGenerated: { tier: "neutral", icon: "check" },
  designConfirmed: { tier: "neutral", icon: "check" },
  quoteGenerated: { tier: "neutral", icon: "check" },
  topupSubmitted: { tier: "neutral", icon: "check" },
  downloadStarted: { tier: "dark", icon: "check" },
  projectDeleted: { tier: "neutral", icon: "check" },
};

// Toasts that report credits spent: "<label> · −N credits". One rendering path for all of them.
const SPENT_LABELS: Partial<Record<ToastType, string>> = {
  editApplied: "Edit applied",
  imageGenerated: "New image ready",
  designConfirmed: "Design confirmed",
  quoteGenerated: "Quote ready",
};

// Positive gets the most overshoot — the "big hit." Blocking gets the least,
// so an error reads as calm information rather than another jolt.
const TIER_SPRING: Record<Tier, { damping: number; stiffness: number }> = {
  neutral: { damping: 14, stiffness: 180 },
  positive: { damping: 10, stiffness: 200 },
  blocking: { damping: 20, stiffness: 160 },
  dark: { damping: 11, stiffness: 190 },
};

const HIDDEN_Y = -120;
const DISMISS_THRESHOLD = -40;
const DRAG_RESISTANCE_UP = 0.7;
const DRAG_RESISTANCE_DOWN = 0.25;

function useCountUp(target: number, active: boolean, durationMs = 480) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (!active) return;
    setValue(0);
    let raf: number;
    const start = Date.now();
    const step = () => {
      const p = Math.min(1, (Date.now() - start) / durationMs);
      const eased = 1 - Math.pow(1 - p, 3);
      setValue(Math.round(eased * target));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target, active, durationMs]);
  return value;
}

function ToastIcon({ name, color }: { name: IconName; color: string }) {
  const stroke = { stroke: color, strokeWidth: 1.8, fill: "none" as const };
  switch (name) {
    case "check":
      return (
        <Svg width={17} height={17} viewBox="0 0 24 24">
          <Path
            d="M4 12l5 5L20 6"
            {...stroke}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      );
    case "undo":
      return (
        <Svg width={17} height={17} viewBox="0 0 24 24">
          <Path
            d="M4 9a8 8 0 1 1 2 8"
            {...stroke}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Path
            d="M4 4v5h5"
            {...stroke}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      );
    case "coin":
      return (
        <Svg width={17} height={17} viewBox="0 0 24 24">
          <Circle cx={12} cy={12} r={7.2} {...stroke} />
          <Path d="M12 9v6M9 12h6" {...stroke} strokeLinecap="round" />
        </Svg>
      );
    case "alert":
      return (
        <Svg width={17} height={17} viewBox="0 0 24 24">
          <Circle cx={12} cy={12} r={7.2} {...stroke} />
          <Path d="M12 8.2v4.6" {...stroke} strokeLinecap="round" />
          <Circle cx={12} cy={15.6} r={0.9} fill={color} stroke="none" />
        </Svg>
      );
  }
}

function Glow({ color }: { color: string }) {
  return (
    <Svg width={60} height={60} viewBox="0 0 60 60">
      <Defs>
        <RadialGradient id="toastGlow" cx="50%" cy="50%" r="50%">
          <Stop offset="0%" stopColor={color} stopOpacity={0.55} />
          <Stop offset="100%" stopColor={color} stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Circle cx={30} cy={30} r={30} fill="url(#toastGlow)" />
    </Svg>
  );
}

export default function Toast({
  label,
  visible,
  type,
  amount,
  duration = 3000,
  topOffset = scale(14),
  showId,
  onDismiss,
  onHaptic,
}: ToastProps) {
  const meta = META[type];
  const spentLabel = SPENT_LABELS[type];
  const [mounted, setMounted] = useState(visible);
  const [countActive, setCountActive] = useState(false);
  const countValue = useCountUp(amount ?? 0, countActive);

  const translateY = useSharedValue(HIDDEN_Y);
  const opacity = useSharedValue(0);
  const scaleV = useSharedValue(1);
  const glowOpacity = useSharedValue(0);
  const glowScale = useSharedValue(0.6);

  // The PanResponder below is created once. Anything it needs that can
  // change across renders (tier, duration, dismiss/haptic callbacks) is
  // read through a ref, not closed over directly — otherwise a second
  // toast reusing the same mounted <Toast /> would drag using stale values.
  const tierRef = useRef(meta.tier);
  tierRef.current = meta.tier;
  const durationRef = useRef(duration);
  durationRef.current = duration;
  const onDismissRef = useRef(onDismiss);
  onDismissRef.current = onDismiss;

  const dismissTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const clearTimer = () => {
    if (dismissTimer.current) clearTimeout(dismissTimer.current);
  };
  const finishHide = () => setMounted(false);

  const hideRef = useRef(() => {});
  hideRef.current = () => {
    clearTimer();
    onDismissRef.current();
    opacity.value = withTiming(0, { duration: 260 });
    translateY.value = withTiming(-16, { duration: 260 }, (finished) => {
      if (finished) runOnJS(finishHide)();
    });
  };

  const armTimerRef = useRef(() => {});
  armTimerRef.current = () => {
    clearTimer();
    dismissTimer.current = setTimeout(
      () => hideRef.current(),
      durationRef.current,
    );
  };

  useEffect(() => {
    if (!visible) {
      clearTimer();
      return;
    }
    setMounted(true);
    translateY.value = HIDDEN_Y;
    opacity.value = 0;
    scaleV.value = meta.tier === "positive" ? 0.96 : 1;
    glowOpacity.value = 0;
    glowScale.value = 0.6;

    const spring = TIER_SPRING[meta.tier];
    translateY.value = withSpring(0, spring);
    opacity.value = withTiming(1, { duration: 160 });
    if (meta.tier === "positive") {
      scaleV.value = withSpring(1, spring);
      glowOpacity.value = withTiming(0.7, { duration: 200 }, () => {
        glowOpacity.value = withTiming(0, { duration: 400 });
      });
      glowScale.value = withTiming(1.3, { duration: 600 });
      setCountActive(true);
    } else {
      setCountActive(false);
    }
    onHaptic?.(meta.tier === "positive" ? "success" : "light");
    armTimerRef.current();

    return clearTimer;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible, type, amount, showId]);

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderGrant: () => {
        clearTimer();
      },
      onPanResponderMove: (_e, gesture) => {
        translateY.value =
          gesture.dy < 0
            ? gesture.dy * DRAG_RESISTANCE_UP
            : gesture.dy * DRAG_RESISTANCE_DOWN;
      },
      onPanResponderRelease: () => {
        if (translateY.value < DISMISS_THRESHOLD) {
          hideRef.current();
        } else {
          translateY.value = withSpring(0, TIER_SPRING[tierRef.current]);
          armTimerRef.current();
        }
      },
    }),
  ).current;

  const cardStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: translateY.value },
      { scale: scaleV.value },
    ] as const,
    opacity: opacity.value,
  }));
  const glowStyle = useAnimatedStyle(() => ({
    opacity: glowOpacity.value,
    transform: [{ scale: glowScale.value }],
  }));

  if (!mounted) return null;
  if (meta.tier === "dark") {
    return (
      <View
        style={[styles.wrapper, { top: topOffset }]}
        pointerEvents="box-none"
      >
        <Animated.View
          style={[styles.toastDark, cardStyle]}
          accessibilityRole="alert"
          accessibilityLiveRegion="polite"
          {...panResponder.panHandlers}
        >
          <Text style={styles.darkMessage} numberOfLines={1}>
            {label ?? "Download started"}
          </Text>
          <Pressable
            onPress={() => hideRef.current()}
            hitSlop={12}
            accessibilityLabel="Dismiss"
          >
            <Svg width={14} height={14} viewBox="0 0 14 14" fill="none">
              <Path
                d="M2 2l10 10M12 2L2 12"
                stroke={COLORS.text.dark.primary}
                strokeWidth={1.8}
                strokeLinecap="round"
              />
            </Svg>
          </Pressable>
        </Animated.View>
      </View>
    );
  }

  const iconColor =
    meta.tier === "positive"
      ? COLORS.brand.primaryAccent[500] // the real orange — secondaryAccent is green, the orb's color
      : meta.tier === "blocking"
        ? COLORS.status.error
        : COLORS.text.light.primary;

  const chipBg =
    meta.tier === "positive"
      ? COLORS.brand.primaryAccent[100] // a real light tint already in your ramp, no rgba guess needed
      : meta.tier === "blocking"
        ? "rgba(196,64,56,0.14)" // tint of status.error — no light-shade token exists for status colors
        : COLORS.neutrals[300];

  const amountColor =
    meta.tier === "positive"
      ? COLORS.brand.primaryAccent[500]
      : COLORS.text.light.primary;

  return (
    <View style={[styles.wrapper, { top: topOffset }]} pointerEvents="box-none">
      <Animated.View
        style={[styles.toast, cardStyle]}
        accessibilityRole="alert"
        accessibilityLiveRegion="polite"
        {...panResponder.panHandlers}
      >
        {meta.tier === "positive" && (
          <Animated.View style={[styles.glow, glowStyle]} pointerEvents="none">
            <Glow color={COLORS.brand.primaryAccent[500]} />
          </Animated.View>
        )}

        <View style={[styles.iconChip, { backgroundColor: chipBg }]}>
          <ToastIcon name={meta.icon} color={iconColor} />
        </View>

        <Text style={styles.message}>
          {spentLabel &&
            (amount != null ? (
              <>
                {spentLabel}{" "}
                <Text style={[styles.amount, { color: amountColor }]}>
                  · −{amount} credits
                </Text>
              </>
            ) : (
              spentLabel
            ))}
          {type === "editUndone" && "Edit undone"}
          {type === "creditsAdded" && (
            <>
              <Text style={[styles.amount, { color: amountColor }]}>
                +{countValue} credits
              </Text>{" "}
              · Added to your balance
            </>
          )}
          {type === "insufficientCredits" && "Not enough credits for this one."}
          {type === "topupSubmitted" &&
            "Submitted. Credits will be added once confirmed."}
          {type === "projectDeleted" && "Project deleted"}
        </Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: "absolute",
    left: 0,
    right: 0,
    alignItems: "center",
    paddingHorizontal: scale(14),
    zIndex: 20,
  },
  toast: {
    flexDirection: "row",
    alignItems: "center",
    gap: scale(12),
    width: "100%",
    // A step warmer than the modal's neutrals[100] — a toast has no dimmed
    // backdrop behind it, so it needs its own separation from live content.
    backgroundColor: COLORS.neutrals[200],
    borderRadius: scale(16),
    paddingVertical: scale(13),
    paddingHorizontal: scale(14),
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.16,
    shadowRadius: 18,
    elevation: 8,
    overflow: "hidden",
  },
  glow: {
    position: "absolute",
    left: scale(-6),
    top: "50%",
    marginTop: -30,
  },
  iconChip: {
    width: scale(34),
    height: scale(34),
    borderRadius: scale(11),
    alignItems: "center",
    justifyContent: "center",
  },
  message: {
    flex: 1,
    fontFamily: FONTS.inter.regular,
    fontSize: scale(15),
    color: COLORS.text.light.primary,
  },
  amount: {
    fontFamily: FONTS.inter.semiBold,
  },
  toastDark: {
    backgroundColor: COLORS.brand.primaryAccent[900],
    paddingVertical: scale(12),
    paddingHorizontal: scale(24),
    borderRadius: scale(8),
    flexDirection: "row",
    gap: scale(56),
  },
  darkMessage: {
    color: COLORS.text.dark.primary,
    fontFamily: FONTS.inter.semiBold,
    fontSize: scale(12),
    letterSpacing: 0.5,
  },
});
