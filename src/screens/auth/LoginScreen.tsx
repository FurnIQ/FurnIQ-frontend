import { StyleSheet, View, Text } from "react-native";
import { scale } from "../../utils/responsive";
import { COLORS, FONTS } from "../../theme";

export default function LoginScreen() {
  return (
    <View style={styles.container}>
      <View style={styles.headerContainer}>
        <View style={styles.wordmarkContainer}>
          <View style={styles.wordmark}>
            <Text>
              Furn<Text>IQ</Text>
            </Text>
          </View>
        </View>
        <View style={styles.headerTextContainer}>
          <Text style={styles.headerText}>Back to the bench.</Text>
          <Text style={styles.subheader}>
            Continue right where you left off.
          </Text>
        </View>
      </View>
      <View style={styles.form}>
        <View>
          <Text>email</Text>
        </View>
      </View>
    </View>
  );
}
const styles = StyleSheet.create({
  container: {
    flex: 1,
    gap: scale(40),
    paddingHorizontal: scale(28),
    paddingTop: scale(120),
    paddingBottom: scale(20),
    alignItems: "center",
  },
  headerContainer: {
    gap: scale(24),
  },
  wordmarkContainer: {},
  wordmark: {
    gap: scale(4),
    flexDirection: "row",
  },
  headerTextContainer: {
    gap: scale(6),
  },
  headerText: {
    color: COLORS.text.light.primary,
    fontFamily: FONTS.fraunces.semiBold,
    fontSize: scale(42),
    letterSpacing: 0.5,
  },
  subheader: {
    color: COLORS.text.light.secondary,
    fontFamily: FONTS.inter.regular,
    fontSize: scale(16),
  },
  form: {
    gap: scale(24),
  },
});
