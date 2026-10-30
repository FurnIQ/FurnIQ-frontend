import { View } from "react-native";
import { COLORS } from "../theme";

export default function SplashScreen() {
  return (
    <View
      style={{ flex: 1, backgroundColor: COLORS.brand.surface.light[50] }}
    />
  );
}
