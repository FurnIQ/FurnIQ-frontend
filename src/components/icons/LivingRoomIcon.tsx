import Svg, { Path, Circle } from "react-native-svg";
import { COLORS } from "../../theme";
import { scale } from "../../utils/responsive";

type IconProps = {
  selected?: boolean;
};

export default function LivingRoomIcon({ selected = false }: IconProps) {
  const strokeColor = selected ? COLORS.neutrals[100] : COLORS.neutrals[600];
  const dashColor = selected ? COLORS.neutrals[200] : COLORS.neutrals[500];

  return (
    <Svg width={scale(42)} height={scale(27)} viewBox="0 0 42 27" fill="none">
      <Path
        d="M20.75 10.1182H1.75C1.19772 10.1182 0.75 10.5659 0.75 11.1182V24.2997C0.75 24.852 1.19772 25.2997 1.75 25.2997H39.75C40.3023 25.2997 40.75 24.852 40.75 24.2997V11.1182C40.75 10.5659 40.3023 10.1182 39.75 10.1182H30.75H20.75ZM20.75 10.1182V11.1724"
        stroke={strokeColor}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M30.3886 10.1182V25.2997M10.8705 10.329V25.2997"
        stroke={strokeColor}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M6.77411 1.29981V9.32761C6.77411 9.8799 7.22182 10.3276 7.77411 10.3276H33.9669C34.5192 10.3276 34.9669 9.8799 34.9669 9.32761V1.29981C34.9669 0.74752 34.5192 0.299805 33.9669 0.299805H7.77411C7.22183 0.299805 6.77411 0.74752 6.77411 1.29981Z"
        stroke={dashColor}
        strokeWidth="0.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray="2.5 2.5"
      />
    </Svg>
  );
}
