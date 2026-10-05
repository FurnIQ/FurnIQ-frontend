// screens/design/ConfirmDesignScreen.tsx
import React, { useState } from "react";
import { View, Text, Image, StyleSheet } from "react-native";
import BackHeader from "../../components/BackHeader";
import RulerDivider from "../../components/RulerDivider";
import PrimaryButton from "../../components/PrimaryButton";
import TertiaryButton from "../../components/TertiaryButton";
import ErrorCard from "../../components/ErrorCard";
import { useCurrentDesign } from "../../store/currentDesignStore";
import { confirmDesign } from "../../services/designService";
import {
  getErrorType,
  getInsufficientCreditsMessage,
} from "../../services/api";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RouteProp } from "@react-navigation/native";
import { MainStackParamList } from "../../navigation/MainNavigator";
import { scale } from "../../utils/responsive";
import { COLORS, FONTS } from "../../theme";
import Svg, { Path } from "react-native-svg";

type ConfirmDesignScreenProps = {
  navigation: NativeStackNavigationProp<MainStackParamList, "ConfirmDesign">;
  route: RouteProp<MainStackParamList, "ConfirmDesign">;
};

export default function ConfirmDesignScreen({
  navigation,
  route,
}: ConfirmDesignScreenProps) {
  const { projectId } = route.params;
  const { design, clientName, material } = useCurrentDesign();

  const [confirming, setConfirming] = useState(false);
  const [errorType, setErrorType] = useState<
    "network" | "server" | "ai" | null
  >(null);

  if (!design) {
    return (
      <View style={styles.container}>
        <Text>No design found.</Text>
      </View>
    );
  }

  const totalPanels = design.componentJson.components.reduce(
    (sum, c) => sum + c.qty,
    0,
  );

  const handleConfirm = async () => {
    if (confirming) return;
    setErrorType(null);
    setConfirming(true);
    try {
      const { breakdown } = await confirmDesign(projectId);
      // reset (not navigate): back from the breakdown lands on Home, never back
      // into Confirm, so the 5-credit call can't be fired twice from inside the flow
      navigation.reset({
        index: 1,
        routes: [
          { name: "Home" },
          { name: "MaterialBreakdown", params: { projectId, breakdown } },
        ],
      });
    } catch (err) {
      const creditsMsg = getInsufficientCreditsMessage(err);
      if (creditsMsg) {
        // TODO(credits): fire Toast "insufficientCredits" once Toast is wired (dev build only)
      } else {
        setErrorType(getErrorType(err));
      }
    } finally {
      setConfirming(false);
    }
  };

  const handleGoBackAndEdit = () => {
    navigation.goBack();
  };

  return (
    <View style={styles.container}>
      <BackHeader label="Edit design" onPress={() => navigation.goBack()} />
      <RulerDivider />

      <View style={styles.headerBlock}>
        <Text style={styles.eyebrow}>LOCK IN THE DESIGN</Text>
        <Text style={styles.headline}>Happy with this one?</Text>
      </View>

      <View style={styles.row}>
        <View style={styles.imageContainer}>
          <Image
            source={{ uri: design.imageUrl ?? undefined }}
            style={styles.image}
            resizeMode="cover"
          />
        </View>
        <View style={styles.detailsCard}>
          <View style={{ gap: scale(4) }}>
            <Text style={styles.furnitureType}>{design.furnitureType}</Text>
            <Text style={styles.clientNameText}>{clientName}</Text>
          </View>
          <View style={{ gap: scale(8) }}>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Size</Text>
              <Text style={styles.detailValue}>
                {design.componentJson.totalWidth} ×{" "}
                {design.componentJson.totalDepth} ×{" "}
                {design.componentJson.totalHeight} cm
              </Text>
            </View>

            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Components</Text>
              <Text style={styles.detailValue}>{totalPanels} panels</Text>
            </View>

            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Material</Text>
              <Text style={styles.detailValue}>{material}</Text>
            </View>
          </View>
        </View>
      </View>

      <View style={styles.warningBanner}>
        <View style={{ position: "absolute" }}>
          <Svg
            width={scale(356)}
            height={scale(80)}
            viewBox="0 0 356 80"
            fill="none"
          >
            <Path
              d="M356 104V0H40.5L0 34.32V104H356Z"
              fill="#C98A18"
              fillOpacity="0.25"
            />
            <Path d="M40.5 34.32L0 34.6667L40.5 0V34.32Z" fill="#E8B87C" />
            <Path
              d="M22 90.1818C22 93.3951 19.3137 96 16 96C12.6863 96 10 93.3951 10 90.1818C10 86.9685 12.6863 84.3636 16 84.3636C19.3137 84.3636 22 86.9685 22 90.1818Z"
              fill="#FAF7F4"
            />
          </Svg>
        </View>
        <Text style={styles.warningText}>
          Confirming this design locks it in. Any edits after this point will{" "}
          <Text style={styles.warningTextBold}>
            reset your material list and cost estimate.
          </Text>
        </Text>
      </View>

      <View style={styles.emptySpace} />

      <View style={{ width: "100%", gap: scale(16) }}>
        <PrimaryButton
          label="Confirm Design"
          onPress={handleConfirm}
          loading={confirming}
          disabled={confirming}
        />

        <TertiaryButton
          label="Go back and edit"
          onPress={handleGoBackAndEdit}
        />
      </View>

      <ErrorCard
        visible={errorType !== null}
        type={errorType ?? "server"}
        onRetry={handleConfirm}
        onDismiss={() => setErrorType(null)}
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
  },
  headerBlock: { gap: scale(4) },
  eyebrow: {
    fontFamily: FONTS.inter.medium,
    color: COLORS.brand.primaryAccent[400],
    fontSize: scale(14),
  },
  headline: { fontFamily: FONTS.fraunces.semiBoldItalic, fontSize: scale(27) },
  row: { flexDirection: "row", gap: scale(10), width: "100%" },
  imageContainer: {
    width: scale(150),
    aspectRatio: 3 / 4,
    borderBottomRightRadius: scale(8),
    borderTopLeftRadius: scale(8),
    overflow: "hidden",
    backgroundColor: COLORS.brand.surface.dark[900],
  },
  image: { width: "100%", height: "100%" },
  detailsCard: {
    flex: 1,
    gap: scale(18),
    paddingVertical: scale(16),
    paddingHorizontal: scale(12),
    borderRadius: scale(8),
    backgroundColor: COLORS.brand.surface.light[100],
    borderWidth: 1,
    borderColor: COLORS.neutrals[300],
  },
  furnitureType: { fontFamily: FONTS.fraunces.semiBold, fontSize: scale(18) },
  clientNameText: {
    fontFamily: FONTS.inter.regular,
    fontSize: scale(13),
    color: COLORS.text.light.muted,
  },
  detailRow: { gap: scale(2) },
  detailLabel: {
    fontFamily: FONTS.inter.regular,
    fontSize: scale(12),
    color: COLORS.text.light.muted,
  },
  detailValue: { fontFamily: FONTS.inter.semiBold, fontSize: scale(14) },
  warningBanner: {
    alignItems: "center",
    justifyContent: "center",
    paddingLeft: scale(46),
    paddingRight: scale(30),
    paddingVertical: scale(16),
    borderRadius: scale(8),
    backgroundColor: "transparent",
  },
  warningText: { fontFamily: FONTS.inter.regular, fontSize: scale(13) },
  warningTextBold: { fontFamily: FONTS.inter.semiBold },
  emptySpace: { flex: 1 },
});
