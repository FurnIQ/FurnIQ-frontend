// screens/design/GenerationLoadingScreen.tsx
import React, { useEffect, useRef, useState } from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import Animated, { FadeIn, useAnimatedStyle } from "react-native-reanimated";
import GenerationCube, { CubeMode } from "../../components/GenerationCube";
import { useGenerationProgress } from "../../hooks/useGenerationProgress";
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
import { scale } from "../../utils/responsive";
import { COLORS, FONTS } from "../../theme";

type GenerationLoadingScreenProps = {
  navigation: NativeStackNavigationProp<
    MainStackParamList,
    "GenerationLoading"
  >;
  route: RouteProp<MainStackParamList, "GenerationLoading">;
};

type Stage = "layout" | "render" | "done" | "error";
type Failure =
  | { kind: "credits"; message: string }
  | { kind: "error"; type: "network" | "server" | "ai" }
  | null;

const HEADLINE: Record<Stage, string> = {
  layout: "Calculating panel layout...",
  render: "Rendering your design...",
  done: "Design ready.",
  error: "That didn’t go through.",
};

const PILL: Record<Stage, string> = {
  layout: "Grain working",
  render: "Grain working",
  done: "Grain done",
  error: "Grain stopped",
};

const ERROR_LINE = {
  network: "Couldn’t reach the server. Check your connection and try again.",
  server: "Something went wrong on our side. Try again in a moment.",
  ai: "Grain hit a snag on this one. Give it another go.",
} as const;

// how long the finish sequence (bar to 100%, cube settling) gets before we navigate
const FINISH_MS = 900;
// after this long with no result, offer a way out
const SLOW_AFTER_MS = 30000;

