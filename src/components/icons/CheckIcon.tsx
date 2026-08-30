import Svg, { Path, Rect } from "react-native-svg";
import { COLORS } from "../../theme";
import { scale } from "../../utils/responsive";

export default function CheckIcon() {
  return (
    <Svg width={scale(16)} height={scale(16)} viewBox="0 0 16 16" fill="none">
      <Rect
        width={scale(16)}
        height={scale(16)}
        rx="8"
        fill={COLORS.brand.primaryAccent[400]}
      />
      <Path
        d="M6.36665 12.0001L2.56665 8.20007L3.51665 7.25007L6.36665 10.1001L12.4833 3.9834L13.4333 4.9334L6.36665 12.0001Z"
        fill={COLORS.text.dark.primary}
      />
    </Svg>
  );
}
