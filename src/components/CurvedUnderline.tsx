// components/CurvedUnderline.tsx
//
// curved underline for hub screen
import React from "react";
import Svg, { Path } from "react-native-svg";
import { scale } from "../utils/responsive";

type CurvedUnderlineProps = {
  color: string;
  height?: number;
};

export default function CurvedUnderline({
  color,
  height = scale(11),
}: CurvedUnderlineProps) {
  return (
    <Svg
      width="100%"
      height={height}
      viewBox="0 0 356 11"
      preserveAspectRatio="none"
      fill="none"
    >
      <Path
        d="M0 0H356H0M356 5C356 8.03757 353.538 10.5 350.5 10.5H5.5C2.46243 10.5 0 8.03757 0 5C0 7.48528 2.23858 9.5 5 9.5H351C353.761 9.5 356 7.48528 356 5ZM356 5M0 10V0V10M0 10M356 0V10V0"
        fill={color}
      />
    </Svg>
  );
}
