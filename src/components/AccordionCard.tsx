// components/AccordionCard.tsx
import React, { ReactNode } from "react";
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  StyleProp,
  ViewStyle,
} from "react-native";
import Svg, { Path } from "react-native-svg";
import { scale } from "../utils/responsive";
import { COLORS, FONTS } from "../theme";

type AccordionCardProps = {
  index: string; // "01"
  title: string;
  value: string; // collapsed/expanded header value, e.g. "₦ 40,000", "20%", "—"
  expanded: boolean;
  onToggle: () => void;
  children?: ReactNode; // rendered only while expanded
  bodyStyle?: StyleProp<ViewStyle>; // override body padding (e.g. Materials' full-width subtotal strip)
};

function Chevron({ expanded }: { expanded: boolean }) {
  return (
    <Svg
      width={scale(14)}
      height={scale(8)}
      viewBox="0 0 14 8"
      fill="none"
      style={expanded ? { transform: [{ scaleY: -1 }] } : undefined}
    >
      <Path
        d="M1 1L7 7L13 1"
        stroke={expanded ? COLORS.neutrals[300] : COLORS.neutrals[500]}
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export default function AccordionCard({
  index,
  title,
  value,
  expanded,
  onToggle,
  children,
  bodyStyle,
}: AccordionCardProps) {
  return (
    <View style={[styles.card, expanded && styles.cardExpanded]}>
      <Pressable
        onPress={onToggle}
        accessibilityRole="button"
        accessibilityState={{ expanded }}
        style={[styles.header, expanded && styles.headerExpanded]}
      >
        <Text style={[styles.index, expanded && styles.indexExpanded]}>
          {index}
        </Text>
        <Text
          style={[styles.title, expanded && styles.titleExpanded]}
          numberOfLines={1}
        >
          {title}
        </Text>
        <Text style={styles.value} numberOfLines={1}>
          {value}
        </Text>
        <Chevron expanded={expanded} />
      </Pressable>

      {expanded && <View style={[styles.body, bodyStyle]}>{children}</View>}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: "100%",
    borderRadius: scale(8),
    borderWidth: 1,
    borderColor: COLORS.neutrals[300],
    backgroundColor: COLORS.brand.surface.light[100],
    overflow: "hidden",
  },
  cardExpanded: {
    backgroundColor: COLORS.brand.surface.light[50],
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: scale(12),
    paddingVertical: scale(16),
    paddingHorizontal: scale(16),
  },
  headerExpanded: {
    backgroundColor: COLORS.neutrals[900],
  },
  index: {
    fontFamily: FONTS.fraunces.regular,
    fontSize: scale(10),
    color: COLORS.text.light.muted,
  },
  indexExpanded: {
    color: COLORS.neutrals[400],
  },
  title: {
    flex: 1,
    fontFamily: FONTS.inter.medium,
    fontSize: scale(14),
    letterSpacing: 0.5,
    color: COLORS.text.light.primary,
  },
  titleExpanded: {
    color: COLORS.text.dark.primary,
  },
  value: {
    fontFamily: FONTS.inter.medium,
    fontSize: scale(14),
    letterSpacing: 0.7,
    color: COLORS.brand.primaryAccent[500],
  },
  body: {
    paddingHorizontal: scale(16),
    paddingVertical: scale(16),
    gap: scale(16),
  },
});
