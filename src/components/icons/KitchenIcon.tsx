import Svg, { Path, Circle } from "react-native-svg";
import { COLORS } from "../../theme";
import { scale } from "../../utils/responsive";

type IconProps = {
  selected?: boolean;
};

export default function KitchenIcon({ selected = false }: IconProps) {
  const strokeColor = selected ? COLORS.neutrals[100] : COLORS.neutrals[600];
  const dotColor = selected ? COLORS.neutrals[50] : COLORS.neutrals[300];

  return (
    <Svg width={scale(42)} height={scale(39)} viewBox="0 0 42 39" fill="none">
      <Path
        d="M20.6288 14.2148V26.1702V38.1255"
        stroke={strokeColor}
        strokeWidth="0.8"
        strokeLinejoin="round"
      />
      <Path
        d="M20.6288 26.0586H0.75"
        stroke={strokeColor}
        stroke-width="0.5"
        strokeLinejoin="round"
        strokeDasharray="2 2"
      />
      <Path
        d="M39.75 0.75H1.75C1.19772 0.75 0.75 1.19771 0.75 1.75V9.86768C0.75 10.42 1.19771 10.8677 1.75 10.8677H39.75C40.3023 10.8677 40.75 10.42 40.75 9.86768V1.75C40.75 1.19772 40.3023 0.75 39.75 0.75Z"
        stroke={strokeColor}
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <Path
        d="M0.75 36.9023V15.2151C0.75 14.6628 1.19772 14.2151 1.75 14.2151H20.75H39.75C40.3023 14.2151 40.75 14.6628 40.75 15.2151V36.9023C40.75 37.4546 40.3023 37.9023 39.75 37.9023H1.75C1.19772 37.9023 0.75 37.4546 0.75 36.9023Z"
        stroke={strokeColor}
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <Circle cx="8.75" cy="6.17969" r="1" fill={dotColor} />
      <Circle cx="13.75" cy="6.17969" r="1" fill={dotColor} />
    </Svg>
  );
}
