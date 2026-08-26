import AuthNavigator from "./AuthNavigator";
import MainNavigator from "./MainNavigator";
import SplashScreen from "../screens/SplashScreen";
import { useAuth } from "../store/authStore";

export default function RootNavigator() {
  const { isLoggedIn, isLoading } = useAuth();
  if (isLoading) return <SplashScreen />;
  return isLoggedIn ? <MainNavigator /> : <AuthNavigator />;
}
