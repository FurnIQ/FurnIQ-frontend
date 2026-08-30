import Svg, { Path } from "react-native-svg";
import { COLORS } from "../../theme";
import { scale } from "../../utils/responsive";

type IconProps = {
  selected?: boolean;
};

export default function ShoeRackIcon({ selected = false }: IconProps) {
  const strokeColor = selected ? COLORS.neutrals[100] : COLORS.neutrals[600];
  const dashColor = selected ? COLORS.neutrals[200] : COLORS.neutrals[500];

  return (
    <Svg width={scale(42)} height={scale(42)} viewBox="0 0 42 42" fill="none">
      <Path
        d="M12.75 0.75V40.75"
        stroke={dashColor}
        strokeLinejoin="round"
        strokeDasharray="2 1"
      />
      <Path
        d="M40.75 20.75H0.75M40.75 20.75V10.75M40.75 20.75V30.75M0.75 20.75V10.75M0.75 20.75V25.75V30.75M0.75 10.75V1.75C0.75 1.19772 1.19771 0.75 1.75 0.75H11.75H39.75C40.3023 0.75 40.75 1.19772 40.75 1.75V10.75M0.75 10.75H40.75M40.75 30.75V39.75C40.75 40.3023 40.3023 40.75 39.75 40.75H1.75C1.19772 40.75 0.75 40.3023 0.75 39.75V30.75M40.75 30.75H0.75"
        stroke={strokeColor}
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </Svg>
  );
}
