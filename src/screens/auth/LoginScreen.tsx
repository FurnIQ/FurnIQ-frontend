// screens/auth/LoginScreen.tsx
import { useState } from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { AuthStackParamList } from "../../navigation/AuthNavigator";
import UnderlineInput from "../../components/UnderlineInput";
import { login } from "../../services/mock/authService";
import { COLORS, FONTS } from "../../theme";
import { scale } from "../../utils/responsive";

type Props = NativeStackScreenProps<AuthStackParamList, "Login">;

export default function LoginScreen({ navigation }: Props) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async () => {
    if (!email || !password) {
      setError("Please fill in both fields.");
      return;
    }

    setError("");
    setIsLoading(true);

    try {
      const response = await login(email, password);
      // TODO: save response.token to AsyncStorage, update auth state
      console.log(response);
    } catch (err) {
      setError("Login failed. Check your details and try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.headerContainer}>
        <Text style={styles.heading}>Back{"\n"}to the bench.</Text>
        <Text style={styles.subheading}>
          Continue right where you left off.
        </Text>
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
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.brand.surface.light[50],
    alignItems: "center",
    flex: 1,
    gap: scale(40),
    paddingHorizontal: scale(28),
    paddingTop: scale(120),
    paddingBottom: scale(20),
  },
  headerContainer: {
    width: "100%",
    gap: scale(24),
  },
  heading: {},
  subheading: {},
  formContainer: {},
  errorText: {},
  forgotPassword: {},
  btnContainer: {},
  loginBtn: {},
  loginBtnText: {},
  signupPrompt: {},
  signupLink: {},
});
