import { useFonts } from "expo-font";
import {
  Inter_100Thin,
  Inter_100Thin_Italic,
  Inter_200ExtraLight,
  Inter_200ExtraLight_Italic,
  Inter_300Light,
  Inter_300Light_Italic,
  Inter_400Regular,
  Inter_400Regular_Italic,
  Inter_500Medium,
  Inter_500Medium_Italic,
  Inter_600SemiBold,
  Inter_600SemiBold_Italic,
  Inter_700Bold,
  Inter_700Bold_Italic,
  Inter_800ExtraBold,
  Inter_800ExtraBold_Italic,
  Inter_900Black,
  Inter_900Black_Italic,
} from "@expo-google-fonts/inter";
import {
  Fraunces_100Thin,
  Fraunces_100Thin_Italic,
  Fraunces_200ExtraLight,
  Fraunces_200ExtraLight_Italic,
  Fraunces_300Light,
  Fraunces_300Light_Italic,
  Fraunces_400Regular,
  Fraunces_400Regular_Italic,
  Fraunces_500Medium,
  Fraunces_500Medium_Italic,
  Fraunces_600SemiBold,
  Fraunces_600SemiBold_Italic,
  Fraunces_700Bold,
  Fraunces_700Bold_Italic,
  Fraunces_800ExtraBold,
  Fraunces_800ExtraBold_Italic,
  Fraunces_900Black,
  Fraunces_900Black_Italic,
} from "@expo-google-fonts/fraunces";
import {
  Poppins_400Regular,
  Poppins_500Medium,
  Poppins_600SemiBold,
  Poppins_700Bold,
  Poppins_300Light,
} from "@expo-google-fonts/poppins";
import { NavigationContainer } from "@react-navigation/native";
import RootNavigator from "./src/navigation/RootNavigator";
import SplashScreen from "./src/screens/SplashScreen";
import { AuthProvider } from "./src/store/authStore";
import { ToastProvider } from "./src/store/toastStore";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { WorkshopSettingsProvider } from "./src/store/workshopSettingsStore";
import LoaderOverlay from "./src/components/LoaderOverlay";

import { useTrialGate } from "./src/hooks/useTrialGate";
import TrialExpiredScreen from "./src/screens/TrialExpiredScreen";

export default function App() {
  const [fontsLoaded] = useFonts({
    Inter_100Thin,
    Inter_100Thin_Italic,
    Inter_200ExtraLight,
    Inter_200ExtraLight_Italic,
    Inter_300Light,
    Inter_300Light_Italic,
    Inter_400Regular,
    Inter_400Regular_Italic,
    Inter_500Medium,
    Inter_500Medium_Italic,
    Inter_600SemiBold,
    Inter_600SemiBold_Italic,
    Inter_700Bold,
    Inter_700Bold_Italic,
    Inter_800ExtraBold,
    Inter_800ExtraBold_Italic,
    Inter_900Black,
    Inter_900Black_Italic,
    Fraunces_100Thin,
    Fraunces_100Thin_Italic,
    Fraunces_200ExtraLight,
    Fraunces_200ExtraLight_Italic,
    Fraunces_300Light,
    Fraunces_300Light_Italic,
    Fraunces_400Regular,
    Fraunces_400Regular_Italic,
    Fraunces_500Medium,
    Fraunces_500Medium_Italic,
    Fraunces_600SemiBold,
    Fraunces_600SemiBold_Italic,
    Fraunces_700Bold,
    Fraunces_700Bold_Italic,
    Fraunces_800ExtraBold,
    Fraunces_800ExtraBold_Italic,
    Fraunces_900Black,
    Fraunces_900Black_Italic,
    Poppins_300Light,
    Poppins_400Regular,
    Poppins_500Medium,
    Poppins_600SemiBold,
    Poppins_700Bold,
  });

  const trial = useTrialGate();

  if (!fontsLoaded || trial === "checking") return <SplashScreen />;
  if (trial === "expired") return <TrialExpiredScreen />;

  return (
    <SafeAreaProvider>
      <ToastProvider>
        <AuthProvider>
          <WorkshopSettingsProvider>
            <NavigationContainer>
              <RootNavigator />
            </NavigationContainer>
            <LoaderOverlay />
          </WorkshopSettingsProvider>
        </AuthProvider>
      </ToastProvider>
    </SafeAreaProvider>
  );
}
