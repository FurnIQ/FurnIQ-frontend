import AuthNavigator from "./AuthNavigator";
import MainNavigator from "./MainNavigator";
import SplashScreen from "../screens/SplashScreen";
import { useAuth } from "../store/authStore";
import { CurrentProjectProvider } from "../store/currentProjectStore";
import { CurrentDesignProvider } from "../store/currentDesignStore";

export default function RootNavigator() {
  const { isLoggedIn, isLoading } = useAuth();
  if (isLoading) return <SplashScreen />;
  return isLoggedIn ? (
    <CurrentDesignProvider>
      <CurrentProjectProvider>
        <MainNavigator />
      </CurrentProjectProvider>
    </CurrentDesignProvider>
  ) : (
    <AuthNavigator />
  );
}