const newestOf = (designs: Project["designs"]) =>
  [...designs].sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0];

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

  const [stage, setStage] = useState<Stage>("layout");
  const [failure, setFailure] = useState<Failure>(null);
  const [slow, setSlow] = useState(false);
  const progress = useGenerationProgress();
  const navTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // results of steps that already succeeded: retry skips these, so a later failure never re-spends earlier credits
  const designIdRef = useRef<string | null>(null);
  const designRef = useRef<ReturnType<typeof useCurrentDesign>["design"]>(null);
  const projectRef = useRef<Project | null>(null);

  // A request can time out on our side while the server still finishes it. So after
  // any failure, a retry first checks what the server already has before paying again.
  const failedOnce = useRef(false);
  // designs that existed before we asked for a new one (Generate Another), so a retry
  // can tell "the design we just asked for" apart from the old ones
  const knownDesignIds = useRef<Set<string> | null>(null);

  const goHome = () =>
    navigation.reset({ index: 0, routes: [{ name: "Home" }] });

  const fail = (f: NonNullable<Failure>) => {
    failedOnce.current = true;
    progress.halt();
    setStage("error");
    setFailure(f);
  };

  const runGeneration = async () => {
    setFailure(null);
    progress.resume();
    // a retry after the design step succeeded goes straight back to the render stage
    setStage(designIdRef.current ? "render" : "layout");

    try {
      let designId = designIdRef.current;

      // Reuse a design the server already has (nothing to pay for) and only generate the
      // missing image. Happens when resuming from Home, or when retrying after a failure
      // that may have gone through server-side.
      const mayAlreadyExist =
        resume || (failedOnce.current && knownDesignIds.current !== null);
      if (!designId && mayAlreadyExist) {
        const existing = await getProject(projectId);
        const candidate = resume
          ? newestOf(existing.designs)
          : newestOf(
              existing.designs.filter(
                (d) => !knownDesignIds.current?.has(d.id),
              ),
            );
        if (candidate?.componentJson) {
          projectRef.current = existing;
          designIdRef.current = candidate.id;
          designRef.current = candidate;
          designId = candidate.id;
        }
      }

      if (!designId) {
        // remember what was already there before we pay for a new design
        if (!resume && knownDesignIds.current === null) {
          const before = await getProject(projectId);
          knownDesignIds.current = new Set(before.designs.map((d) => d.id));
        }
        designId = (await generateDesign(projectId)).designId;
        designIdRef.current = designId;
      }

      let design = designRef.current;
      if (!design) {
        const project = await getProject(projectId);
        const match = project.designs.find((d) => d.id === designId);
        if (!match) {
          fail({ kind: "error", type: "server" });
          return;
        }
        projectRef.current = project;
        design = match;
        designRef.current = match;
      }

      const project = projectRef.current as Project;

      // layout is done: the render stage is the long one
      setStage("render");
      progress.lift(0.4);

      // after a failure, the image may already exist on the server: check before paying again
      let imageUrl: string | null = null;
      if (failedOnce.current) {
        const fresh = await getProject(projectId);
        imageUrl =
          fresh.designs.find((d) => d.id === designId)?.imageUrl ?? null;
      }
      if (!imageUrl) {
        imageUrl = (await generateImage(projectId)).imageUrl;
      }
      const finalDesign = { ...design, imageUrl };

      // clientName and material come from the project itself, so this screen
      // no longer depends on the project-creation draft
      setDesign(finalDesign, project.clientName, project.material);
      resetDraft();
      show("imageGenerated");

      // finish sequence: bar sprints to 100%, cube settles, then we leave
      setStage("done");
      progress.finish();
      navTimer.current = setTimeout(() => {
        navigation.reset({
          index: 1,
          routes: [
            { name: "Home" },
            { name: "DesignPreview", params: { projectId } },
          ],
        });
      }, FINISH_MS);
    } catch (err) {
      const creditsMsg = getInsufficientCreditsMessage(err);
      if (creditsMsg) {
        show("insufficientCredits");
        fail({ kind: "credits", message: creditsMsg });
        return;
      }
      fail({ kind: "error", type: getErrorType(err) });
    }
  };

  useEffect(() => {
    runGeneration();
    return () => {
      if (navTimer.current) clearTimeout(navTimer.current);
    };
  }, []);

  // no result for a long time (dead connection, sleeping server): offer a way out
  const settled = stage === "done" || stage === "error";
  useEffect(() => {
    setSlow(false);
    if (settled) return;
    const t = setTimeout(() => setSlow(true), SLOW_AFTER_MS);
    return () => clearTimeout(t);
  }, [settled]);

  const barStyle = useAnimatedStyle(() => ({
    width: `${progress.bar.value * 100}%`,
  }));

  const cubeMode: CubeMode =
    stage === "layout" ? "calm" : stage === "render" ? "erratic" : "settle";
  const failed = stage === "error";

  const subline = failed
    ? failure?.kind === "credits"
      ? failure.message
      : ERROR_LINE[failure?.kind === "error" ? failure.type : "server"]
    : stage === "done"
      ? "Opening your design"
      : slow
        ? "Taking longer than usual..."
        : "Usually takes 10-15 seconds";

  return (
    <View style={styles.container}>
      <View style={styles.topRow}>
        <View style={styles.pill}>
          <View style={[styles.dot, failed && styles.dotError]} />
          <Text style={[styles.pillText, failed && styles.pillTextError]}>
            {PILL[stage]}
          </Text>
        </View>
      </View>

      <View style={styles.cubeWrapper}>
        <GenerationCube mode={cubeMode} size={scale(340)} />
      </View>

      <View style={styles.bottom}>
        <Text style={[styles.eyebrow, failed && styles.eyebrowError]}>
          {failed ? "GRAIN STOPPED" : "GRAIN IS WORKING"}
        </Text>
        <Animated.Text
          key={stage}
          entering={FadeIn.duration(300)}
          style={styles.headline}
        >
          {HEADLINE[stage]}
        </Animated.Text>
        <Text style={[styles.subline, failed && styles.sublineError]}>
          {subline}
        </Text>

        <View style={styles.track}>
          <Animated.View
            style={[styles.fill, failed && styles.fillError, barStyle]}
          />
        </View>

        {failed && (
          <View style={styles.actions}>
            {failure?.kind === "error" && (
              <Pressable onPress={runGeneration} accessibilityRole="button">
                <Text style={styles.retry}>Retry</Text>
              </Pressable>
            )}
            <Pressable onPress={goHome} accessibilityRole="button">
              <Text style={styles.back}>Back to projects</Text>
            </Pressable>
          </View>
        )}

        {slow && !settled && (
          <View style={styles.actions}>
            <Pressable onPress={goHome} accessibilityRole="button">
              <Text style={styles.back}>Back to projects</Text>
            </Pressable>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: "100%",
    paddingHorizontal: scale(28),
    paddingTop: scale(56),
    paddingBottom: scale(56),
    backgroundColor: COLORS.brand.surface.dark[900],
  },
  topRow: { width: "100%", alignItems: "flex-end" },
  pill: { flexDirection: "row", alignItems: "center", gap: scale(8) },
  dot: {
    width: scale(10),
    height: scale(10),
    borderRadius: scale(5),
    backgroundColor: COLORS.brand.secondaryAccent[400],
  },
  dotError: { backgroundColor: COLORS.status.error },
  pillText: {
    fontFamily: FONTS.inter.semiBold,
    fontSize: scale(14),
    color: COLORS.brand.secondaryAccent[400],
  },
  pillTextError: { color: COLORS.status.error },
  cubeWrapper: { flex: 1, alignItems: "center", justifyContent: "center" },
  bottom: { width: "100%", alignItems: "center", gap: scale(10) },
  eyebrow: {
    fontFamily: FONTS.inter.semiBold,
    fontSize: scale(14),
    letterSpacing: 1.2,
    color: COLORS.brand.secondaryAccent[400],
  },
  eyebrowError: { color: COLORS.status.error },
  headline: {
    fontFamily: FONTS.fraunces.semiBold,
    fontSize: scale(28),
    textAlign: "center",
    color: COLORS.text.dark.primary,
  },
  subline: {
    minHeight: scale(36),
    fontFamily: FONTS.inter.regular,
    fontSize: scale(14),
    letterSpacing: 0.4,
    textAlign: "center",
    color: COLORS.text.dark.muted,
  },
  sublineError: { color: COLORS.text.dark.secondary },
  track: {
    width: "74%",
    height: scale(4),
    marginTop: scale(16),
    backgroundColor: COLORS.text.dark.disabled,
    overflow: "hidden",
  },
  fill: {
    height: "100%",
    backgroundColor: COLORS.brand.secondaryAccent[400],
  },
  fillError: { backgroundColor: COLORS.status.error },
  actions: { alignItems: "center", gap: scale(14), marginTop: scale(20) },
  retry: {
    fontFamily: FONTS.inter.semiBold,
    fontSize: scale(16),
    color: COLORS.text.dark.primary,
    textDecorationLine: "underline",
  },
  back: {
    fontFamily: FONTS.inter.regular,
    fontSize: scale(14),
    color: COLORS.text.dark.secondary,
  },
});
