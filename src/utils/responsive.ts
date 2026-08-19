import { Dimensions } from "react-native";

const { width: SCREEN_WIDTh } = Dimensions.get("window");
const FIGMA_FRAME_WIDTH = 412;

export function scale(figmaValue: number): number {
  return (figmaValue / FIGMA_FRAME_WIDTH) * SCREEN_WIDTh;
}
