// screens/design/MaterialBreakdownScreen.tsx
import React from "react";
import { View, Text, ScrollView, StyleSheet } from "react-native";
import BackHeader from "../../components/BackHeader";
import RulerDivider from "../../components/RulerDivider";
import PrimaryButton from "../../components/PrimaryButton";
import TertiaryButton from "../../components/TertiaryButton";
import { useCurrentDesign } from "../../store/currentDesignStore";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RouteProp } from "@react-navigation/native";
import { MainStackParamList } from "../../navigation/MainNavigator";
import { scale } from "../../utils/responsive";
import { COLORS, FONTS } from "../../theme";

type MaterialBreakdownScreenProps = {
  navigation: NativeStackNavigationProp<
    MainStackParamList,
    "MaterialBreakdown"
  >;
  route: RouteProp<MainStackParamList, "MaterialBreakdown">;
};

export default function MaterialBreakdownScreen({
  navigation,
  route,
}: MaterialBreakdownScreenProps) {
  const { breakdown } = route.params;
  const { design } = useCurrentDesign();
  const { projectId } = route.params;

  if (!design) {
    return (
      <View style={styles.container}>
        <Text>No design found.</Text>
      </View>
    );
  }

  const components = design.componentJson.components;
  const materialName = Object.keys(breakdown)[0] ?? "";
  const totalBoards = Object.values(breakdown).reduce(
    (sum, m) => sum + m.boardsNeeded,
    0,
  );
  const totalPanels = components.reduce((sum, c) => sum + c.qty, 0);

  const handleProceed = () => {
    navigation.navigate("CostEstimator", { projectId, breakdown });
  };

  const handleBack = () => {
    navigation.goBack();
  };

  return (
    <View style={styles.container}>
      <BackHeader label="Edit design" onPress={handleBack} />
      <RulerDivider />

      <View style={styles.headerRow}>
        <View style={styles.headerBlock}>
          <Text style={styles.eyebrow}>CUT LIST</Text>
          <Text style={styles.headline}>{"What you’ll\nneed to build."}</Text>
        </View>

        <View style={styles.heroBadge}>
          <Text style={styles.heroNumber}>{totalBoards}</Text>
          <Text style={styles.heroLabel}>
            {totalBoards === 1 ? "BOARD" : "BOARDS"}
          </Text>
        </View>
      </View>

      <View style={styles.table}>
        <View style={styles.tableHeader}>
          <Text style={[styles.headerCell, styles.colComponent]}>
            COMPONENT
          </Text>
          <Text style={[styles.headerCell, styles.colDimensions]}>
            DIMENSIONS
          </Text>
          <Text style={[styles.headerCell, styles.colQty, styles.alignRight]}>
            QTY
          </Text>
        </View>

        <ScrollView
          style={styles.rowsScroll}
          showsVerticalScrollIndicator={false}
          bounces={false}
        >
          {components.map((c, i) => (
            <View
              key={c.id}
              style={[
                styles.tableRow,
                i % 2 === 1 && styles.tableRowAlt,
                i < components.length - 1 && styles.tableRowDivider,
              ]}
            >
              <Text style={[styles.componentName, styles.colComponent]}>
                {c.name}
              </Text>
              <Text style={[styles.dimensions, styles.colDimensions]}>
                {c.width} × {c.depth} × {c.height} cm
              </Text>
              <Text style={[styles.qty, styles.colQty, styles.alignRight]}>
                x{c.qty}
              </Text>
            </View>
          ))}
        </ScrollView>

        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Total panels · {materialName}</Text>
          <Text style={styles.totalValue}>{totalPanels} pcs</Text>
        </View>
      </View>

      <View style={styles.emptySpace} />

      <View style={{ width: "100%", gap: scale(16) }}>
        <PrimaryButton label="Proceed to costs" onPress={handleProceed} />
        <TertiaryButton label="Back to design" onPress={handleBack} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    flex: 1,
    paddingHorizontal: scale(28),
    paddingVertical: scale(56),
    gap: scale(24),
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: scale(12),
  },
  headerBlock: { gap: scale(4), flexShrink: 1 },
  eyebrow: {
    fontFamily: FONTS.inter.medium,
    color: COLORS.brand.primaryAccent[400],
    fontSize: scale(14),
  },
  headline: { fontFamily: FONTS.fraunces.semiBoldItalic, fontSize: scale(27) },
  heroBadge: {
    minWidth: scale(78),
    alignItems: "center",
    justifyContent: "center",
    gap: scale(2),
    paddingVertical: scale(10),
    paddingHorizontal: scale(14),
    borderRadius: scale(8),
    backgroundColor: COLORS.neutrals[900],
  },
  heroNumber: {
    fontFamily: FONTS.fraunces.bold,
    fontSize: scale(32),
    color: COLORS.brand.primaryAccent[500],
  },
  heroLabel: {
    fontFamily: FONTS.inter.regular,
    fontSize: scale(12),
    letterSpacing: scale(1),
    color: COLORS.text.dark.secondary,
  },
  table: {
    flexShrink: 1,
    borderWidth: 1,
    borderColor: COLORS.neutrals[300],
    borderRadius: scale(8),
    overflow: "hidden",
  },
  rowsScroll: { flexGrow: 0 },
  tableHeader: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: scale(14),
    paddingHorizontal: scale(16),
    backgroundColor: COLORS.neutrals[900],
  },
  headerCell: {
    fontFamily: FONTS.inter.medium,
    fontSize: scale(12),
    letterSpacing: scale(1),
    color: COLORS.text.dark.secondary,
  },
  tableRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: scale(14),
    paddingHorizontal: scale(16),
    backgroundColor: COLORS.brand.surface.light[200],
  },
  tableRowAlt: { backgroundColor: COLORS.brand.surface.light[100] },
  tableRowDivider: {
    borderBottomWidth: 1,
    borderBottomColor: COLORS.neutrals[300],
  },
  colComponent: { flex: 4, paddingRight: scale(8) },
  colDimensions: { flex: 4, paddingRight: scale(8) },
  colQty: { flex: 1.4 },
  alignRight: { textAlign: "right" },
  componentName: {
    fontFamily: FONTS.inter.medium,
    fontSize: scale(14),
    color: COLORS.text.light.primary,
  },
  dimensions: {
    fontFamily: FONTS.inter.regular,
    fontSize: scale(13),
    color: COLORS.text.light.secondary,
  },
  qty: {
    fontFamily: FONTS.inter.semiBold,
    fontSize: scale(14),
    color: COLORS.brand.primaryAccent[500],
  },
  totalRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: scale(16),
    paddingHorizontal: scale(16),
    backgroundColor: COLORS.brand.primaryAccent[100],
    borderTopWidth: 1,
    borderTopColor: COLORS.neutrals[300],
    borderStyle: "dashed",
  },
  totalLabel: {
    fontFamily: FONTS.inter.regular,
    fontSize: scale(13),
    color: COLORS.text.light.secondary,
  },
  totalValue: {
    fontFamily: FONTS.fraunces.bold,
    fontSize: scale(22),
    color: COLORS.text.light.primary,
  },
  emptySpace: { flex: 1 },
});
