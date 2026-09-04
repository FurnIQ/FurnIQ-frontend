import HomeScreen from "../screens/home/HomeScreen";
import NewProjectScreen from "../screens/projects/NewProjectScreen";
import FurnitureTypeScreen from "../screens/design/FurnitureTypeScreen";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

export type MainStackParamList = {
  Home: undefined;
  NewProject: undefined;
  FurnitureType: undefined;
  Material: undefined;
  SpaceInput: undefined;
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
    </MainStack.Navigator>
  );
}
