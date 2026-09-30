// screens/design/EditDesignScreen.tsx
import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  Image,
  StyleSheet,
  TouchableWithoutFeedback,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from "react-native";
import BackHeader from "../../components/BackHeader";
import RulerDivider from "../../components/RulerDivider";
import PrimaryButton from "../../components/PrimaryButton";
import SecondaryButton from "../../components/SecondaryButton";
import GrainIndicator from "../../components/GrainIndicator";
import ErrorCard from "../../components/ErrorCard";
import UnderlineInput from "../../components/UnderlineInput";
import { applyEdit, undoEdit } from "../../services/designService"; // TODO: swap to ../../services/designService when going live
import {
  getErrorType,
  getInsufficientCreditsMessage,
} from "../../services/api";
import { useCurrentDesign } from "../../store/currentDesignStore";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RouteProp } from "@react-navigation/native";
import { MainStackParamList } from "../../navigation/MainNavigator";
import { scale } from "../../utils/responsive";
import { COLORS, FONTS } from "../../theme";
import Svg, { Path } from "react-native-svg";
import { ActivityIndicator } from "react-native";

type EditDesignScreenProps = {
  navigation: NativeStackNavigationProp<MainStackParamList, "EditDesign">;
  route: RouteProp<MainStackParamList, "EditDesign">;
};

