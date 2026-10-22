// navigation/MainNavigator.tsx
import HomeScreen from "../screens/home/HomeScreen";
import NewProjectScreen from "../screens/projects/NewProjectScreen";
import FurnitureTypeScreen from "../screens/design/FurnitureTypeScreen";
import SpaceInputScreen from "../screens/design/SpaceInputScreen";
import GenerationLoadingScreen from "../screens/design/GenerationLoadingScreen";
import DesignPreviewScreen from "../screens/design/DesignPreviewScreen";
import EditDesignScreen from "../screens/design/EditDesignScreen";
import ConfirmDesignScreen from "../screens/design/ConfirmDesignScreen";
import MaterialBreakdownScreen from "../screens/materials/MaterialBreakdownScreen";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { ComponentJson } from "../types/design";
import { MaterialBreakdown } from "../services/materialService";
import CostEstimatorScreen from "../screens/costs/CostEstimatorScreen";
import DeliverablesScreen from "../screens/downloads/DeliverablesScreen";
import SettingsScreen from "../screens/settings/SettingsScreen";
import HubScreen from "../screens/settings/HubScreen";

export type MainStackParamList = {
  Home: undefined;
  NewProject: undefined;
  FurnitureType: undefined;
  SpaceInput: undefined;
  GenerationLoading: { projectId: string; resume?: boolean };
  DesignPreview: { projectId: string };
  EditDesign: { projectId: string };
  ConfirmDesign: { projectId: string };
  MaterialBreakdown: { projectId: string; breakdown: MaterialBreakdown };
  CostEstimator: { projectId: string; breakdown: MaterialBreakdown };
  Deliverables: { projectId: string; grandTotal?: number };
  Settings: undefined;
  Hub: undefined;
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
      <MainStack.Screen
        name="MaterialBreakdown"
        component={MaterialBreakdownScreen}
        options={{ headerShown: false }}
      />
      <MainStack.Screen
        name="CostEstimator"
        component={CostEstimatorScreen}
        options={{ headerShown: false }}
      />
      <MainStack.Screen
        name="Deliverables"
        component={DeliverablesScreen}
        options={{ headerShown: false }}
      />
      <MainStack.Screen
        name="Settings"
        component={SettingsScreen}
        options={{ headerShown: false }}
      />
      <MainStack.Screen
        name="Hub"
        component={HubScreen}
        options={{ headerShown: false }}
      />
    </MainStack.Navigator>
  );
}
