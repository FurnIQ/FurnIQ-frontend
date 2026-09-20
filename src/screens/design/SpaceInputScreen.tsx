// screens/design/SpaceInputScreen.tsx
// import {} from "react-native";
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  TouchableWithoutFeedback,
  Keyboard,
} from "react-native";
import BackHeader from "../../components/BackHeader";
import RulerDivider from "../../components/RulerDivider";
import DimensionStepper from "../../components/DimensionStepper";
import PrimaryButton from "../../components/PrimaryButton";
import ErrorCard from "../../components/ErrorCard";
import {
  getFurnitureTypes,
  FurnitureType,
} from "../../services/furnitureTypeService";
import { createProject } from "../../services/projectService";
import { generateDesign } from "../../services/designService";
import { getErrorType } from "../../services/api";
import { useCurrentProject } from "../../store/currentProjectStore";
import { mmToCm, cmToMm, feetToCm, cmToFeet } from "../../utils/units";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { MainStackParamList } from "../../navigation/MainNavigator";
import { scale } from "../../utils/responsive";
import { COLORS, FONTS } from "../../theme";
import { ActivityIndicator } from "react-native";

type SpaceInputScreenProps = {
  navigation: NativeStackNavigationProp<MainStackParamList, "SpaceInput">;
};

type Unit = "mm" | "ft";
type FailedAction = "loadTypes" | "generate" | null;

export default function SpaceInputScreen({
  navigation,
}: SpaceInputScreenProps) {
  const { draft, resetDraft } = useCurrentProject();

  const [types, setTypes] = useState<FurnitureType[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [errorVisible, setErrorVisible] = useState(false);
  const [errorType, setErrorTypeState] = useState<"network" | "server" | "ai">(
    "server",
  );
  const [lastFailedAction, setLastFailedAction] = useState<FailedAction>(null);

  const [unit, setUnit] = useState<Unit>("ft");

  // source of truth — always cm
  const [depthCm, setDepthCm] = useState(0);
  const [widthCm, setWidthCm] = useState(0);
  const [heightCm, setHeightCm] = useState(0);

  const loadTypes = async () => {
    setLoading(true);
    try {
      const data = await getFurnitureTypes();
      setTypes(data);
      setErrorVisible(false);
    } catch (err) {
      setErrorTypeState(getErrorType(err));
      setLastFailedAction("loadTypes");
      setErrorVisible(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTypes();
  }, []);

  const selectedType = types.find((t) => t.name === draft.furnitureType);

  // convert cm -> displayed unit for rendering
  const toDisplay = (cm: number) => (unit === "mm" ? cmToMm(cm) : cmToFeet(cm));

  // convert typed display value -> cm for storage
  const fromDisplay = (value: number) =>
    unit === "mm" ? mmToCm(value) : feetToCm(value);

  const dimensionsValid =
    !!selectedType &&
    depthCm >= selectedType.minDepth &&
    depthCm <= selectedType.maxDepth &&
    widthCm >= selectedType.minWidth &&
    widthCm <= selectedType.maxWidth &&
    heightCm >= selectedType.minHeight &&
    heightCm <= selectedType.maxHeight;

  const handleGenerateDesign = async () => {
    if (
      !draft.clientName ||
      !draft.name ||
      !draft.furnitureType ||
      !draft.material
    ) {
      return; // shouldn't happen if flow was followed, but guards against a bad state
    }

    setSubmitting(true);
    try {
      const project = await createProject({
        clientName: draft.clientName,
        projectName: draft.name,
        furnitureType: draft.furnitureType,
        material: draft.material,
        roomWidth: widthCm,
        roomHeight: heightCm,
        roomDepth: depthCm,
      });
      console.log(project);
      await generateDesign(project.id);

      resetDraft();
      navigation.navigate("GenerationLoading", { projectId: project.id });
    } catch (err) {
      console.log(err); // temporary
      setErrorTypeState(getErrorType(err));
      setLastFailedAction("generate");
      setErrorVisible(true);
    } finally {
      setSubmitting(false);
    }
  };

  const handleRetry = () => {
    setErrorVisible(false);
    if (lastFailedAction === "loadTypes") loadTypes();
    if (lastFailedAction === "generate") handleGenerateDesign();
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
    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
      <View style={styles.container}>
        <BackHeader
          label="Furniture type"
          onPress={() => navigation.goBack()}
        />
        <RulerDivider />

        <View style={styles.headerRow}>
          <View>
            <Text style={styles.eyebrow}>STEP 2 OF 2</Text>
          </View>
          <View style={styles.headerBottomGroup}>
            <Text style={styles.headline}>Tell me{"\n"}the space</Text>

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

        {/* 3D wireframe cube visual goes here — separate build */}

        <View style={styles.dimensionsRow}>
          <DimensionStepper
            label="DEPTH"
            value={toDisplay(depthCm)}
            unit={unit}
            min={selectedType ? toDisplay(selectedType.minDepth) : undefined}
            max={selectedType ? toDisplay(selectedType.maxDepth) : undefined}
            onChange={(val) => setDepthCm(fromDisplay(val))}
          />
          <DimensionStepper
            label="WIDTH"
            value={toDisplay(widthCm)}
            unit={unit}
            min={selectedType ? toDisplay(selectedType.minWidth) : undefined}
            max={selectedType ? toDisplay(selectedType.maxWidth) : undefined}
            onChange={(val) => setWidthCm(fromDisplay(val))}
          />
          <DimensionStepper
            label="HEIGHT"
            value={toDisplay(heightCm)}
            unit={unit}
            min={selectedType ? toDisplay(selectedType.minHeight) : undefined}
            max={selectedType ? toDisplay(selectedType.maxHeight) : undefined}
            onChange={(val) => setHeightCm(fromDisplay(val))}
          />
        </View>

        {/* "Add a room photo" — hidden/disabled for V1, backend not built yet */}
        <View style={styles.emptySpace}></View>

        <PrimaryButton
          label="Generate Design"
          onPress={handleGenerateDesign}
          disabled={!dimensionsValid}
          loading={submitting}
        />

        <ErrorCard
          visible={errorVisible}
          type={errorType}
          onRetry={handleRetry}
          onDismiss={() => setErrorVisible(false)}
        />
      </View>
    </TouchableWithoutFeedback>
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
  headerRow: {
    width: "100%",
    gap: scale(4),
  },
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
  unitToggle: {
    flexDirection: "row",
    width: scale(125),
    height: scale(40),
    gap: scale(2),
    padding: scale(4),
    overflow: "visible",
    backgroundColor: COLORS.neutrals[100],
    borderColor: COLORS.neutrals[300],
    borderWidth: scale(1),
    borderRadius: scale(8),
  },
  unitOption: {
    flex: 1,
    height: "100%",
    padding: scale(10),
    alignItems: "center",
    justifyContent: "center",
    borderRadius: scale(8),
  },
  unitOptionActive: {
    flex: 1,
    height: "100%",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COLORS.brand.primaryAccent[900],
  },
  unitText: {
    fontSize: scale(12),
    color: COLORS.text.light.muted,
    fontFamily: FONTS.inter.semiBold,
    letterSpacing: 1.5,
  },
  unitTextActive: {
    color: COLORS.text.dark.primary,
  },
  dimensionsRow: {
    flexDirection: "row",
    width: "100%",
    gap: scale(4),
    justifyContent: "space-between",
  },
  emptySpace: {
    flex: 1,
  },
});