export default function EditDesignScreen({
  navigation,
  route,
}: EditDesignScreenProps) {
  const { design, clientName, material, setDesign } = useCurrentDesign();
  const { projectId } = route.params;

  const [instruction, setInstruction] = useState("");
  const [applying, setApplying] = useState(false);
  const [undoing, setUndoing] = useState(false);
  const [nothingToUndo, setNothingToUndo] = useState(false);

  const [errorVisible, setErrorVisible] = useState(false);
  const [errorType, setErrorTypeState] = useState<"network" | "server" | "ai">(
    "ai",
  );
  const [creditsMessage, setCreditsMessage] = useState<string | null>(null);

  if (!design || !clientName || !material) {
    return (
      <View style={styles.container}>
        <Text>No design found.</Text>
      </View>
    );
  }
  const handleApply = async () => {
    if (!instruction.trim()) return;

    setApplying(true);
    setCreditsMessage(null);
    setNothingToUndo(false);
    try {
      const result = await applyEdit(projectId, instruction);
      console.log(JSON.stringify(result, null, 2));

      setDesign(
        { ...design, imageUrl: result.imageUrl },
        clientName ?? "",
        material ?? "",
      );
      setInstruction("");
    } catch (err) {
      const creditsMsg = getInsufficientCreditsMessage(err);
      if (creditsMsg) {
        setCreditsMessage(creditsMsg);
        return;
      }
      setErrorTypeState(getErrorType(err));
      setErrorVisible(true);
    } finally {
      setApplying(false);
    }
  };

  const handleUndo = async () => {
    setUndoing(true);
    setNothingToUndo(false);
    try {
      const result = await undoEdit(projectId);
      setDesign(
        { ...design, imageUrl: result.imageUrl },
        clientName ?? "",
        material ?? "",
      );
    } catch (err: any) {
      if (err?.response?.status === 400) {
        setNothingToUndo(true);
        return;
      }
      setErrorTypeState(getErrorType(err));
      setErrorVisible(true);
    } finally {
      setUndoing(false);
    }
  };
  const handleGenerateAnother = () => {
    navigation.navigate("GenerationLoading", { projectId });
  };
  const handleThisIsIt = () => {
    navigation.navigate("ConfirmDesign", { projectId });
  };

  return (
    <ScrollView
      style={{ flex: 1 }}
      contentContainerStyle={styles.container}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      automaticallyAdjustKeyboardInsets
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.headerRow}>
        <BackHeader
          style={{ flex: 1 }}
          label="Design Preview"
          onPress={() => navigation.goBack()}
        />

        <Pressable
          style={styles.undoBtn}
          onPress={handleUndo}
          disabled={undoing}
        >
          {undoing ? (
            <ActivityIndicator size="small" color={COLORS.neutrals[500]} />
          ) : (
            <>
              <Svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                <Path
                  d="M10.4167 6.66659C8.20841 6.66659 6.20841 7.49159 4.66675 8.83325L1.66675 5.83325V13.3333H9.16675L6.15008 10.3166C7.30841 9.34992 8.78341 8.74992 10.4167 8.74992C13.3667 8.74992 15.8751 10.6749 16.7501 13.3333L18.7251 12.6833C17.5667 9.19159 14.2917 6.66659 10.4167 6.66659Z"
                  fill={COLORS.neutrals[500]}
                />
              </Svg>
              <Text style={styles.undoText}>Undo</Text>
            </>
          )}
        </Pressable>
      </View>
      <RulerDivider />
      <View style={styles.pageMain}>
        <View style={styles.imageContainer}>
          {nothingToUndo && (
            <Text style={styles.nothingToUndoText}>No edits to undo yet.</Text>
          )}
          <Image
            source={{ uri: design.imageUrl ?? undefined }}
            style={styles.image}
            resizeMode="cover"
          />
          <View style={styles.grainIndicatorWrapper}>
            <GrainIndicator />
          </View>
        </View>

        <View style={styles.editCard}>
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
            }}
          >
            <Text style={styles.editLabel}>TELL GRAIN WHAT TO CHANGE</Text>
            <Text style={styles.datePlaceholder}>-/-/-</Text>
          </View>
          <UnderlineInput
            placeholder='eg. "Remove the bottom cabinet and add drawers instead..."'
            value={instruction}
            onChangeText={setInstruction}
            multiline={true}
          />
          {/* <TextInput
            style={styles.editInput}
            placeholder='e.g. ""'
            placeholderTextColor={COLORS.text.light.muted}
            value={instruction}
            onChangeText={setInstruction}
            multiline
          /> */}

          <View style={styles.dashedDivider} />

          <View style={styles.applyRow}>
            <Text style={styles.creditsText}>25 credits per edit</Text>
            <Pressable
              style={styles.applyBtn}
              onPress={handleApply}
              disabled={!instruction.trim() || applying}
            >
              {applying ? (
                <ActivityIndicator color={COLORS.text.dark.primary} />
              ) : (
                <Text style={styles.applyText}>Apply</Text>
              )}
            </Pressable>
            {/* <PrimaryButton
              label="Apply"
              onPress={handleApply}
              disabled={!instruction.trim()}
              loading={applying}
            /> */}
          </View>
        </View>
      </View>
      <View style={styles.emptySpace}></View>
      <View style={styles.btnContainer}>
        <View style={{ flex: 1.6 }}>
          <SecondaryButton
            label={"Generate \n Another"}
            onPress={handleGenerateAnother}
            cpa="20"
          />
        </View>
        <View style={{ flex: 2 }}>
          <PrimaryButton label="This is it" onPress={handleThisIsIt} />
        </View>
      </View>

      {creditsMessage && (
        <View>
          <Text>{creditsMessage}</Text>
          {/* TODO(credits): insufficient-credits UI, deferred until Figma design exists */}
        </View>
      )}

      <ErrorCard
        visible={errorVisible}
        type={errorType}
        onRetry={handleApply}
        onDismiss={() => setErrorVisible(false)}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    paddingHorizontal: scale(28),
    paddingVertical: scale(56),
    gap: scale(24),
  },
  headerRow: {
    // width: "100%",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  undoBtn: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: scale(4),
    paddingHorizontal: scale(8),
    borderWidth: scale(1),
    borderRadius: scale(4),
    borderColor: COLORS.neutrals[300],
    gap: scale(4),
    alignContent: "center",
  },
  undoText: {
    fontFamily: FONTS.inter.medium,
    fontSize: scale(12),
    color: COLORS.text.light.muted,
  },
  pageMain: {
    gap: scale(16),
    width: "100%",
  },
  nothingToUndoText: {
    fontFamily: FONTS.inter.bold,
    letterSpacing: 0.5,
    fontSize: scale(12),
    color: COLORS.brand.secondaryAccent[100],
    position: "absolute",
    top: scale(10),
    left: scale(10),
    zIndex: 999,
  },
  imageContainer: {
    width: "100%",
    aspectRatio: 1,
    borderRadius: scale(8),
    overflow: "hidden",
    backgroundColor: COLORS.brand.surface.dark[900],
    position: "relative",
  },
  image: { width: "100%", height: "100%" },
  grainIndicatorWrapper: {
    position: "absolute",
    top: scale(16),
    right: scale(16),
  },
  editCard: {
    width: "100%",
    gap: scale(12),
    paddingHorizontal: scale(24),
    paddingVertical: scale(16),
    borderRadius: scale(8),
    borderWidth: 1,
    backgroundColor: COLORS.brand.surface.light[100],
    borderColor: COLORS.neutrals[400],
  },
  editLabel: {
    fontFamily: FONTS.inter.medium,
    fontSize: scale(12),
    letterSpacing: 0.7,
    color: COLORS.brand.secondaryAccent[400],
  },
  datePlaceholder: {
    fontFamily: FONTS.inter.light,
    fontSize: scale(14),
    letterSpacing: 1,
    color: COLORS.text.light.muted,
  },
  dashedDivider: {
    borderBottomWidth: 1.5,
    borderStyle: "dashed",
    borderColor: COLORS.neutrals[300],
    marginHorizontal: scale(-24),
  },
  applyRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  creditsText: {
    fontFamily: FONTS.inter.medium,
    fontSize: scale(12),
    letterSpacing: 0.4,
    color: COLORS.text.light.muted,
  },
  applyBtn: {
    paddingHorizontal: scale(16),
    paddingVertical: scale(8),
    backgroundColor: COLORS.brand.primaryAccent[400],
    borderRadius: scale(8),
  },
  applyText: {
    fontFamily: FONTS.inter.semiBold,
    color: COLORS.text.dark.primary,
    fontSize: scale(14),
    letterSpacing: 0.7,
  },
  emptySpace: {
    flex: 1,
  },
  btnContainer: { flexDirection: "row", width: "100%", gap: scale(12) },
});
