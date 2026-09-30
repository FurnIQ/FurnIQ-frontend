// screens/design/GenerationLoadingScreen.tsx
import React, { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  Pressable,
  ActivityIndicator,
  StyleSheet,
} from "react-native";
import ErrorCard from "../../components/ErrorCard";
import { generateDesign, generateImage } from "../../services/designService"; // TODO: swap to ../../services/designService when going live
import { getProject } from "../../services/projectService"; // TODO: swap to ../../services/projectService when going live
import {
  getErrorType,
  getInsufficientCreditsMessage,
} from "../../services/api";
import { useCurrentDesign } from "../../store/currentDesignStore";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useCurrentProject } from "../../store/currentProjectStore";
import { RouteProp } from "@react-navigation/native";
import { MainStackParamList } from "../../navigation/MainNavigator";
import { COLORS } from "../../theme";

type GenerationLoadingScreenProps = {
  navigation: NativeStackNavigationProp<
    MainStackParamList,
    "GenerationLoading"
  >;
  route: RouteProp<MainStackParamList, "GenerationLoading">;
};

export default function GenerationLoadingScreen({
  navigation,
  route,
}: GenerationLoadingScreenProps) {
  const { projectId } = route.params;
  const { setDesign } = useCurrentDesign();
  const { draft, resetDraft } = useCurrentProject();
  const [errorVisible, setErrorVisible] = useState(false);
  const [errorType, setErrorType] = useState<"network" | "server" | "ai">("ai");
  const [creditsMessage, setCreditsMessage] = useState<string | null>(null);

  // results of steps that already succeeded — retry skips these, so a later failure never re-spends earlier credits
  const designIdRef = useRef<string | null>(null);
  const designRef = useRef<ReturnType<typeof useCurrentDesign>["design"]>(null);

  const goHome = () =>
    navigation.reset({ index: 0, routes: [{ name: "Home" }] });

  const runGeneration = async () => {
    setErrorVisible(false);
    setCreditsMessage(null);

    if (!draft.clientName || !draft.material) {
      // shouldn't happen — SpaceInputScreen guards this before a project can even be created
      setErrorType("server");
      setErrorVisible(true);
      return;
    }

    try {
      let designId = designIdRef.current;
      if (!designId) {
        designId = (await generateDesign(projectId)).designId;
        designIdRef.current = designId;
      }

      let design = designRef.current;
      if (!design) {
        const project = await getProject(projectId);
        const match = project.designs.find((d) => d.id === designId);
        if (!match) {
          setErrorType("server");
          setErrorVisible(true);
          return;
        }
        design = match;
        designRef.current = match;
      }

      const { imageUrl } = await generateImage(projectId);
      const finalDesign = { ...design, imageUrl };

      setDesign(finalDesign, draft.clientName, draft.material); // no fallback needed — guarded above
      resetDraft();

      navigation.reset({
        index: 1,
        routes: [
          { name: "Home" },
          { name: "DesignPreview", params: { projectId } },
        ],
      });
    } catch (err) {
      console.log(err);
      const creditsMsg = getInsufficientCreditsMessage(err);
      if (creditsMsg) {
        setCreditsMessage(creditsMsg);
        return;
      }
      setErrorType(getErrorType(err));
      setErrorVisible(true);
    }
  };

  useEffect(() => {
    runGeneration();
  }, []);

  return (
    <View style={styles.container}>
      {creditsMessage ? (
        <View>
          <Text>{creditsMessage}</Text>
          {/* TODO(credits): replace with the designed insufficient-credits UI */}
          <Pressable onPress={goHome}>
            <Text>Back to projects</Text>
          </Pressable>
        </View>
      ) : (
        <ActivityIndicator
          size="large"
          color={COLORS.brand.primaryAccent[500]}
        />
        // TODO(Phase 3): swap for the real cube+orb animation once the approach is decided
      )}

      <ErrorCard
        visible={errorVisible}
        type={errorType}
        onRetry={runGeneration}
        onDismiss={goHome}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: "center", justifyContent: "center" },
});
