// screens/design/FurnitureTypeScreen.tsx
import React, { useEffect, useState } from "react";
import { View, Text, ScrollView, StyleSheet } from "react-native";
import BackHeader from "../../components/BackHeader";
import RulerDivider from "../../components/RulerDivider";
import CategoryCard from "../../components/CategoryCard";
import TypeSheet from "../../components/TypeSheet";
import MaterialSheet from "../../components/MaterialSheet";
import ConfirmationPopup from "../../components/ConfirmationPopup";
import ErrorCard from "../../components/ErrorCard";
import {
  getFurnitureTypes,
  FurnitureType,
} from "../../services/furnitureTypeService";
import { getErrorType } from "../../services/api";
import { getCategoryIcon } from "../../utils/categoryIcons";
import { useCurrentProject } from "../../store/currentProjectStore";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { MainStackParamList } from "../../navigation/MainNavigator";
import { scale } from "../../utils/responsive";
import { COLORS, FONTS } from "../../theme";
import { ActivityIndicator } from "react-native";

type FurnitureTypeScreenProps = {
  navigation: NativeStackNavigationProp<MainStackParamList, "FurnitureType">;
};

export default function FurnitureTypeScreen({
  navigation,
}: FurnitureTypeScreenProps) {
  const { draft, setFurnitureType, setMaterial, resetDraft, setCategory } =
    useCurrentProject();

  const [types, setTypes] = useState<FurnitureType[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorVisible, setErrorVisible] = useState(false);
  const [errorType, setErrorTypeState] = useState<"network" | "server" | "ai">(
    "server",
  );

  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [typeSheetVisible, setTypeSheetVisible] = useState(false);
  const [materialSheetVisible, setMaterialSheetVisible] = useState(false);
  const [confirmVisible, setConfirmVisible] = useState(false);

  const loadTypes = async () => {
    setLoading(true);
    try {
      const data = await getFurnitureTypes();
      setTypes(data);
      setErrorVisible(false);
    } catch (err) {
      setErrorTypeState(getErrorType(err));
      setErrorVisible(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTypes();
  }, []);

  const categories = [...new Set(types.map((t) => t.category))];

  const typesInSelectedCategory = types.filter(
    (t) => t.category === selectedCategory,
  );

  const selectedTypeObj = types.find((t) => t.name === draft.furnitureType);

  const handleCategoryPress = (category: string) => {
    setSelectedCategory(category);
    setCategory(category);
    setTypeSheetVisible(true);
  };

  const handleTypeSelect = (typeName: string) => {
    setFurnitureType(typeName);
    setTypeSheetVisible(false);
    setMaterialSheetVisible(true);
  };

  const handleMaterialSelect = (material: string) => {
    setMaterial(material);
    setMaterialSheetVisible(false);
    setConfirmVisible(true);
  };

  const handleConfirm = () => {
    setConfirmVisible(false);
    // console.log(draft);
    navigation.navigate("SpaceInput");
  };

  const handleConfirmCancel = () => {
    setConfirmVisible(false);
    setTypeSheetVisible(true);
  };

  const handleResetAll = () => {
    setTypeSheetVisible(false);
    setMaterialSheetVisible(false);
    setConfirmVisible(false);
    setSelectedCategory(null);
    resetDraft();
  };
  const handleBackToTypeSheet = () => {
    setMaterialSheetVisible(false);
    setConfirmVisible(false);
    setTypeSheetVisible(true);
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator />
        {/* TODO(Phase 3): swap for Rive small-loader animation */}
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <BackHeader label="Projects" onPress={() => navigation.goBack()} />
      <RulerDivider />

      <View style={styles.headerWrapper}>
        <Text style={styles.eyebrow}>STEP 1 OF 2</Text>
        <Text style={styles.headline}>What are we building?</Text>
      </View>

      <ScrollView contentContainerStyle={styles.grid}>
        {categories.map((category) => (
          <CategoryCard
            key={category}
            label={category}
            icon={getCategoryIcon(category)}
            selected={selectedCategory === category}
            onPress={() => handleCategoryPress(category)}
          />
        ))}
      </ScrollView>

      <TypeSheet
        visible={typeSheetVisible}
        types={typesInSelectedCategory}
        selectedTypeName={draft.furnitureType}
        onSelect={handleTypeSelect}
        onDismiss={handleResetAll}
        onClose={handleResetAll}
      />

      <MaterialSheet
        visible={materialSheetVisible}
        furnitureTypeName={draft.furnitureType}
        materials={selectedTypeObj?.validMaterials ?? []}
        selectedMaterial={draft.material}
        onSelect={handleMaterialSelect}
        onDismiss={handleResetAll}
        onClose={handleBackToTypeSheet}
      />

      <ConfirmationPopup
        visible={confirmVisible}
        furnitureType={draft.furnitureType}
        material={draft.material}
        onConfirm={handleConfirm}
        onCancel={handleBackToTypeSheet}
      />

      <ErrorCard
        visible={errorVisible}
        type={errorType}
        onRetry={() => {
          setErrorVisible(false);
          loadTypes();
        }}
        onDismiss={() => setErrorVisible(false)}
      />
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
    backgroundColor: COLORS.brand.surface.light[50],
  },
  headerWrapper: {
    width: "100%",
    gap: scale(4),
  },
  eyebrow: {
    fontSize: scale(14),
    textTransform: "uppercase",
    fontFamily: FONTS.inter.medium,
    letterSpacing: 0.5,
    color: COLORS.brand.primaryAccent[400],
  },
  headline: {
    fontSize: scale(27),
    letterSpacing: 0.5,
    fontFamily: FONTS.fraunces.semiBoldItalic,
    color: COLORS.text.light.primary,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingVertical: scale(8),
    gap: scale(16),
  },
});
