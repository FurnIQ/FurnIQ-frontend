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
import { generateDesign, generateImage } from "../../services/designService";
import { getProject } from "../../services/projectService";
import {
  getErrorType,
  getInsufficientCreditsMessage,
} from "../../services/api";
import { useCurrentDesign } from "../../store/currentDesignStore";
import { useCurrentProject } from "../../store/currentProjectStore";
import { useToast } from "../../store/toastStore";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RouteProp } from "@react-navigation/native";
import { MainStackParamList } from "../../navigation/MainNavigator";
import { Project } from "../../types/project";
import { COLORS } from "../../theme";

type GenerationLoadingScreenProps = {
  navigation: NativeStackNavigationProp<
    MainStackParamList,
    "GenerationLoading"
  >;
  route: RouteProp<MainStackParamList, "GenerationLoading">;
};

const newestDesign = (project: Project) =>
  [...project.designs].sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt),
  )[0];

export default function GenerationLoadingScreen({
  navigation,
  route,
}: GenerationLoadingScreenProps) {
  // resume = true when a Home card tap picks up a project that never finished generating.
  // Generate Another navigates here WITHOUT resume, so it always makes a brand-new design.
  const { projectId, resume } = route.params;
  const { setDesign } = useCurrentDesign();
  const { resetDraft } = useCurrentProject();
  const { show } = useToast();
  const [errorVisible, setErrorVisible] = useState(false);
  const [errorType, setErrorType] = useState<"network" | "server" | "ai">("ai");
  const [creditsMessage, setCreditsMessage] = useState<string | null>(null);

  // results of steps that already succeeded: retry skips these, so a later failure never re-spends earlier credits
  const designIdRef = useRef<string | null>(null);
  const designRef = useRef<ReturnType<typeof useCurrentDesign>["design"]>(null);
  const projectRef = useRef<Project | null>(null);

  const goHome = () =>
    navigation.reset({ index: 0, routes: [{ name: "Home" }] });

  const runGeneration = async () => {
    setErrorVisible(false);
    setCreditsMessage(null);

    try {
      let designId = designIdRef.current;

      // Resuming: if the project already has a design, reuse it (nothing to pay for)
      // and only generate the missing image, instead of starting over.
      if (!designId && resume) {
        const existing = await getProject(projectId);
        const newest = newestDesign(existing);
        if (newest?.componentJson) {
          projectRef.current = existing;
          designIdRef.current = newest.id;
          designRef.current = newest;
          designId = newest.id;
        }
      }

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
        projectRef.current = project;
        design = match;
        designRef.current = match;
      }

      const project = projectRef.current as Project;
      const { imageUrl } = await generateImage(projectId);
      const finalDesign = { ...design, imageUrl };

      // clientName and material come from the project itself, so this screen
      // no longer depends on the project-creation draft
      setDesign(finalDesign, project.clientName, project.material);
      resetDraft();
      show("imageGenerated");

      navigation.reset({
        index: 1,
        routes: [
          { name: "Home" },
          { name: "DesignPreview", params: { projectId } },
        ],
      });
    } catch (err) {
      const creditsMsg = getInsufficientCreditsMessage(err);
      if (creditsMsg) {
        show("insufficientCredits");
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
