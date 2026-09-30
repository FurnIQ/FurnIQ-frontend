// screens/design/DesignPreviewScreen.tsx
import React from "react";
import { View, Text, Image, StyleSheet, Pressable } from "react-native";
import BackHeader from "../../components/BackHeader";
import RulerDivider from "../../components/RulerDivider";
import PrimaryButton from "../../components/PrimaryButton";
import SecondaryButton from "../../components/SecondaryButton";
import GrainIndicator from "../../components/GrainIndicator";
import { useCurrentDesign } from "../../store/currentDesignStore";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RouteProp } from "@react-navigation/native";
import { MainStackParamList } from "../../navigation/MainNavigator";
import { scale } from "../../utils/responsive";
import { COLORS, FONTS } from "../../theme";
import { cmToMm } from "../../utils/units";
import Svg, { Path } from "react-native-svg";

type DesignPreviewScreenProps = {
  navigation: NativeStackNavigationProp<MainStackParamList, "DesignPreview">;
  route: RouteProp<MainStackParamList, "DesignPreview">;
};

export default function DesignPreviewScreen({
  navigation,
  route,
}: DesignPreviewScreenProps) {
  const { projectId } = route.params;
  const { design } = useCurrentDesign();

  if (!design) {
    // shouldn't happen if navigation always follows GenerationLoading, but guards against a bad state
    return (
      <View style={styles.container}>
        <Text>No design found.</Text>
      </View>
    );
  }

  const handleGenerateAnother = () => {
    navigation.navigate("GenerationLoading", { projectId });
  };

  const handleEditThis = () => {
    navigation.navigate("EditDesign", { projectId });
  };

  const handleThisIsIt = () => {
    navigation.navigate("ConfirmDesign", { projectId });
  };

  // console.log(design);
  return (
    <View style={styles.container}>
      <BackHeader
        label="Projects"
        onPress={() =>
          navigation.reset({ index: 0, routes: [{ name: "Home" }] })
        }
      />
      <RulerDivider flipped={true} />

      <View style={styles.imageContainer}>
        <Image
          source={{ uri: design.imageUrl ?? undefined }}
          style={styles.image}
          resizeMode="cover"
        />
        <View style={styles.grainIndicatorWrapper}>
          <GrainIndicator />
        </View>
      </View>

      <View style={styles.detailsCard}>
        <View style={styles.detailCol}>
          <Text style={styles.furnitureType}>{design.furnitureType}</Text>

          {/* <Text style={styles.detailLabel}>Dimensions</Text> */}
          <Text style={styles.detailValue}>
            {cmToMm(design.componentJson.totalWidth)} ×{" "}
            {cmToMm(design.componentJson.totalDepth)} ×{" "}
            {cmToMm(design.componentJson.totalHeight)} mm
          </Text>
        </View>
        <Pressable style={styles.view3dButton} disabled>
          <Svg
            width={scale(15)}
            height={scale(16)}
            viewBox="0 0 15 16"
            fill="none"
          >
            <Path
              d="M7.29999 14.9999V7.99991M7.29999 7.99991L13.411 4.47192M7.29999 7.99991L1.189 4.47192M13.6 10.8055V5.19292C13.5995 4.94867 13.5346 4.70887 13.4117 4.4978C13.2887 4.28674 13.1122 4.11191 12.9 3.99102L7.99998 1.18542C7.7867 1.0639 7.54546 1 7.29999 1C7.05451 1 6.81327 1.0639 6.59999 1.18542L1.7 3.99102C1.2667 4.23952 1 4.69802 1 5.19362V10.8062C1 11.3025 1.2667 11.7603 1.7 12.0081L6.59999 14.8137C6.81327 14.9352 7.05451 14.9991 7.29999 14.9991C7.54546 14.9991 7.7867 14.9352 7.99998 14.8137L12.9 12.0081C13.3333 11.7596 13.6 11.3011 13.6 10.8055Z"
              stroke={COLORS.text.light.muted}
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </Svg>

          <Text style={styles.view3dText}>View 3D</Text>
        </Pressable>
      </View>

      <View style={styles.emptySpace} />
      <View style={styles.btnRow}>
        <View style={{ width: "100%" }}>
          <PrimaryButton label="This is it" onPress={handleThisIsIt} />
        </View>

        <View style={styles.secondaryRow}>
          <View style={{ flex: 1 }}>
            <SecondaryButton
              label="Edit this"
              onPress={handleEditThis}
              cpa="25"
            />
          </View>
          <View style={{ flex: 1 }}>
            <SecondaryButton
              label="Generate Another"
              onPress={handleGenerateAnother}
              cpa="20"
            />
          </View>
        </View>
      </View>

      {/* TODO(credits): insufficient-credits UI, deferred until Figma design exists */}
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
  imageContainer: {
    width: "100%",
    aspectRatio: 1 / 1,
    borderRadius: scale(8),
    overflow: "hidden",
    backgroundColor: COLORS.brand.surface.dark[900],
  },
  image: { width: "100%", height: "100%" },
  grainIndicatorWrapper: {
    position: "absolute",
    top: scale(16),
    right: scale(16),
  },
  detailsCard: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    width: "100%",
    padding: scale(16),
    backgroundColor: COLORS.neutrals[100],
    borderRadius: scale(8),
    borderWidth: 1.1,
    borderColor: COLORS.neutrals[300],
  },
  detailCol: { gap: scale(8) },
  furnitureType: {
    fontFamily: FONTS.fraunces.semiBold,
    fontSize: scale(16),
    letterSpacing: 0.5,
    color: COLORS.text.light.primary,
  },
  detailValue: {
    fontFamily: FONTS.inter.regular,
    color: COLORS.text.light.secondary,
    fontSize: scale(12),
  },
  view3dButton: {
    padding: scale(8),
    gap: scale(8),
    flexDirection: "row",
    borderRadius: scale(8),
    borderWidth: 1,
    borderColor: COLORS.text.light.muted,
  },
  view3dText: {
    fontFamily: FONTS.inter.medium,
    color: COLORS.text.light.muted,
    fontSize: scale(12),
  },
  emptySpace: { flex: 1 },
  btnRow: { gap: scale(12) },
  secondaryRow: { flexDirection: "row", gap: scale(12), width: "100%" },
});
