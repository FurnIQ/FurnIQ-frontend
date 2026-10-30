import React, { useEffect, useState, useCallback, useRef } from "react";
import { useCurrentDesign } from "../../store/currentDesignStore";
import { getMaterials } from "../../services/materialService";
import {
  View,
  Text,
  FlatList,
  Pressable,
  StyleSheet,
  RefreshControl,
} from "react-native";
import RulerDivider from "../../components/RulerDivider";
import JobTicketCard from "../../components/JobTicketCard";
import EmptyProjectsState from "../../components/EmptyProjectsState";
import ErrorCard from "../../components/ErrorCard";
import { useAuth } from "../../store/authStore";
import {
  getProjects,
  getProject,
  deleteProject,
} from "../../services/projectService";
import { Project } from "../../types/project";
import WordMark from "../../components/WordMark";
import { scale } from "../../utils/responsive";
import { COLORS, FONTS } from "../../theme";
import { getErrorType } from "../../services/api";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { MainStackParamList } from "../../navigation/MainNavigator";
import Svg, { Path } from "react-native-svg";
import { useToast } from "../../store/toastStore";
import * as Haptics from "expo-haptics";
import { CardFrame } from "../../components/ProjectActionsMenu";
import ProjectActionsMenu from "../../components/ProjectActionsMenu";
import ConfirmDeleteSheet from "../../components/ConfirmDeleteSheet";

import { takePrefetchedProjects } from "../../store/prefetchStore";
import { prefetchFurnitureTypes } from "../../store/furnitureTypesCache";

import { withLoader } from "../../store/loaderStore";

type HomeScreenProps = {
  navigation: NativeStackNavigationProp<MainStackParamList, "Home">;
};

