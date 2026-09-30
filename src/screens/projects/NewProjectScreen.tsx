// screens/projects/NewProjectScreen.tsx
import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableWithoutFeedback,
  Keyboard,
} from "react-native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { MainStackParamList } from "../../navigation/MainNavigator";
import BackHeader from "../../components/BackHeader";
import RulerDivider from "../../components/RulerDivider";
import UnderlineInput from "../../components/UnderlineInput";
import PrimaryButton from "../../components/PrimaryButton";
import { scale } from "../../utils/responsive";
import { COLORS, FONTS } from "../../theme";
import Svg, { Path } from "react-native-svg";
import { useCurrentProject } from "../../store/currentProjectStore";

type NewProjectScreenProps = {
  navigation: NativeStackNavigationProp<MainStackParamList, "NewProject">;
};

export default function NewProjectScreen({
  navigation,
}: NewProjectScreenProps) {
  const { setClientInfo } = useCurrentProject();
  const [clientName, setClientName] = useState("");
  const [name, setName] = useState("");

  const canProceed = clientName.trim().length > 0 && name.trim().length > 0;

  const handleOpenJob = () => {
    // console.log(clientName, name);
    setClientInfo(clientName, name);
    navigation.navigate("FurnitureType");
  };

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
      <View style={styles.container}>
        <BackHeader label="Projects" onPress={() => navigation.goBack()} />

        <RulerDivider />

        <View style={styles.headerWrapper}>
          <Text style={styles.eyebrow}>NEW JOB</Text>
          <Text style={styles.headline}>Who's this job for?</Text>
          <Text style={styles.body}>
            Name the client and the project —{" "}
            <Text style={styles.brandWord}>Grain</Text> handles everything from
            here.
          </Text>
        </View>

        <View style={styles.card}>
          <View style={styles.cardTopRow}>
            <Text style={styles.jobNumber}>#00?</Text>
            <Text style={styles.datePlaceholder}>-/-/-</Text>
          </View>

          <UnderlineInput
            label="CLIENT NAME"
            placeholder="e.g. Mrs Bello"
            fontFamily={FONTS.fraunces.regular}
            textColor={COLORS.text.light.secondary}
            value={clientName}
            onChangeText={setClientName}
          />

          <UnderlineInput
            label="PROJECT NAME"
            placeholder="e.g. Master Bedroom Wardrobe"
            textColor={COLORS.text.light.secondary}
            value={name}
            onChangeText={setName}
          />

          <View style={styles.dashedDivider} />

          <View style={styles.bottomRowWrapper}>
            <Text style={styles.nextStepHint}>Furniture type → next step</Text>
            <Svg
              width={scale(50)}
              height={scale(4)}
              viewBox="0 0 50 4"
              fill="none"
            >
              <Path
                d="M0.300003 4V1M49.3 4V1M24.3 4V2M39.3 4V2M9.3 4V2M16.8 4V0M31.8 4V0"
                stroke="#A89B8C"
                strokeWidth="0.6"
              />
            </Svg>
          </View>
        </View>
        <View style={styles.emptySpace}></View>
        <View style={{ width: "100%" }}>
          <PrimaryButton
            label="Open this job"
            onPress={handleOpenJob}
            disabled={!canProceed}
          />
        </View>
      </View>
    </TouchableWithoutFeedback>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    height: "100%",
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
  body: {
    fontSize: scale(12),
    letterSpacing: 0.3,
    fontFamily: FONTS.inter.light,
    color: COLORS.text.light.secondary,
  },
  brandWord: {
    fontFamily: FONTS.inter.bold,
    color: COLORS.brand.secondaryAccent[400],
  },
  card: {
    backgroundColor: COLORS.neutrals[100],
    borderColor: COLORS.neutrals[400],
    borderWidth: 1,
    borderRadius: scale(8),
    paddingVertical: scale(20),
    paddingHorizontal: scale(24),
    gap: scale(20),
  },
  cardTopRow: {
    justifyContent: "space-between",
    width: "100%",
    flexDirection: "row",
  },
  jobNumber: {
    fontFamily: FONTS.inter.light,
    fontSize: scale(12),
    letterSpacing: 0.3,
    color: COLORS.text.light.muted,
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
  bottomRowWrapper: {
    justifyContent: "space-between",
    alignItems: "center",
    flexDirection: "row",
  },
  nextStepHint: {
    fontFamily: FONTS.inter.light,
    fontSize: scale(11),
    letterSpacing: 0.6,
    color: COLORS.text.light.muted,
  },
  emptySpace: {
    flex: 1,
  },
});
