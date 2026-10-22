// components/settings/SettingsRow.tsx
//
// One row of the My Workshop screen: a label on the left, an optional value and a chevron on the
// right, a hairline underneath. Two modes:
//  - accordion: pass `onToggle` (+ `expanded`, `children`): the chevron rotates and the body expands
//  - link: pass `onPress` instead: right-pointing chevron, no body
// Controlled and stateless; the screen decides which row is open.
import React, { ReactNode, useEffect } from "react";
import {
  Text,
  Pressable,
  StyleSheet,
  StyleProp,
  ViewStyle,
  View,
} from "react-native";
import Animated, {
  FadeIn,
  LinearTransition,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import Svg, { Path } from "react-native-svg";
import { scale } from "../../utils/responsive";
import { COLORS, FONTS } from "../../theme";

type SettingsRowProps = {
  label: string;
  subtitle?: string; // second line under the label (identity row)
  value?: string; // shown on the right, before the chevron
  leading?: ReactNode; // e.g. the avatar
  serif?: boolean; // label in Fraunces (identity row)
  destructive?: boolean; // red label (log out)
  expanded?: boolean;
  onToggle?: () => void; // accordion mode
  onPress?: () => void; // link mode
  children?: ReactNode; // body, accordion mode only
  bodyStyle?: StyleProp<ViewStyle>;
};

export default function SettingsRow({
  label,
  subtitle,
  value,
  leading,
  serif = false,
  destructive = false,
  expanded = false,
  onToggle,
  onPress,
  children,
  bodyStyle,
}: SettingsRowProps) {
  const isAccordion = onToggle !== undefined;
  const rotation = useSharedValue(expanded ? 180 : 0);

  useEffect(() => {
    rotation.value = withTiming(expanded ? 180 : 0, { duration: 200 });
  }, [expanded]);

  const chevronStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotation.value}deg` }],
  }));

  return (
    <Animated.View
      layout={LinearTransition.duration(200)}
      style={styles.wrapper}
    >
      <Pressable
        onPress={isAccordion ? onToggle : onPress}
        accessibilityRole="button"
        accessibilityState={isAccordion ? { expanded } : undefined}
        style={styles.header}
      >
        {leading}
        <View style={styles.texts}>
          <Text
            style={[
              serif ? styles.labelSerif : styles.label,
              destructive && styles.labelDestructive,
            ]}
            numberOfLines={1}
          >
            {label}
          </Text>
          {subtitle ? (
            <Text style={styles.subtitle} numberOfLines={1}>
              {subtitle}
            </Text>
          ) : null}
        </View>

        {value ? (
          <Text style={styles.value} numberOfLines={1}>
            {value}
          </Text>
        ) : null}

        {isAccordion ? (
          <Animated.View style={chevronStyle}>
            <Svg
              width={scale(14)}
              height={scale(8)}
              viewBox="0 0 14 8"
              fill="none"
            >
              <Path
                d="M1 1L7 7L13 1"
                stroke={COLORS.neutrals[400]}
                strokeWidth={1.8}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </Svg>
          </Animated.View>
        ) : (
          <Svg
            width={scale(8)}
            height={scale(14)}
            viewBox="0 0 8 14"
            fill="none"
          >
            <Path
              d="M1 1L7 7L1 13"
              stroke={COLORS.neutrals[400]}
              strokeWidth={1.8}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </Svg>
        )}
      </Pressable>

      {isAccordion && expanded && (
        <Animated.View
          entering={FadeIn.duration(160)}
          style={[styles.body, bodyStyle]}
        >
          {children}
        </Animated.View>
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: "100%",
    borderBottomWidth: 1,
    borderBottomColor: COLORS.neutrals[300],
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: scale(12),
    paddingVertical: scale(20),
  },
  texts: { flex: 1, gap: scale(2) },
  label: {
    fontFamily: FONTS.inter.medium,
    fontSize: scale(14),
    letterSpacing: 0.5,
    color: COLORS.text.light.primary,
  },
  labelSerif: {
    fontFamily: FONTS.fraunces.semiBold,
    fontSize: scale(18),
    color: COLORS.text.light.primary,
  },
  labelDestructive: { color: COLORS.status.error },
  subtitle: {
    fontFamily: FONTS.inter.regular,
    fontSize: scale(11),
    letterSpacing: 0.3,
    color: COLORS.text.light.secondary,
  },
  value: {
    fontFamily: FONTS.inter.regular,
    fontSize: scale(12),
    letterSpacing: 0.3,
    color: COLORS.text.light.secondary,
  },
  body: {
    gap: scale(16),
    paddingBottom: scale(20),
  },
});
