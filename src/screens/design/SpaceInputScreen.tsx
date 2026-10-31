// screens/design/SpaceInputScreen.tsx
import React, { useEffect, useState } from "react";
import { View, Text, Pressable, StyleSheet, ScrollView } from "react-native";
import BackHeader from "../../components/BackHeader";
import RulerDivider from "../../components/RulerDivider";
import DimensionStepper from "../../components/DimensionStepper";
import PrimaryButton from "../../components/PrimaryButton";
import ErrorCard from "../../components/ErrorCard";
import { FurnitureType } from "../../services/furnitureTypeService";
import { createProject } from "../../services/projectService";
import { getErrorType } from "../../services/api";
import { useCurrentProject } from "../../store/currentProjectStore";
import { mmToCm, cmToMm, feetToCm, cmToFeet } from "../../utils/units";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { MainStackParamList } from "../../navigation/MainNavigator";
import { scale } from "../../utils/responsive";
import { COLORS, FONTS } from "../../theme";

import SpaceCube from "../../components/SpaceCube";

import { withLoader } from "../../store/loaderStore";

import {
  getCachedFurnitureTypes,
  loadFurnitureTypes,
} from "../../store/furnitureTypesCache";

type SpaceInputScreenProps = {
  navigation: NativeStackNavigationProp<MainStackParamList, "SpaceInput">;
};

type Unit = "mm" | "ft";
type FailedAction = "loadTypes" | "createProject" | null;

