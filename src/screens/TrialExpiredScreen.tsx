// screens/TrialExpiredScreen.tsx
import { View, Text, StyleSheet } from "react-native";
import { COLORS, FONTS } from "../theme";
import { scale } from "../utils/responsive";

export default function TrialExpiredScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>Test trial done</Text>
    </View>
  );
}

// placeholder styling, yours to change
const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: scale(28),
    backgroundColor: COLORS.brand.surface.dark[800],
  },
  text: {
    fontFamily: FONTS.fraunces.semiBoldItalic,
    fontSize: scale(28),
    textAlign: "center",
    color: COLORS.text.dark.primary,
  },
});
