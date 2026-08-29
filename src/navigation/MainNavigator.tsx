import HomeScreen from "../screens/home/HomeScreen";
import NewProjectScreen from "../screens/projects/NewProjectScreen";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

export type MainStackParamList = {
  Home: undefined;
  NewProject: undefined;
  FurnitureType: { clientName: string; name: string };
  Material: { clientName: string; name: string; furnitureType: string };
  SpaceInput: {
    clientName: string;
    name: string;
    furnitureType: string;
    material: string;
  };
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
    </MainStack.Navigator>
  );
}
