import Svg, { Path } from "react-native-svg";
import { COLORS } from "../theme";
import { scale } from "../utils/responsive";

export default function LogoMark() {
  return (
    <Svg width={scale(307)} height={scale(642)} viewBox="0 0 307 642">
      <Path
        d="M307 0V90.0984H81.7273V227.062H252.036V315.989H81.7273V642H0V0H307Z"
        fill={COLORS.variants.FFF06}
      />
    </Svg>
  );
}
