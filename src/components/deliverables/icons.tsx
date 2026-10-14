// components/deliverables/icons.tsx
//
// Simple stand-in icons drawn to match the Figma's look. Swap any of them for your own
// exported SVGs; every component here only needs { size, color }.
import React from "react";
import Svg, { Path, Circle } from "react-native-svg";

type IconProps = { size?: number; color: string; strokeWidth?: number };

function Frame({
  size = 24,
  children,
}: {
  size?: number;
  children: React.ReactNode;
}) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      {children}
    </Svg>
  );
}

const line = (color: string, strokeWidth: number) => ({
  stroke: color,
  strokeWidth,
  fill: "none" as const,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
});

export function ImageIcon({ size, color, strokeWidth = 1.6 }: IconProps) {
  const p = line(color, strokeWidth);
  return (
    <Frame size={size}>
      <Path
        d="M5 4h14a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1z"
        {...p}
      />
      <Circle cx={16} cy={9} r={1.4} {...p} />
      <Path d="M4 16.5c2-3 4-3 6 0s4 3 6 0c1.2-1.8 2.4-2 4-1" {...p} />
    </Frame>
  );
}

export function DocIcon({ size, color, strokeWidth = 1.6 }: IconProps) {
  const p = line(color, strokeWidth);
  return (
    <Frame size={size}>
      <Path
        d="M7 3h7l5 5v12a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z"
        {...p}
      />
      <Path d="M14 3v5h5" {...p} />
      <Path d="M9 13h6M9 17h6" {...p} />
    </Frame>
  );
}

export function DownloadIcon({ size, color, strokeWidth = 1.8 }: IconProps) {
  const p = line(color, strokeWidth);
  return (
    <Frame size={size}>
      <Path d="M12 4v11M7.5 10.5L12 15l4.5-4.5M5 20h14" {...p} />
    </Frame>
  );
}

export function ShareIcon({ size, color, strokeWidth = 1.8 }: IconProps) {
  const p = line(color, strokeWidth);
  return (
    <Frame size={size}>
      <Circle cx={18} cy={5.5} r={2.4} {...p} />
      <Circle cx={6} cy={12} r={2.4} {...p} />
      <Circle cx={18} cy={18.5} r={2.4} {...p} />
      <Path d="M8.1 10.8l7.8-4.1M8.1 13.2l7.8 4.1" {...p} />
    </Frame>
  );
}
