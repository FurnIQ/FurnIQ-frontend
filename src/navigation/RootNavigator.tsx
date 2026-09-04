import AuthNavigator from "./AuthNavigator";
import MainNavigator from "./MainNavigator";
import SplashScreen from "../screens/SplashScreen";
import { useAuth } from "../store/authStore";
import { CurrentProjectProvider } from "../store/currentProjectStore";

export default function RootNavigator() {
  const { isLoggedIn, isLoading } = useAuth();
  if (isLoading) return <SplashScreen />;
  return isLoggedIn ? (
    <CurrentProjectProvider>
      <MainNavigator />
    </CurrentProjectProvider>
  ) : (
    <AuthNavigator />
  );
}
