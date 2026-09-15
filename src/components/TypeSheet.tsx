// components/TypeSheet.tsx
import React, { useState } from "react";
import {
  Modal,
  View,
  Text,
  Pressable,
  TextInput,
  FlatList,
  StyleSheet,
} from "react-native";
import CheckIcon from "./icons/CheckIcon";
import { FurnitureType } from "../services/furnitureTypeService";
import { COLORS, FONTS } from "../theme";
import { scale } from "../utils/responsive";
import { KeyboardAvoidingView, Platform } from "react-native";
import Svg, { Path } from "react-native-svg";
import WordMark from "./WordMark";

type TypeSheetProps = {
  visible: boolean;
  types: FurnitureType[];
  selectedTypeName: string | null;
  onSelect: (typeName: string) => void;
  onDismiss: () => void;
  onClose: () => void;
};

export default function TypeSheet({
  visible,
  types,
  selectedTypeName,
  onSelect,
  onDismiss,
  onClose,
}: TypeSheetProps) {
  const [query, setQuery] = useState("");

  const filteredTypes = types.filter((t) =>
    t.name.toLowerCase().includes(query.toLowerCase()),
  );

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onDismiss}
      //   style={{ flex: 1 }}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <Pressable style={styles.backdrop} onPress={onDismiss}>
          <Pressable style={styles.sheet} onPress={() => {}}>
            <View style={styles.topRow}>
              <View style={styles.handle}>
                <Svg
                  width={scale(51)}
                  height={scale(4)}
                  viewBox="0 0 51 4"
                  fill="none"
                >
                  <Path
                    d="M1 4V1M50 4V1M25 4V2M40 4V2M10 4V2M17.5 4V0M32.5 4V0"
                    stroke={COLORS.neutrals[700]}
                    strokeWidth="2"
                  />
                </Svg>
              </View>
              <Pressable style={styles.closeButton} onPress={onClose}>
                <Text style={styles.closeText}>×</Text>
              </Pressable>
            </View>
            <View style={styles.header}>
              <Text style={styles.headline}>What type is it?</Text>

              <TextInput
                style={styles.searchInput}
                placeholder="Search furniture types"
                placeholderTextColor={COLORS.text.light.muted}
                value={query}
                onChangeText={setQuery}
                autoCapitalize="none"
              />
            </View>
            <FlatList
              //   style={{ flex: 1 }}
              data={filteredTypes}
              keyExtractor={(item) => item.id}
              ItemSeparatorComponent={() => (
                <View style={{ height: scale(12) }} />
              )}
              renderItem={({ item }) => {
                const isSelected = item.name === selectedTypeName;
                return (
                  <Pressable
                    style={[styles.row, isSelected && styles.rowSelected]}
                    onPress={() => onSelect(item.name)}
                  >
                    <Text
                      style={[
                        styles.rowLabel,
                        isSelected && styles.rowLabelSelected,
                      ]}
                    >
                      {item.name}
                    </Text>
                    {isSelected && <CheckIcon />}
                  </Pressable>
                );
              }}
            />
            {/* <TextInput
              style={styles.searchInput}
              placeholder="Search furniture types"
              placeholderTextColor={COLORS.text.light.muted}
              value={query}
              onChangeText={setQuery}
              autoCapitalize="none"
            /> */}
            <View style={styles.bottomRow}>
              <WordMark background="light" />
            </View>
          </Pressable>
        </Pressable>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    height: "100%",
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "flex-end",
    // paddingBottom: scale(56),
  },
  sheet: {
    // flex: 1,
    backgroundColor: COLORS.neutrals[50],
    borderTopLeftRadius: scale(20),
    borderTopRightRadius: scale(20),
    borderWidth: scale(2),
    borderBottomWidth: 0,
    borderColor: COLORS.neutrals[300],
    paddingHorizontal: scale(28),
    paddingVertical: scale(32),
    gap: scale(36),
    maxHeight: "80%",
  },
  topRow: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
  },
  handle: {
    flex: 1,
    alignItems: "center",
  },
  closeButton: {
    alignSelf: "flex-end",
  },
  closeText: {
    fontSize: scale(20),
    color: COLORS.text.light.secondary,
  },
  header: {
    gap: scale(8),
  },
  headline: {
    fontFamily: FONTS.fraunces.semiBoldItalic,
    fontSize: scale(26),
    letterSpacing: 1.1,
  },
  searchInput: {
    borderWidth: 1,
    borderColor: COLORS.neutrals[300],
    borderRadius: scale(12),
    paddingHorizontal: scale(16),
    paddingVertical: scale(16),
    fontFamily: FONTS.inter.regular,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: scale(16),
    paddingHorizontal: scale(24),
    backgroundColor: COLORS.neutrals[100],
    borderRadius: scale(8),
    borderWidth: 2,
    borderColor: COLORS.neutrals[300],
    borderBottomColor: COLORS.neutrals[300],
  },
  rowSelected: {
    backgroundColor: COLORS.brand.primaryAccent[900],
  },
  rowLabelSelected: {
    color: COLORS.text.dark.primary,
  },
  rowLabel: {
    fontFamily: FONTS.inter.semiBold,
    fontSize: scale(16),
    letterSpacing: 0.8,
    color: COLORS.text.light.secondary,
  },
  bottomRow: {
    width: "100%",
    alignItems: "center",
  },
});
