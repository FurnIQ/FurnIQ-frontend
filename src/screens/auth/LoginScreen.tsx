// screens/auth/LoginScreen.tsx
import { useState } from "react";
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  KeyboardAvoidingView,
  ScrollView,
  Platform,
} from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { AuthStackParamList } from "../../navigation/AuthNavigator";
import UnderlineInput from "../../components/UnderlineInput";
import WordMark from "../../components/WordMark";
import { login } from "../../services/authService";
import { COLORS, FONTS } from "../../theme";
import { scale } from "../../utils/responsive";
import Svg, { Path, Ellipse } from "react-native-svg";
import axios from "axios";
import { useAuth } from "../../store/authStore";

type Props = NativeStackScreenProps<AuthStackParamList, "Login">;

export default function LoginScreen({ navigation }: Props) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const auth = useAuth();

  const handleLogin = async () => {
    if (!email || !password) {
      setError("Please fill in both fields.");
      return;
    }

    setError("");
    setIsLoading(true);

    try {
      const response = await login(email, password);
      await auth.login(response.token, response.user);
      // console.log(response);
    } catch (err) {
      if (axios.isAxiosError(err) && err.response?.data?.message) {
        setError(err.response.data.message);
      } else {
        setError("Login failed. Check your details and try again.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{
        flex: 1,
        backgroundColor: COLORS.brand.surface.light[50],
      }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Svg
          width={scale(62)}
          height={scale(35)}
          viewBox="0 0 62 35"
          fill="none"
          style={styles.artisanTouch}
        >
          <Path
            opacity="0.3"
            d="M0 1.5H26.2748C29.0362 1.5 31.2748 3.73858 31.2748 6.5V17.1374M0 32.7748H26.2748C29.0362 32.7748 31.2748 30.5362 31.2748 27.7748V17.1374M31.2748 17.1374H54.5063"
            stroke={COLORS.brand.primaryAccent[500]}
            strokeWidth="3"
          />
          <Ellipse
            cx="58.5659"
            cy="17.1878"
            rx="2.60623"
            ry="2.60623"
            fill={COLORS.brand.secondaryAccent[400]}
          />
        </Svg>

        <View style={styles.headerContainer}>
          <WordMark background="light" />
          <View style={styles.mainHeaderContainer}>
            <Text style={styles.heading}>Back{"\n"}to the bench.</Text>
            <Text style={styles.subheading}>
              Continue right where you left off.
            </Text>
          </View>
        </View>

        <View style={styles.formContainer}>
          <UnderlineInput
            label="EMAIL"
            placeholder="e.g. awriteroffthehood@gmail.com"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
          />

          <UnderlineInput
            label="PASSWORD"
            placeholder=""
            value={password}
            onChangeText={setPassword}
            fontFamily={FONTS.inter.regular}
            secureTextEntry
          />

          {error ? <Text style={styles.errorText}>{error}</Text> : null}
          <View style={styles.btnContainer}>
            <Pressable
              style={styles.loginBtn}
              onPress={handleLogin}
              disabled={isLoading}
            >
              <Text style={styles.loginBtnText}>
                {isLoading ? "Logging in..." : "Log in"}
              </Text>
            </Pressable>

            <Pressable onPress={() => navigation.navigate("Register")}>
              <Text style={styles.signupPrompt}>
                New to the workshop?{" "}
                <Text style={styles.signupLink}>Sign up</Text>
              </Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "relative",
    backgroundColor: COLORS.brand.surface.light[50],
    alignItems: "center",
    flexGrow: 1,
    gap: scale(40),
    paddingHorizontal: scale(28),
    paddingTop: scale(120),
    paddingBottom: scale(28),
  },
  artisanTouch: {
    position: "absolute",
    left: scale(315),
    top: scale(60),
  },
  headerContainer: {
    width: "100%",
    gap: scale(24),
  },
  mainHeaderContainer: {
    gap: scale(6),
  },
  heading: {
    fontFamily: FONTS.fraunces.semiBold,
    letterSpacing: 0.5,
    fontSize: scale(42),
    lineHeight: scale(43),
    color: COLORS.text.light.primary,
  },
  subheading: {
    fontFamily: FONTS.inter.regular,
    fontSize: scale(16),
    color: COLORS.text.light.secondary,
  },
  formContainer: {
    width: "100%",
    gap: scale(24),
  },
  errorText: {
    color: COLORS.brand.primaryAccent[600],
    fontSize: scale(12),
    fontFamily: FONTS.inter.regular,
    letterSpacing: 0.5,
  },
  // forgotPassword: {},
  btnContainer: {
    width: "100%",
    gap: scale(16),
    alignItems: "center",
  },
  loginBtn: {
    width: "100%",
    height: scale(43),
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COLORS.brand.primaryAccent[900],
    borderRadius: scale(8),
  },
  loginBtnText: {
    fontFamily: FONTS.inter.semiBold,
    fontSize: scale(14),
    letterSpacing: 0.5,
    color: COLORS.text.dark.primary,
  },
  signupPrompt: {
    fontFamily: FONTS.inter.regular,
    fontSize: scale(14),
    color: COLORS.text.light.secondary,
  },
  signupLink: {
    fontFamily: FONTS.inter.semiBold,
    color: COLORS.brand.primaryAccent[500],
  },
});
