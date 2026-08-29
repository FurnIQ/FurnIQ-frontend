// screens/home/HomeScreen.tsx
import React, { useEffect, useState, useCallback } from "react";
import { View, Text, FlatList, Pressable, StyleSheet } from "react-native";
import RulerDivider from "../../components/RulerDivider";
import JobTicketCard from "../../components/JobTicketCard";
import EmptyProjectsState from "../../components/EmptyProjectsState";
import ErrorCard from "../../components/ErrorCard";
import { useAuth } from "../../store/authStore";
import { getProjects } from "../../services/projectService";
import { Project } from "../../types/project";
import WordMark from "../../components/WordMark";
import { scale } from "../../utils/responsive";
import { COLORS, FONTS } from "../../theme";
import { getErrorType } from "../../services/api";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { MainStackParamList } from "../../navigation/MainNavigator";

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
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorVisible, setErrorVisible] = useState(false);
  const [errorType, setErrorType] = useState<"network" | "server" | "ai">(
    "server",
  );

  const loadProjects = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getProjects();
      setProjects(data);
      setErrorVisible(false);
    } catch (err) {
      setErrorType(getErrorType(err));
      setErrorVisible(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProjects();
  }, [loadProjects]);

  const handleStartProject = () => {
    navigation.navigate("NewProjectScreen");
  };

  const activeCount = projects.filter((p) => p.status === "in_progress").length;
  const confirmedCount = projects.filter(
    (p) => p.status === "confirmed",
  ).length;

  if (loading) {
    return <View style={styles.container} />; // TODO: real loading state
  }

  return (
    <View style={styles.container}>
      <View style={styles.topRowWrapper}>
        <View style={styles.profileWrapper}>
          <Pressable style={styles.profile}></Pressable>
        </View>
        <WordMark background="light" />
      </View>
      <RulerDivider />
      <View style={styles.headerWrapper}>
        <Text style={styles.greeting}>
          {getGreeting()}, {getDisplayName(user)}.
        </Text>
        <Text style={styles.subline}>
          {projects.length === 0
            ? "0 projects."
            : `${activeCount} active · ${confirmedCount} confirmed`}
        </Text>
      </View>

      <View style={styles.projectsContainer}>
        {projects.length === 0 ? (
          <EmptyProjectsState onStartProject={handleStartProject} />
        ) : (
          <FlatList
            data={projects}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <JobTicketCard
                id={item.id}
                clientName={item.clientName}
                name={item.name}
                category={item.furnitureType}
                status={item.status}
                date={item.createdAt}
              />
            )}
          />
        )}
      </View>

      <View style={styles.fabWrapper}>
        {projects.length > 0 && (
          <Pressable style={styles.fab} onPress={handleStartProject}>
            <Text style={styles.fabIcon}>+</Text>
          </Pressable>
        )}
      </View>

      <ErrorCard
        visible={errorVisible}
        type={errorType}
        onRetry={() => {
          setErrorVisible(false);
          loadProjects();
        }}
        onDismiss={() => setErrorVisible(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    height: "100%",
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
    gap: scale(16),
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
    padding: scale(18),
  },
  fabIcon: {
    color: COLORS.brand.surface.light[200],
    width: scale(28),
    height: scale(28),
  },
});
