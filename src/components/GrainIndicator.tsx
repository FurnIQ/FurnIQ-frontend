// components/GrainIndicator.tsx
import { View, StyleSheet } from "react-native";
import { COLORS } from "../theme";

export default function GrainIndicator() {
  return <View style={styles.dot} />;
}

const styles = StyleSheet.create({
  dot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: COLORS.brand.secondaryAccent[500],
    shadowColor: COLORS.brand.secondaryAccent[500],
    shadowOpacity: 0.6,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 0 },
  },
});
