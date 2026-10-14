// components/deliverables/DownloadFlight.tsx
//
// A small dark circle with an orange outline and a download arrow. It starts on the tapped
// download icon, floats up (with a slight sway) and leaves through the top edge, then calls
// onArrived so the toast can bounce down.
//
// `origin` is the centre of the tapped icon in WINDOW coordinates (measureInWindow). This
// layer is positioned from the screen's top-left, so mount it inside a full-screen root view
// with no header offset above it. If your root is offset, subtract that offset in the screen.
import React, { useEffect } from "react";
import { StyleSheet } from "react-native";
import Animated, {
  Easing,
  interpolate,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import Svg, { Circle, Path } from "react-native-svg";
import { scale } from "../../utils/responsive";
import { COLORS } from "../../theme";

export type FlightOrigin = { x: number; y: number };

type DownloadFlightProps = {
  origin: FlightOrigin | null;
  onArrived: () => void;
};

const SIZE = scale(36);
const FLIGHT_MS = 640; // how long the float takes
const SWAY = scale(10); // sideways drift while floating

export default function DownloadFlight({
  origin,
  onArrived,
}: DownloadFlightProps) {
  const progress = useSharedValue(0);
  const originX = useSharedValue(0);
  const originY = useSharedValue(0);
  const active = useSharedValue(0);

  useEffect(() => {
    if (!origin) {
      active.value = 0;
      return;
    }
    originX.value = origin.x;
    originY.value = origin.y;
    active.value = 1;
    progress.value = 0;
    progress.value = withTiming(
      1,
      { duration: FLIGHT_MS, easing: Easing.in(Easing.quad) },
      (finished) => {
        if (finished) {
          active.value = 0;
          runOnJS(onArrived)();
        }
      },
    );
  }, [origin]);

  const style = useAnimatedStyle(() => {
    const p = progress.value;
    const y = interpolate(p, [0, 1], [originY.value, -SIZE]);
    const sway = Math.sin(p * Math.PI * 2) * SWAY;
    // a quick pop at the start so it reads as "lifting off" the icon
    const s = interpolate(p, [0, 0.14, 1], [0.6, 1.15, 0.9]);
    return {
      opacity: active.value,
      transform: [
        { translateX: originX.value - SIZE / 2 + sway },
        { translateY: y - SIZE / 2 },
        { scale: s },
      ] as const,
    };
  });

  return (
    <Animated.View pointerEvents="none" style={[styles.flight, style]}>
      <Svg width={SIZE} height={SIZE} viewBox="0 0 24 24" fill="none">
        <Circle
          cx={12}
          cy={12}
          r={11}
          fill={COLORS.brand.primaryAccent[900]}
          stroke={COLORS.brand.primaryAccent[500]}
          strokeWidth={1.4}
        />
        <Path
          d="M12 6.5v8M8.5 11.5L12 15l3.5-3.5M8 18h8"
          stroke={COLORS.brand.primaryAccent[500]}
          strokeWidth={1.7}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </Svg>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  flight: {
    position: "absolute",
    left: 0,
    top: 0,
    width: SIZE,
    height: SIZE,
    zIndex: 30,
  },
});
