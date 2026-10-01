import React from "react";
import { View } from "react-native";
import Svg, { Path } from "react-native-svg";
import { COLORS } from "../theme";
import { scale } from "../utils/responsive";
// import RulerSVG from '../assets/ruler.svg'; // however you're importing it

export default function RulerDivider({ flipped = false }) {
  return (
    <View
      style={{
        // width: "100%",
        alignSelf: "stretch",
        marginLeft: scale(-28),
        marginRight: scale(-28),
        transform: [{ scaleY: flipped ? -1 : 1 }],
      }}
    >
      <Svg
        width="100%"
        height={scale(9)}
        viewBox="0 0 412 9"
        fill="none"
        preserveAspectRatio="none"
      >
        <Path
          d="M0 8.5H51.5M412 8.5H360.5M206 8.5V0.5M206 8.5H257.5M206 8.5H154.5M309 8.5V0.5M309 8.5H360.5M309 8.5H257.5M103 8.5V0.5M103 8.5H154.5M103 8.5H51.5M360.5 8.5V4.05556M257.5 8.5V4.05556M154.5 8.5V4.05556M51.5 8.5V4.05556"
          stroke={COLORS.neutrals[300]}
          strokeLinecap="round"
        />
      </Svg>
    </View>
  );
}
