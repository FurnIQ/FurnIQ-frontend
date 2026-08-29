import React from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import { COLORS, FONTS } from "../theme";
import { scale } from "../utils/responsive";

type EmptyProjectsStateProps = {
  onStartProject: () => void;
};

export default function EmptyProjectsState({
  onStartProject,
}: EmptyProjectsStateProps) {
  return (
    <View style={styles.card}>
      <View style={styles.tag} />

      <Text style={styles.headline}>The bench is clear.</Text>

      <Text style={styles.body}>
        Start your first project - tell{" "}
        <Text style={styles.brandWord}>Grain</Text> the space, the furniture,
        and it handles the rest.
      </Text>

      <Pressable style={styles.button} onPress={onStartProject}>
        <Text style={styles.buttonText}>Start first project</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: "100%",
    gap: scale(16),
    backgroundColor: COLORS.neutrals[100],
    paddingHorizontal: scale(24),
    paddingVertical: scale(20),
    borderColor: COLORS.neutrals[400],
    borderWidth: 1,
    borderRadius: scale(8),
    overflow: "visible",
    marginTop: scale(100),
    transform: [{ rotate: "-3deg" }],
  },
  tag: {
    width: scale(50),
    height: scale(20),
    borderRadius: scale(2),
    position: "absolute",
    top: scale(-9),
    left: scale(144.27),
    backgroundColor: COLORS.brand.primaryAccent[400],
  },
  headline: {
    fontFamily: FONTS.fraunces.semiBoldItalic,
    fontSize: scale(23),
    letterSpacing: 0.3,
    color: COLORS.text.light.primary,
  },
  body: {
    fontFamily: FONTS.inter.regular,
    fontSize: scale(15),
    letterSpacing: 0.2,
    lineHeight: scale(21),
    color: COLORS.text.light.secondary,
  },
  brandWord: {
    fontFamily: FONTS.inter.black,
    color: COLORS.brand.secondaryAccent[400],
  },
  button: {
    width: "100%",
    paddingVertical: scale(12),
    alignItems: "center",
    backgroundColor: COLORS.brand.primaryAccent[900],
    borderRadius: scale(8),
  },
  buttonText: {
    fontFamily: FONTS.inter.semiBold,
    fontSize: scale(16),
    letterSpacing: 0.3,
    color: COLORS.text.dark.primary,
  },
});
