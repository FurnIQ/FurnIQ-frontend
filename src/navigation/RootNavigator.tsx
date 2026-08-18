import { useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import AuthNavigator from "./AuthNavigator";
import MainNavigator from "./MainNavigator";
import SplashScreen from "../screens/SplashScreen";

export default function RootNavigator() {
  const [isLoggedIn, SetIsLoggedIn] = useState(false);
  const [isLoading, SetIsLoading] = useState(true);

  useEffect(() => {
    const checkToken = async () => {
      const token = await AsyncStorage.getItem("token");
      if (token) {
        SetIsLoggedIn(true);
      }
      SetIsLoading(false);
    };
    checkToken();
  }, []);
  if (isLoading) {
    return <SplashScreen />;
  }
  return isLoggedIn ? <MainNavigator /> : <AuthNavigator />;
}
