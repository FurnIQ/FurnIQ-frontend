// screens/auth/RegisterScreen.tsx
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
import { register } from "../../services/authService";
import { COLORS, FONTS } from "../../theme";
import { scale } from "../../utils/responsive";
import Svg, { Path, Circle } from "react-native-svg";
import axios from "axios";

type Props = NativeStackScreenProps<AuthStackParamList, "Register">;

export default function RegisterScreen({ navigation }: Props) {
  const [fullName, setFullName] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleRegister = async () => {
    if (!fullName || !email || !password) {
      setError("Please fill in all required fields.");
      return;
    }

    setError("");
    setIsLoading(true);

    try {
      const response = await register(
        email,
        password,
        fullName,
        businessName || undefined,
      );
      // TODO: save response.token to AsyncStorage, update auth state
      console.log(response);
    } catch (err) {
      if (axios.isAxiosError(err) && err.response?.data?.message) {
        setError(err.response.data.message);
      } else {
        setError("Registration has failed. please try again later.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: COLORS.brand.surface.light[50] }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Svg
          width={scale(29)}
          height={scale(50)}
          viewBox="0 0 29 50"
          fill="none"
          style={styles.artisanToucn}
        >
          <Path
            opacity="0.5"
            d="M28 0V19.1606C28 20.2652 27.1045 21.1606 26 21.1606H4.15381C3.04924 21.1606 2.15381 22.056 2.15381 23.1606V43.0769"
            stroke={COLORS.brand.primaryAccent[500]}
            strokeWidth="2"
            strokeLinejoin="round"
            strokeDasharray="5 3"
          />
          <Circle
            cx="2.15385"
            cy="47.3846"
            r="2.15385"
            fill={COLORS.brand.secondaryAccent[400]}
          />
        </Svg>

        <View style={styles.headerContainer}>
          <WordMark background="light" />
          <View style={styles.mainHeaderContainer}>
            <Text style={styles.heading}>Set up your{"\n"}workshop.</Text>
            <Text style={styles.subheading}>
              A few details, then straight to work.
            </Text>
          </View>
        </View>
        <Svg
          width={scale(351)}
          height={scale(13)}
          viewBox="0 0 351 13"
          fill="none"
        >
          <Path
            d="M175.4 6.19177V1.19177V11.1918M175.4 6.19177H219.15M175.4 6.19177H131.65M262.9 6.19177V1.19177V11.1918M262.9 6.19177H219.15M262.9 6.19177H306.65M87.8999 6.19177V1.19177V11.1918M87.8999 6.19177H131.65M87.8999 6.19177H44.1499M219.15 6.19177V3.31677V9.56677M131.65 6.19177V3.31677V9.56677M44.1499 6.19177H0.399902V12.3082V0M44.1499 6.19177V3.31677V9.56677M306.65 6.19177H350.4V0V12.3082M306.65 6.19177V9.56677V3.31677"
            stroke={COLORS.neutrals[300]}
            strokeWidth="0.8"
          />
        </Svg>

        <View style={styles.formContainer}>
          <UnderlineInput
            label="FULL NAME"
            placeholder="e.g. Yunus Adejoke"
            value={fullName}
            onChangeText={setFullName}
            fontFamily={FONTS.inter.regular}
          />

          <UnderlineInput
            label="BUSINESS NAME"
            placeholder="e.g. Hoodstar Crafts"
            value={businessName}
            onChangeText={setBusinessName}
            fontFamily={FONTS.inter.regular}
            optional
          />

          <UnderlineInput
            label="EMAIL"
            placeholder="e.g. awriteroffthehood@gmail.com"
            value={email}
            onChangeText={setEmail}
            fontFamily={FONTS.inter.regularItalic}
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
        </View>
        <View style={styles.btnContainer}>
          <Pressable
            style={styles.registerBtn}
            onPress={handleRegister}
            disabled={isLoading}
          >
            <Text style={styles.registerBtnText}>
              {isLoading ? "Creating account..." : "Create account"}
            </Text>
          </Pressable>

          <Pressable onPress={() => navigation.navigate("Login")}>
            <Text style={styles.loginPrompt}>
              Already on the bench? <Text style={styles.loginLink}>Log in</Text>
            </Text>
          </Pressable>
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
    paddingTop: scale(80),
    paddingBottom: scale(28),
  },
  artisanToucn: {
    position: "absolute",
    left: scale(345),
    bottom: scale(30),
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
  btnContainer: {
    width: "100%",
    gap: scale(16),
    alignItems: "center",
  },
  registerBtn: {
    width: "100%",
    height: scale(43),
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COLORS.brand.primaryAccent[900],
    borderRadius: scale(8),
  },
  registerBtnText: {
    fontFamily: FONTS.inter.semiBold,
    fontSize: scale(14),
    letterSpacing: 0.5,
    color: COLORS.text.dark.primary,
  },
  loginPrompt: {
    fontFamily: FONTS.inter.regular,
    fontSize: scale(14),
    color: COLORS.text.light.secondary,
  },
  loginLink: {
    fontFamily: FONTS.inter.semiBold,
    color: COLORS.brand.primaryAccent[500],
  },
});
