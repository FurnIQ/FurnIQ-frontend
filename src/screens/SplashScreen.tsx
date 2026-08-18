import { View, Text, StyleSheet } from "react-native";
import { COLORS } from "../theme";

export default function SplashScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.logo}>
        <Text style={styles.logoWhite}>Furn</Text>
        <Text style={styles.logoCopper}>IQ</Text>
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.brand.primaryAccent[700],
    justifyContent: "center",
    alignItems: "center",
  },
  logo: {
    fontSize: 32,
    fontWeight: "bold",
  },
  logoWhite: {
    color: COLORS.text.dark.primary,
  },
  logoCopper: {
    color: COLORS.brand.primaryAccent[400],
  },
});
