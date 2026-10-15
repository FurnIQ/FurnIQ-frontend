import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { COLORS, FONTS } from "../theme";
import { scale } from "../utils/responsive";
import { useRef } from "react";

const STATUS_CONFIG = {
  // draft: { label: "IN PROGRESS", color: COLORS.brand.primaryAccent[500] }, // temporary — backend will send in_progress directly later
  in_progress: { label: "IN PROGRESS", color: COLORS.brand.primaryAccent[500] },
  confirmed: { label: "CONFIRMED", color: COLORS.brand.secondaryAccent[500] },
  quoted: { label: "QUOTED", color: COLORS.neutrals[400] },
};
type JobTicketCardProps = {
  id: string;
  projectId: string;
  clientName: string;
  name: string;
  category: string;
  status: "in_progress" | "confirmed" | "quoted";
  date: string;
  onPress?: () => void;
  disabled?: boolean;
  loading?: boolean;
  onLongPress?: (frame: {
    x: number;
    y: number;
    width: number;
    height: number;
  }) => void;
};
function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function JobTicketCard({
  id,
  projectId,
  clientName,
  name, // "Kitchen cabinet redesign."
  category, // "Kitchen"
  status,
  date,
  onPress,
  disabled,
  loading,
  onLongPress,
}: JobTicketCardProps) {
  const statusStyle = STATUS_CONFIG[status] ?? STATUS_CONFIG.quoted;

  const cardRef = useRef<View>(null);
  const handleLongPress = () => {
    cardRef.current?.measureInWindow((x, y, width, height) =>
      onLongPress?.({ x, y, width, height }),
    );
  };

  return (
    <View ref={cardRef} collapsable={false} style={{ width: "100%" }}>
      <TouchableOpacity
        style={styles.card}
        onPress={onPress}
        onLongPress={handleLongPress}
        delayLongPress={350}
        disabled={disabled}
      >
        {/* TODO(Phase 3): when `loading`, affect on the card */}
        <View style={styles.topWrapper}>
          <View style={styles.topRow}>
            <Text style={styles.id}>#{id}</Text>
            <View style={[styles.stamp, { borderColor: statusStyle.color }]}>
              <Text style={[styles.stampText, { color: statusStyle.color }]}>
                {statusStyle.label}
              </Text>
            </View>
          </View>
          <View style={styles.detailWrapper}>
            <Text style={styles.clientName}>{clientName}</Text>
            <Text style={styles.description}>{name}</Text>
          </View>
        </View>
        <View style={styles.dashedDivider} />

        <View style={styles.bottomRow}>
          <Text style={styles.category}>{category}</Text>
          <Text style={styles.date}>{formatDate(date)}</Text>
        </View>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: "100%",
    borderRadius: scale(8),
    borderWidth: 1,
    borderColor: COLORS.neutrals[400],
    backgroundColor: COLORS.neutrals[100],
    paddingHorizontal: scale(16),
    paddingVertical: scale(12),
    gap: scale(8),
  },
  topWrapper: {
    width: "100%",
    flexDirection: "column",
    gap: 0,
  },
  topRow: {
    width: "100%",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  id: {
    fontFamily: FONTS.inter.regular,
    fontSize: scale(12),
    color: COLORS.text.light.secondary,
    letterSpacing: 0.2,
  },
  stamp: {
    borderWidth: 2,
    paddingHorizontal: scale(4),
    paddingVertical: scale(2),
    transform: [{ rotate: "5deg" }],
  },
  stampText: {
    fontFamily: FONTS.inter.medium,
    fontSize: scale(12),
    letterSpacing: 0.6,
    textTransform: "uppercase",
  },
  detailWrapper: {
    gap: scale(2),
    width: "100%",
  },
  clientName: {
    fontFamily: FONTS.fraunces.semiBold,
    fontSize: scale(25),
    letterSpacing: 0.5,
    color: COLORS.text.light.primary,
  },
  description: {
    fontFamily: FONTS.inter.regular,
    fontSize: scale(14),
    color: COLORS.text.light.secondary,
    letterSpacing: 0.3,
  },
  dashedDivider: {
    borderBottomWidth: 1.5,
    borderStyle: "dashed",
    borderColor: COLORS.neutrals[300],
    marginHorizontal: scale(-16),
  },
  bottomRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  category: {
    fontFamily: FONTS.inter.medium,
    fontSize: scale(15),
    color: COLORS.brand.primaryAccent[500],
    letterSpacing: 0.2,
  },
  date: {
    fontFamily: FONTS.inter.regular,
    fontSize: scale(12),
    color: COLORS.text.light.muted,
  },
});
