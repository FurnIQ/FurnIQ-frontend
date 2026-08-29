import HomeScreen from "../screens/home/HomeScreen";
import NewProjectScreen from "../screens/projects/NewProjectScreen";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

export type MainStackParamList = {
  Home: undefined;
  NewProjectScreen: undefined;
};

const MainStack = createNativeStackNavigator<MainStackParamList>();

export default function MainNavigator() {
  return (
    <MainStack.Navigator initialRouteName="Home">
      <MainStack.Screen
        name="Home"
        component={HomeScreen}
        options={{ headerShown: false }}
      />
      <MainStack.Screen
        name="NewProjectScreen"
        component={NewProjectScreen}
        options={{ headerShown: false }}
      />
    </MainStack.Navigator>
  );
}
