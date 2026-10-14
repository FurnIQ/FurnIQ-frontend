// components/deliverables/DownloadDoneOverlay.tsx
//
// Mount it when a download has finished. It dims the screen, rolls a circle in from tiny to
// full size (scale + spin), draws the checkmark stroke, holds for a moment, fades out and
// calls onFinished so the parent can unmount it. Blocks touches while it is up.
import React, { useEffect } from "react";
import { StyleSheet } from "react-native";
import * as Haptics from "expo-haptics";
import Animated, {
  Easing,
  runOnJS,
  useAnimatedProps,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import Svg, { Path } from "react-native-svg";
import { scale } from "../../utils/responsive";
import { COLORS } from "../../theme";

const HOLD_MS = 900; // how long the check stays up before fading out
const CHECK_LEN = 20; // path length of the check, used for the draw-in
const AnimatedPath = Animated.createAnimatedComponent(Path);

type DownloadDoneOverlayProps = {
  onFinished: () => void;
};

export default function DownloadDoneOverlay({
  onFinished,
}: DownloadDoneOverlayProps) {
  const visibility = useSharedValue(0); // 0 -> 1 -> 0, drives backdrop and circle opacity
  const circleScale = useSharedValue(0.05);
  const spin = useSharedValue(-180);
  const check = useSharedValue(0); // 0 -> 1 draws the stroke

  useEffect(() => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    visibility.value = withSequence(
      withTiming(1, { duration: 180 }),
      withDelay(
        HOLD_MS,
        withTiming(0, { duration: 220 }, (finished) => {
          if (finished) runOnJS(onFinished)();
        }),
      ),
    );
    circleScale.value = withSpring(1, { damping: 11, stiffness: 140 });
    spin.value = withSpring(0, { damping: 14, stiffness: 120 });
    check.value = withDelay(
      260,
      withTiming(1, { duration: 280, easing: Easing.out(Easing.cubic) }),
    );
  }, []);

  const backdropStyle = useAnimatedStyle(() => ({
    opacity: visibility.value,
  }));

  const circleStyle = useAnimatedStyle(() => ({
    opacity: visibility.value,
    transform: [
      { scale: circleScale.value },
      { rotate: `${spin.value}deg` },
    ] as const,
  }));

  const checkProps = useAnimatedProps(() => ({
    strokeDashoffset: CHECK_LEN * (1 - check.value),
  }));

  return (
    <Animated.View
      style={[StyleSheet.absoluteFill, styles.backdrop, backdropStyle]}
      accessibilityViewIsModal
    >
      <Animated.View style={[styles.circle, circleStyle]}>
        <Svg
          width={scale(44)}
          height={scale(44)}
          viewBox="0 0 24 24"
          fill="none"
        >
          <AnimatedPath
            d="M6 12.5l4.2 4.2L18 8"
            stroke={COLORS.brand.primaryAccent[500]}
            strokeWidth={2.4}
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
            strokeDasharray={CHECK_LEN}
            animatedProps={checkProps}
          />
        </Svg>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    alignItems: "center",
    justifyContent: "center",
    // warm dim, matches the Figma (primaryAccent 900 at 60%)
    backgroundColor: `${COLORS.brand.primaryAccent[900]}99`,
    zIndex: 40,
  },
  circle: {
    width: scale(96),
    height: scale(96),
    borderRadius: scale(48),
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COLORS.brand.primaryAccent[900],
    borderWidth: scale(2),
    borderColor: COLORS.brand.primaryAccent[500],
  },
});
