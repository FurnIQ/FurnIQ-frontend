// components/icons/WardrobeIcon.tsx
import Svg, { Path, Circle } from "react-native-svg";
import { COLORS } from "../../theme";
import { scale } from "../../utils/responsive";

type IconProps = {
  selected?: boolean;
};

export default function DefaultCategoryIcon({ selected = false }: IconProps) {
  const strokeColor = selected ? COLORS.neutrals[100] : COLORS.neutrals[600];
  const dotColor = selected ? COLORS.neutrals[50] : COLORS.neutrals[300];

  return (
    <Svg width={scale(42)} height={scale(42)} viewBox="0 0 42 42" fill="none">
      <Path
        d="M0.75 13.5803H40.75"
        stroke={strokeColor}
        strokeWidth="0.8"
        strokeDasharray="2 2"
      />
      <Circle cx="15.7045" cy="20.7499" r="1.47505" fill={dotColor} />
      <Circle cx="25.0744" cy="20.7499" r="1.47505" fill={dotColor} />
      <Path
        d="M20.75 0.75H0.75V40.3726L20.5698 40.5613M20.75 0.75H40.75L40.3896 40.75L20.5698 40.5613M20.75 0.75L20.5698 40.5613"
        stroke={strokeColor}
        strokeWidth="1.5"
      />
    </Svg>
  );
}
