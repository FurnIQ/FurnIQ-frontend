import { StyleSheet, View, Text, Pressable } from "react-native";
import Svg, { Path, Rect } from "react-native-svg";
import { COLORS, FONTS } from "../../theme";
import { scale } from "../../utils/responsive";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { AuthStackParamList } from "../../navigation/AuthNavigator";
import LogoMark from "../../components/LogoMark";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from "react-native-reanimated";
import { useEffect, useState } from "react";

type Props = NativeStackScreenProps<AuthStackParamList, "Landing">;

export default function LandingScreen({ navigation }: Props) {
  const scaleValue = useSharedValue(2);
  useEffect(() => {
    scaleValue.value = withSpring(1);
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scaleValue.value }],
  }));

  return (
    <View style={styles.container}>
      <Animated.View style={[styles.logoMark, animatedStyle]}>
        <LogoMark />
      </Animated.View>
      <View style={styles.blueprintBox}>
        <Svg
          width={scale(82)}
          height={scale(74)}
          viewBox="0 0 82 74"
          fill="none"
        >
          <Rect
            x="4.15308"
            y="5.51245"
            width="67.9698"
            height="67.9698"
            stroke="#D9D9D9"
            strokeOpacity="0.3"
            strokeWidth={scale(0.3)}
          />
          <Path
            d="M38.1379 5.51245V73.4823"
            stroke="#D9D9D9"
            strokeOpacity="0.3"
            strokeWidth={scale(0.15)}
          />
          <Path
            d="M78.92 5.51245V73.4823M76.2012 5.51245H81.6388M81.6388 73.4823H76.2012"
            stroke="#D9D9D9"
            strokeOpacity="0.3"
            strokeWidth={scale(0.15)}
          />
          <Path
            d="M72.1228 39.4976H4.15299"
            stroke="#D9D9D9"
            strokeOpacity="0.3"
            strokeWidth={scale(0.15)}
            strokeDasharray="1.5 1.5"
          />
          <Path
            d="M76.2011 3.47344V0.0749512H0.0749512V3.47344"
            stroke="#D9D9D9"
            strokeOpacity="0.3"
            strokeWidth="0.15"
          />
        </Svg>
      </View>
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
    position: "relative",
  },
  logoMark: {
    position: "absolute",
    top: 0,
    right: 0,
  },
  blueprintBox: {
    position: "absolute",
    left: scale(13),
    top: scale(117),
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
