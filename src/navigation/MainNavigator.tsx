import HomeScreen from "../screens/home/HomeScreen";
import NewProjectScreen from "../screens/projects/NewProjectScreen";
import FurnitureTypeScreen from "../screens/design/FurnitureTypeScreen";
import SpaceInputScreen from "../screens/design/SpaceInputScreen";
import GenerationLoadingScreen from "../screens/design/GenerationLoadingScreen";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

export type MainStackParamList = {
  Home: undefined;
  NewProject: undefined;
  FurnitureType: undefined;
  Material: undefined;
  SpaceInput: undefined;
  GenerationLoading: { projectId: string };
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
        name="NewProject"
        component={NewProjectScreen}
        options={{ headerShown: false }}
      />
      <MainStack.Screen
        name="FurnitureType"
        component={FurnitureTypeScreen}
        options={{ headerShown: false }}
      />
      <MainStack.Screen
        name="SpaceInput"
        component={SpaceInputScreen}
        options={{ headerShown: false }}
      />
      <MainStack.Screen
        name="GenerationLoading"
        component={GenerationLoadingScreen}
        options={{ headerShown: false }}
      />
    </MainStack.Navigator>
  );
}
