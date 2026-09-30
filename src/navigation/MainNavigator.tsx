// navigation/MainNavigator.tsx
import HomeScreen from "../screens/home/HomeScreen";
import NewProjectScreen from "../screens/projects/NewProjectScreen";
import FurnitureTypeScreen from "../screens/design/FurnitureTypeScreen";
import SpaceInputScreen from "../screens/design/SpaceInputScreen";
import GenerationLoadingScreen from "../screens/design/GenerationLoadingScreen";
import DesignPreviewScreen from "../screens/design/DesignPreviewScreen";
import EditDesignScreen from "../screens/design/EditDesignScreen";
import ConfirmDesignScreen from "../screens/design/ConfirmDesignScreen";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { ComponentJson } from "../types/design";

export type MainStackParamList = {
  Home: undefined;
  NewProject: undefined;
  FurnitureType: undefined;
  SpaceInput: undefined;
  GenerationLoading: { projectId: string };
  DesignPreview: { projectId: string };
  EditDesign: { projectId: string };
  ConfirmDesign: { projectId: string };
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
      <MainStack.Screen
        name="DesignPreview"
        component={DesignPreviewScreen}
        options={{ headerShown: false }}
      />
      <MainStack.Screen
        name="EditDesign"
        component={EditDesignScreen}
        options={{ headerShown: false }}
      />
      <MainStack.Screen
        name="ConfirmDesign"
        component={ConfirmDesignScreen}
        options={{ headerShown: false }}
      />
    </MainStack.Navigator>
  );
}
