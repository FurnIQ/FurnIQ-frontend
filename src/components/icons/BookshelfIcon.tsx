import Svg, { Path, Rect } from "react-native-svg";
import { COLORS } from "../../theme";
import { scale } from "../../utils/responsive";

type IconProps = {
  selected?: boolean;
};

export default function BookshelfIcon({ selected = false }: IconProps) {
  const strokeColor = selected ? COLORS.neutrals[100] : COLORS.neutrals[600];
  //   const dotColor = selected ? COLORS.neutrals[50] : COLORS.neutrals[300];

  return (
    <Svg width={scale(42)} height={scale(47)} viewBox="0 0 42 47" fill="none">
      <Path
        d="M39.75 45.75H1.75C1.19772 45.75 0.75 45.3023 0.75 44.75V23.25V12V1.75C0.75 1.19772 1.19771 0.75 1.75 0.75H39.75C40.3023 0.75 40.75 1.19772 40.75 1.75V44.75C40.75 45.3023 40.3023 45.75 39.75 45.75Z"
        stroke={strokeColor}
        stroke-width="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M0.75 11.8816H40.2738M40.2738 34.6184H0.75M0.75 23.0132H40.2738"
        stroke={strokeColor}
        stroke-width="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Rect
        opacity="0.5"
        x="3.84521"
        y="1.46045"
        width="7.14286"
        height="9.47368"
        fill={strokeColor}
      />
      <Rect
        opacity="0.5"
        x="11.9405"
        y="1.46045"
        width="3.80952"
        height="9.47368"
        fill={strokeColor}
      />
      <Rect
        opacity="0.5"
        x="30.0357"
        y="1.46045"
        width="7.14286"
        height="9.47368"
        fill={strokeColor}
      />
    </Svg>
  );
}