export default function SpaceInputScreen({
  navigation,
}: SpaceInputScreenProps) {
  const { draft, resetDraft } = useCurrentProject();

  const [types, setTypes] = useState<FurnitureType[]>(
    () => getCachedFurnitureTypes() ?? [],
  );

  const [submitting, setSubmitting] = useState(false);

  const [errorVisible, setErrorVisible] = useState(false);
  const [errorType, setErrorTypeState] = useState<"network" | "server" | "ai">(
    "server",
  );
  const [lastFailedAction, setLastFailedAction] = useState<FailedAction>(null);

  const [unit, setUnit] = useState<Unit>("ft");

  const [depthCm, setDepthCm] = useState(0);
  const [widthCm, setWidthCm] = useState(0);
  const [heightCm, setHeightCm] = useState(0);

  const [depthError, setDepthError] = useState(false);
  const [widthError, setWidthError] = useState(false);
  const [heightError, setHeightError] = useState(false);
  const hasAnyFieldError = depthError || widthError || heightError;

  const [rotating, setRotating] = useState(false);

  const loadTypes = async () => {
    try {
      const data = await withLoader(() => loadFurnitureTypes());
      setTypes(data);
      setErrorVisible(false);
    } catch (err) {
      setErrorTypeState(getErrorType(err));
      setErrorVisible(true);
    }
  };

  useEffect(() => {
    if (types.length === 0) loadTypes();
  }, []);

  useEffect(() => {
    loadTypes();
  }, []);

  const selectedType = types.find((t) => t.name === draft.furnitureType);

  const toDisplay = (cm: number) => (unit === "mm" ? cmToMm(cm) : cmToFeet(cm));
  const fromDisplay = (value: number) =>
    unit === "mm" ? mmToCm(value) : feetToCm(value);
  const stepForUnit = unit === "mm" ? 10 : 0.1;

  const dimensionsValid =
    !hasAnyFieldError &&
    !!selectedType &&
    depthCm >= selectedType.minDepth &&
    depthCm <= selectedType.maxDepth &&
    widthCm >= selectedType.minWidth &&
    widthCm <= selectedType.maxWidth &&
    heightCm >= selectedType.minHeight &&
    heightCm <= selectedType.maxHeight;

  // creates the project only — GenerationLoadingScreen owns generate → getProject → generateImage
  const handleGenerateDesign = async () => {
    if (
      !draft.clientName ||
      !draft.name ||
      !draft.furnitureType ||
      !draft.material
    ) {
      return;
    }

    setSubmitting(true);
    try {
      const project = await withLoader(() =>
        createProject({
          clientName: draft.clientName,
          projectName: draft.name,
          furnitureType: draft.furnitureType,
          material: draft.material,
          roomWidth: widthCm,
          roomHeight: heightCm,
          roomDepth: depthCm,
        }),
      );
      navigation.navigate("GenerationLoading", { projectId: project.id });
    } catch (err) {
      setErrorTypeState(getErrorType(err));
      setLastFailedAction("createProject");
      setErrorVisible(true);
    } finally {
      setSubmitting(false);
    }
  };

  const handleRetry = () => {
    setErrorVisible(false);
    if (lastFailedAction === "loadTypes") loadTypes();
    if (lastFailedAction === "createProject") handleGenerateDesign();
  };

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.scrollContent}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      automaticallyAdjustKeyboardInsets
      showsVerticalScrollIndicator={false}
      scrollEnabled={!rotating}
    >
      <BackHeader label="Furniture type" onPress={() => navigation.goBack()} />
      <RulerDivider />

      <View style={styles.headerRow}>
        <Text style={styles.eyebrow}>STEP 2 OF 2</Text>

        <View style={styles.headerBottomGroup}>
          <Text style={styles.headline}>
            Give <Text style={styles.grainHeadline}>Grain</Text>
            {"\n"}the space
          </Text>

          <View style={styles.unitToggle}>
            <Pressable
              onPress={() => setUnit("mm")}
              style={[
                styles.unitOption,
                unit === "mm" && styles.unitOptionActive,
              ]}
            >
              <Text
                style={[
                  styles.unitText,
                  unit === "mm" && styles.unitTextActive,
                ]}
              >
                mm
              </Text>
            </Pressable>
            <Pressable
              onPress={() => setUnit("ft")}
              style={[
                styles.unitOption,
                unit === "ft" && styles.unitOptionActive,
              ]}
            >
              <Text
                style={[
                  styles.unitText,
                  unit === "ft" && styles.unitTextActive,
                ]}
              >
                ft
              </Text>
            </Pressable>
          </View>
        </View>
      </View>

      <View style={styles.cubePlaceholder}>
        <SpaceCube
          widthCm={widthCm}
          heightCm={heightCm}
          depthCm={depthCm}
          maxWidthCm={selectedType?.maxWidth}
          maxHeightCm={selectedType?.maxHeight}
          maxDepthCm={selectedType?.maxDepth}
          onDragChange={setRotating}
        />
      </View>

      <View style={styles.dimensionsCard}>
        <DimensionStepper
          label="DEPTH"
          value={toDisplay(depthCm)}
          unit={unit}
          step={stepForUnit}
          min={selectedType ? toDisplay(selectedType.minDepth) : undefined}
          max={selectedType ? toDisplay(selectedType.maxDepth) : undefined}
          onChange={(val) => setDepthCm(fromDisplay(val))}
          onErrorChange={setDepthError}
        />
        <DimensionStepper
          label="WIDTH"
          value={toDisplay(widthCm)}
          unit={unit}
          step={stepForUnit}
          min={selectedType ? toDisplay(selectedType.minWidth) : undefined}
          max={selectedType ? toDisplay(selectedType.maxWidth) : undefined}
          onChange={(val) => setWidthCm(fromDisplay(val))}
          onErrorChange={setWidthError}
        />
        <DimensionStepper
          label="HEIGHT"
          value={toDisplay(heightCm)}
          unit={unit}
          step={stepForUnit}
          min={selectedType ? toDisplay(selectedType.minHeight) : undefined}
          max={selectedType ? toDisplay(selectedType.maxHeight) : undefined}
          onChange={(val) => setHeightCm(fromDisplay(val))}
          onErrorChange={setHeightError}
        />
      </View>

      {/* "Add a room photo" — hidden/disabled for V1, backend not built yet */}

      <View style={styles.emptySpace} />
      <View style={{ width: "100%" }}>
        <PrimaryButton
          label="Generate Design"
          onPress={handleGenerateDesign}
          disabled={!dimensionsValid}
          loading={submitting}
        />
      </View>
      <ErrorCard
        visible={errorVisible}
        type={errorType}
        onRetry={handleRetry}
        onDismiss={() => setErrorVisible(false)}
      />
    </ScrollView>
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
  scroll: {
    flex: 1,
    backgroundColor: COLORS.brand.surface.light[50],
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: scale(28),
    paddingVertical: scale(56),
    gap: scale(24),
  },
  loadingContainer: { alignItems: "center", justifyContent: "center" },
  headerRow: { width: "100%", gap: scale(4) },
  eyebrow: {
    fontFamily: FONTS.inter.medium,
    color: COLORS.brand.primaryAccent[400],
    fontSize: scale(14),
    letterSpacing: 1.2,
  },
  headerBottomGroup: {
    width: "100%",
    alignItems: "flex-end",
    justifyContent: "space-between",
    flexDirection: "row",
  },
  headline: {
    fontFamily: FONTS.fraunces.semiBoldItalic,
    color: COLORS.text.light.primary,
    fontSize: scale(27),
    letterSpacing: 0.5,
  },
  grainHeadline: {
    color: COLORS.brand.secondaryAccent[400],
  },
  unitToggle: {
    flexDirection: "row",
    width: scale(125),
    height: scale(40),
    gap: scale(2),
    padding: scale(4),
    backgroundColor: COLORS.neutrals[100],
    borderColor: COLORS.neutrals[300],
    borderWidth: scale(1),
    borderRadius: scale(8),
  },
  unitOption: {
    flex: 1,
    height: "100%",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: scale(8),
  },
  unitOptionActive: { backgroundColor: COLORS.brand.primaryAccent[900] },
  unitText: {
    fontSize: scale(12),
    color: COLORS.text.light.muted,
    fontFamily: FONTS.inter.semiBold,
    letterSpacing: 1.5,
  },
  unitTextActive: { color: COLORS.text.dark.primary },
  dimensionsCard: {
    width: "100%",
    gap: scale(16),
    paddingHorizontal: scale(16),
    paddingVertical: scale(16),
    borderRadius: scale(8),
    borderWidth: scale(1),
    borderColor: COLORS.neutrals[300],
  },
  cubePlaceholder: {
    width: "100%",
    height: scale(188),
    borderRadius: scale(8),
    backgroundColor: COLORS.brand.surface.dark[900],
    alignItems: "center",
    justifyContent: "center",
  },
  cubePlaceholderText: {
    fontFamily: FONTS.inter.regular,
    fontSize: scale(13),
    color: COLORS.text.dark.muted ?? COLORS.neutrals[400],
  },
  emptySpace: { flex: 1 },
});
