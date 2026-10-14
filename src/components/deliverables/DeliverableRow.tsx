// components/deliverables/DeliverableRow.tsx
import React, { useRef } from "react";
import {
  View,
  Text,
  Pressable,
  ActivityIndicator,
  StyleSheet,
} from "react-native";
import { scale } from "../../utils/responsive";
import { COLORS, FONTS } from "../../theme";
import { DocIcon, DownloadIcon, ImageIcon, ShareIcon } from "./icons";
import type { FlightOrigin } from "./DownloadFlight";

export type DeliverableKind = "image" | "cutlist" | "quote";

type DeliverableRowProps = {
  kind: DeliverableKind;
  title: string;
  subtitle: string;
  downloading: boolean; // this row's download is in flight: spinner instead of the icon
  disabled: boolean; // another action is running, or this file isn't available
  onDownload: (origin: FlightOrigin) => void; // origin = centre of the tapped icon, in window coordinates
  onShare: () => void;
};

const TILE_ICON: Record<DeliverableKind, "image" | "doc"> = {
  image: "image",
  cutlist: "doc",
  quote: "doc",
};

const TILE_COLOR: Record<DeliverableKind, string> = {
  image: COLORS.brand.primaryAccent[400],
  cutlist: COLORS.brand.primaryAccent[400],
  quote: COLORS.brand.secondaryAccent[400],
};

export default function DeliverableRow({
  kind,
  title,
  subtitle,
  downloading,
  disabled,
  onDownload,
  onShare,
}: DeliverableRowProps) {
  const downloadRef = useRef<View>(null);

  const handleDownload = () => {
    // measure where the icon actually is so the float starts exactly on it
    downloadRef.current?.measureInWindow((x, y, width, height) => {
      onDownload({ x: x + width / 2, y: y + height / 2 });
    });
  };

  return (
    <View
      style={[styles.card, disabled && !downloading && styles.cardDisabled]}
    >
      <View style={styles.tile}>
        {TILE_ICON[kind] === "image" ? (
          <ImageIcon size={scale(24)} color={TILE_COLOR[kind]} />
        ) : (
          <DocIcon size={scale(24)} color={TILE_COLOR[kind]} />
        )}
      </View>

      <View style={styles.texts}>
        <Text style={styles.title} numberOfLines={1}>
          {title}
        </Text>
        <Text style={styles.subtitle} numberOfLines={1}>
          {subtitle}
        </Text>
      </View>

      <View style={styles.actions}>
        <Pressable
          ref={downloadRef}
          onPress={handleDownload}
          disabled={disabled || downloading}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel={`Download ${title}`}
          style={styles.actionBtn}
        >
          {downloading ? (
            <ActivityIndicator size="small" color={COLORS.neutrals[500]} />
          ) : (
            <DownloadIcon size={scale(22)} color={COLORS.text.light.primary} />
          )}
        </Pressable>

        <Pressable
          onPress={onShare}
          disabled={disabled || downloading}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel={`Share ${title}`}
          style={styles.actionBtn}
        >
          <ShareIcon size={scale(22)} color={COLORS.text.light.primary} />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    gap: scale(12),
    paddingVertical: scale(14),
    paddingHorizontal: scale(16),
    borderRadius: scale(8),
    borderWidth: 1,
    borderColor: COLORS.neutrals[300],
    backgroundColor: COLORS.brand.surface.light[100],
  },
  cardDisabled: { opacity: 0.55 },
  tile: {
    width: scale(44),
    height: scale(44),
    borderRadius: scale(10),
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COLORS.brand.primaryAccent[900],
  },
  texts: { flex: 1, gap: scale(2) },
  title: {
    fontFamily: FONTS.inter.semiBold,
    fontSize: scale(15),
    color: COLORS.text.light.primary,
  },
  subtitle: {
    fontFamily: FONTS.inter.regular,
    fontSize: scale(12),
    letterSpacing: 0.3,
    color: COLORS.text.light.secondary,
  },
  actions: { flexDirection: "row", alignItems: "center", gap: scale(8) },
  actionBtn: {
    width: scale(32),
    height: scale(32),
    alignItems: "center",
    justifyContent: "center",
  },
});
