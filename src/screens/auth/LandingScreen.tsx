import { StyleSheet, View, Text, Pressable } from "react-native";
import Svg, { Path } from "react-native-svg";
import { COLORS, FONTS } from "../../theme";
import { scale } from "../../utils/responsive";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { AuthStackParamList } from "../../navigation/AuthNavigator";

type Props = NativeStackScreenProps<AuthStackParamList, "Landing">;

export default function LandingScreen({ navigation }: Props) {
  return (
    <View style={styles.container}>
      <View style={styles.headerContainer}>
        <View style={styles.wordmark}>
          <Svg width={scale(33)} height={scale(47)} viewBox="0 0 33 47">
            <Path
              d="M9.02588 29.8848V25.2048V20.5249L18.0682 20.5416C26.5001 20.5563 26.6579 20.559 13.7058 20.5918L13.7092 25.0377L13.4899 25.0885C13.3695 25.1166 12.5265 25.1393 9.96187 25.138V29.8848H9.02588Z"
              fill={COLORS.brand.secondaryAccent[400]}
            />
            <Path
              fillRule="evenodd"
              clipRule="evenodd"
              d="M0 0H32.4253V9.69417H9.02561V47H0V0ZM27.1604 20.5416C27.1878 20.5322 27.2105 22.6309 27.2105 29.8848H9.96159V25.138L11.6163 25.1387C12.5262 25.1393 13.3693 25.1166 13.7089 25.0377L13.7055 20.5918L20.4079 20.575C24.0944 20.565 27.133 20.5503 27.1604 20.5416Z"
              fill={COLORS.brand.surface.light[50]}
            />
          </Svg>
          <Text style={styles.logoText}>
            Furn<Text style={styles.logoTextNested}>IQ</Text>
          </Text>
        </View>
        <Svg width={scale(32)} height={scale(2)} viewBox="0 0 32 2">
          <Path
            d="M0 1H32"
            stroke={COLORS.brand.primaryAccent[500]}
            strokeWidth="2"
          />
        </Svg>
        <Text style={styles.subheader}>Build smarter. Present better.</Text>
      </View>
      <View style={styles.btnContainer}>
        <Pressable
          style={styles.getStartedBtn}
          onPress={() => {
            navigation.navigate("Register");
          }}
        >
          <Text style={styles.getStartedBtnText}>Get Started</Text>
        </Pressable>
        <Pressable
          style={styles.loginBtn}
          onPress={() => {
            navigation.navigate("Login");
          }}
        >
          <Text style={styles.loginBtnText}>Login</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.brand.surface.dark[800],
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: scale(200),
    paddingBottom: scale(120),
  },
  headerContainer: {
    // flex: 1,
    gap: scale(8),
    alignItems: "center",
  },
  wordmark: {
    flexDirection: "row",
    gap: scale(20),
    alignItems: "center",
  },
  logoText: {
    color: COLORS.text.dark.primary,
    fontSize: scale(40),
    fontFamily: FONTS.poppins.bold,
    letterSpacing: 2.2,
  },
  logoTextNested: {
    color: COLORS.brand.primaryAccent[400],
  },
  subheader: {
    color: COLORS.text.dark.secondary,
    fontSize: scale(16),
    fontFamily: FONTS.poppins.light,
    letterSpacing: 2.5,
  },
  btnContainer: {
    gap: scale(8),
  },
  getStartedBtn: {
    alignItems: "center",
    width: scale(260),
    paddingVertical: scale(16),
    paddingHorizontal: scale(28),
    backgroundColor: COLORS.brand.primaryAccent[500],
    borderRadius: scale(8),
  },
  getStartedBtnText: {
    color: COLORS.text.dark.primary,
    fontSize: scale(16),
    fontFamily: FONTS.inter.semiBold,
    letterSpacing: 1.5,
  },
  loginBtn: {
    alignItems: "center",
    width: scale(260),
    paddingVertical: scale(16),
    paddingHorizontal: scale(28),
    borderColor: COLORS.brand.secondaryAccent[400],
    borderWidth: scale(0.5),
    borderRadius: scale(8),
  },
  loginBtnText: {
    color: COLORS.brand.secondaryAccent[400],
    fontSize: scale(16),
    fontFamily: FONTS.inter.medium,
    letterSpacing: 1.5,
  },
});
