// components/ProjectActionsMenu.tsx
//
// Long-press menu for a Home job ticket card: the dimmed screen, a "lifted" replica of the
// pressed card drawn exactly where the real one is, and a small popover with the actions.
//
// `frame` is the pressed card's position in window coordinates (measureInWindow, taken at
// long-press time by JobTicketCard). `card` is a JobTicketCard rendered with the same props.
// The popover sits under the card, or above it when there isn't room below.
//
// "Edit project" only renders when onEdit is passed. It is left out of Home for now: nothing
// defines what it edits yet and the API has no endpoint for it.
import React, { ReactNode } from "react";
import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import Animated, { FadeIn } from "react-native-reanimated";
import Svg, { Path } from "react-native-svg";
import { scale } from "../utils/responsive";
import { COLORS, FONTS } from "../theme";

export type CardFrame = { x: number; y: number; width: number; height: number };

type ProjectActionsMenuProps = {
  visible: boolean;
  frame: CardFrame | null;
  card: ReactNode;
  onDismiss: () => void;
  onDelete: () => void;
  onEdit?: () => void;
};

const GAP = scale(8);
const ROW_H = scale(52);
const MENU_W = scale(230);

function PencilIcon({ color }: { color: string }) {
  return (
    <Svg width={scale(18)} height={scale(18)} viewBox="0 0 24 24" fill="none">
      <Path
        d="M4 20h4L19 9l-4-4L4 16v4zM13.5 6.5l4 4"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function TrashIcon({ color }: { color: string }) {
  return (
    <Svg width={scale(18)} height={scale(18)} viewBox="0 0 24 24" fill="none">
      <Path
        d="M5 7h14M10 11v6M14 11v6M6 7l1 12a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1l1-12M9 7V4h6v3"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export default function ProjectActionsMenu({
  visible,
  frame,
  card,
  onDismiss,
  onDelete,
  onEdit,
}: ProjectActionsMenuProps) {
  const { height: windowH } = useWindowDimensions();

  if (!visible || !frame) return null;

  const menuH = (onEdit ? 2 : 1) * ROW_H;
  const fitsBelow = frame.y + frame.height + GAP + menuH <= windowH - scale(24);
  const menuTop = fitsBelow
    ? frame.y + frame.height + GAP
    : frame.y - GAP - menuH;

  return (
    <Modal
      transparent
      animationType="none"
      statusBarTranslucent
      visible
      onRequestClose={onDismiss}
    >
      <View style={styles.root}>
        {/* tapping anywhere outside the card and menu dismisses */}
        <Pressable style={StyleSheet.absoluteFill} onPress={onDismiss}>
          <View style={[StyleSheet.absoluteFill, styles.backdrop]} />
        </Pressable>

        {/* the lifted replica of the pressed card, in the same spot as the real one */}
        <Animated.View
          pointerEvents="none"
          entering={FadeIn.duration(120)}
          style={[
            styles.lifted,
            { top: frame.y, left: frame.x, width: frame.width },
          ]}
        >
          {card}
          <View pointerEvents="none" style={styles.liftedRing} />
        </Animated.View>

        <Animated.View
          entering={FadeIn.duration(160)}
          style={[styles.menu, { top: menuTop, left: frame.x }]}
        >
          {onEdit && (
            <Pressable
              onPress={onEdit}
              style={[styles.item, styles.itemDivider]}
              accessibilityRole="button"
            >
              <PencilIcon color={COLORS.brand.primaryAccent[500]} />
              <Text style={styles.itemText}>Edit project</Text>
            </Pressable>
          )}
          <Pressable
            onPress={onDelete}
            style={styles.item}
            accessibilityRole="button"
          >
            <TrashIcon color={COLORS.status.error} />
            <Text style={[styles.itemText, styles.itemTextDanger]}>
              Delete project
            </Text>
          </Pressable>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  backdrop: { backgroundColor: `${COLORS.neutrals[900]}73` },
  lifted: {
    position: "absolute",
    borderRadius: scale(8),
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.22,
    shadowRadius: 18,
    elevation: 10,
  },
  liftedRing: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: scale(8),
    borderWidth: scale(1.5),
    borderColor: COLORS.brand.primaryAccent[400],
  },
  menu: {
    position: "absolute",
    width: MENU_W,
    borderRadius: scale(10),
    borderWidth: 1,
    borderColor: COLORS.neutrals[300],
    backgroundColor: COLORS.brand.surface.light[50],
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.16,
    shadowRadius: 16,
    elevation: 8,
    overflow: "hidden",
  },
  item: {
    height: ROW_H,
    flexDirection: "row",
    alignItems: "center",
    gap: scale(12),
    paddingHorizontal: scale(16),
  },
  itemDivider: {
    borderBottomWidth: 1,
    borderStyle: "dashed",
    borderBottomColor: COLORS.neutrals[300],
  },
  itemText: {
    fontFamily: FONTS.inter.medium,
    fontSize: scale(15),
    color: COLORS.text.light.primary,
  },
  itemTextDanger: { color: COLORS.status.error },
});