function getDisplayName(
  user: { fullName?: string; businessName?: string } | null,
) {
  if (!user) return "";
  if (user.businessName) return user.businessName;
  if (user.fullName) {
    const parts = user.fullName.trim().split(" ");
    return parts[parts.length - 1];
  }
  return "";
}

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export default function HomeScreen({ navigation }: HomeScreenProps) {
  const { user } = useAuth();
  const [errorVisible, setErrorVisible] = useState(false);
  const [errorType, setErrorType] = useState<"network" | "server" | "ai">(
    "server",
  );
  const [refreshing, setRefreshing] = useState(false);

  const { setDesign, clearDesign } = useCurrentDesign();
  const [openingId, setOpeningId] = useState<string | null>(null);
  const lastTapRef = useRef<Project | null>(null);

  const { show } = useToast();
  const [menuTarget, setMenuTarget] = useState<{
    project: Project;
    frame: CardFrame;
  } | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Project | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<"network" | "server" | null>(
    null,
  );

  const [initial] = useState(() => takePrefetchedProjects());
  const [projects, setProjects] = useState<Project[]>(initial ?? []);
  const [loading, setLoading] = useState(initial === null);

  const cardProps = (p: Project) => ({
    id: p.projectNumber,
    projectId: p.id,
    clientName: p.clientName,
    name: p.projectName,
    category: p.furnitureType,
    status: p.status,
    date: p.createdAt,
  });

  const handleLongPress = (project: Project, frame: CardFrame) => {
    if (openingId || deleting) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setMenuTarget({ project, frame });
  };

  const handleAskDelete = () => {
    setDeleteError(null);
    setDeleteTarget(menuTarget?.project ?? null);
    setMenuTarget(null);
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget || deleting) return;
    setDeleting(true);
    setDeleteError(null);
    try {
      await withLoader(() => deleteProject(deleteTarget.id));
      setProjects((prev) => prev.filter((p) => p.id !== deleteTarget.id));
      clearDesign();
      setDeleteTarget(null);
      show("projectDeleted");
    } catch (err) {
      setDeleteError(getErrorType(err));
    } finally {
      setDeleting(false);
    }
  };

  const handleOpenProject = async (project: Project) => {
    if (openingId) return;
    lastTapRef.current = project;
    setOpeningId(project.id);

    try {
      const { full, breakdown } = await withLoader(async () => {
        const f = await getProject(project.id);
        const b = f.status === "confirmed" ? await getMaterials(f.id) : null;
        return { full: f, breakdown: b };
      });
      const design =
        full.designs.find((d) => d.id === full.confirmedDesignId) ??
        [...full.designs].sort((a, b) =>
          b.createdAt.localeCompare(a.createdAt),
        )[0];

      const hasDesign = !!design?.componentJson && !!design.imageUrl;

      if (full.status === "in_progress") {
        lastTapRef.current = null;
        if (!hasDesign) {
          // generation never finished: pick it back up
          navigation.navigate("GenerationLoading", {
            projectId: full.id,
            resume: true,
          });
          return;
        }
        setDesign(design!, full.clientName, full.material);
        navigation.navigate("DesignPreview", { projectId: full.id });
        return;
      }

      // confirmed / quoted always have a finished design
      if (!design?.componentJson) {
        setErrorType("server");
        setErrorVisible(true);
        return;
      }
      setDesign(design, full.clientName, full.material);
      lastTapRef.current = null;

      if (full.status === "quoted") {
        navigation.navigate("Deliverables", { projectId: full.id });
        return;
      }

      if (breakdown) {
        navigation.navigate("MaterialBreakdown", {
          projectId: full.id,
          breakdown,
        });
      } else {
        navigation.navigate("DesignPreview", { projectId: full.id });
      }
    } catch (err) {
      setErrorType(getErrorType(err));
      setErrorVisible(true);
    } finally {
      setOpeningId(null);
    }
  };

  const loadProjects = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    try {
      const data = isRefresh
        ? await getProjects()
        : await withLoader(() => getProjects());
      setProjects(data);
      setErrorVisible(false);
    } catch (err) {
      setErrorType(getErrorType(err));
      setErrorVisible(true);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    if (initial === null) loadProjects();
  }, [initial, loadProjects]);
  useEffect(() => {
    prefetchFurnitureTypes();
  }, []);

  const handleStartProject = () => {
    navigation.navigate("NewProject");
  };

  //project counters
  const activeCount = projects.filter((p) => p.status === "in_progress").length;
  const confirmedCount = projects.filter(
    (p) => p.status === "confirmed",
  ).length;
  const quotedCount = projects.filter((p) => p.status === "quoted").length;

  return (
    <View style={styles.container}>
      <View style={styles.topRowWrapper}>
        <View style={styles.profileWrapper}>
          <Pressable
            style={styles.profile}
            onPress={() => navigation.navigate("Settings")}
          ></Pressable>
        </View>
        <WordMark background="light" />
      </View>

      <RulerDivider flipped={true} />
      <View style={styles.headerWrapper}>
        <Text style={styles.greeting}>
          {getGreeting()}, {getDisplayName(user)}.
        </Text>
        <Text style={styles.subline}>
          {loading
            ? " "
            : projects.length === 0
              ? "0 projects."
              : `${activeCount} active · ${confirmedCount} confirmed · ${quotedCount} quoted`}
        </Text>
      </View>

      <View style={styles.projectsContainer}>
        {loading ? null : projects.length === 0 ? (
          <EmptyProjectsState onStartProject={handleStartProject} />
        ) : (
          <FlatList
            style={styles.projectsContainer}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={() => loadProjects(true)}
                tintColor={COLORS.brand.primaryAccent[500]}
                colors={[COLORS.brand.primaryAccent[500]]}
              />
            }
            ItemSeparatorComponent={() => (
              <View style={{ height: scale(16) }} />
            )}
            data={projects}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <JobTicketCard
                id={item.projectNumber}
                projectId={item.id}
                clientName={item.clientName}
                name={item.projectName}
                category={item.furnitureType}
                status={item.status}
                date={item.createdAt}
                onPress={() => handleOpenProject(item)}
                disabled={openingId !== null}
                onLongPress={(frame) => handleLongPress(item, frame)}
              />
            )}
          />
        )}
      </View>

      <View style={styles.fabWrapper}>
        {projects.length > 0 && (
          <Pressable style={styles.fab} onPress={handleStartProject}>
            <Svg
              width={scale(28)}
              height={scale(28)}
              viewBox="0 0 28 28"
              fill="none"
            >
              <Path
                d="M12 16H0V12H12V0H16V12H28V16H16V28H12V16Z"
                fill={COLORS.brand.surface.light[200]}
              />
            </Svg>
          </Pressable>
        )}
      </View>

      <ErrorCard
        visible={errorVisible}
        type={errorType}
        onRetry={() => {
          setErrorVisible(false);
          if (lastTapRef.current) handleOpenProject(lastTapRef.current);
          else loadProjects();
        }}
        onDismiss={() => {
          setErrorVisible(false);
          lastTapRef.current = null;
        }}
      />
      <ProjectActionsMenu
        visible={menuTarget !== null}
        frame={menuTarget?.frame ?? null}
        card={
          menuTarget && <JobTicketCard {...cardProps(menuTarget.project)} />
        }
        onDismiss={() => setMenuTarget(null)}
        onDelete={handleAskDelete}
      />
      <ConfirmDeleteSheet
        visible={deleteTarget !== null}
        clientName={deleteTarget?.clientName ?? ""}
        projectName={deleteTarget?.projectName ?? ""}
        deleting={deleting}
        failed={deleteError}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: "100%",
    // height: "100%",
    paddingHorizontal: scale(28),
    paddingVertical: scale(56),
    alignItems: "flex-start",
    gap: scale(24),
    backgroundColor: COLORS.brand.surface.light[50],
  },
  topRowWrapper: {
    width: "100%",
    gap: scale(16),
  },
  profileWrapper: {
    width: "100%",
    alignItems: "flex-end",
    justifyContent: "center",
  },
  profile: {
    width: scale(50),
    height: scale(50),
    borderRadius: scale(50),
    borderWidth: scale(1.5),
    borderColor: COLORS.brand.primaryAccent[500],
    backgroundColor: COLORS.neutrals[100],
  },
  headerWrapper: {
    width: "100%",
    gap: scale(4),
    flexDirection: "column",
  },
  greeting: {
    fontFamily: FONTS.fraunces.semiBoldItalic,
    fontSize: scale(27),
    letterSpacing: 0.4,
    lineHeight: scale(30),
    color: COLORS.text.light.primary,
  },
  subline: {
    fontFamily: FONTS.inter.light,
    fontSize: scale(12),
    letterSpacing: 0.2,
    color: COLORS.text.light.secondary,
  },
  projectsContainer: {
    width: "100%",
    flex: 1,
    // gap: scale(16),
  },
  fabWrapper: {
    width: "100%",
    alignItems: "flex-end",
  },
  fab: {
    width: scale(65),
    height: scale(65),
    borderRadius: scale(50),
    backgroundColor: COLORS.brand.primaryAccent[400],
    alignItems: "center",
    justifyContent: "center",
    // padding: scale(18),
  },
  // fabIcon: {
  //   fontSize: scale(50),
  //   color: COLORS.brand.surface.light[200],
  //   textAlign: "justify",
  //   // width: scale(28),
  //   // height: scale(28),
  // },
});
