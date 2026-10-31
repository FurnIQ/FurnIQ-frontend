// components/SpaceCube.tsx
import { useEffect, useRef, useState } from "react";
import { LayoutChangeEvent, PanResponder, View } from "react-native";
import { Blur, Canvas, Path, Skia } from "@shopify/react-native-skia";
import {
  Easing,
  cancelAnimation,
  useDerivedValue,
  useFrameCallback,
  useSharedValue,
  withDelay,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";

type Props = {
  // the entered space, in cm (same state SpaceInput already holds)
  widthCm: number;
  heightCm: number;
  depthCm: number;
  // the selected furniture type's limits: they set the scale, so the box never
  // outgrows the frame and proportions stay true while stepping
  maxWidthCm?: number;
  maxHeightCm?: number;
  maxDepthCm?: number;
  // lets the parent ScrollView stand still while a finger is on the box
  onDragChange?: (dragging: boolean) => void;
};

// calmer than the generation cube: one thin line, a whisper of halo
const COLORS = {
  face: "#E8A06A14",
  halo: "#E8A06A",
  line: "#FFD9B8",
  highlight: "#C07030", // primaryAccent[400], the side you're changing
};

// isometric pose: the hexagon view from the generation screen
const POSE_RX = Math.atan(1 / Math.SQRT2);
const POSE_RY = Math.PI / 4;

const FACES = [
  [0, 2, 6, 4],
  [1, 3, 7, 5],
  [0, 1, 5, 4],
  [2, 3, 7, 6],
  [0, 1, 3, 2],
  [4, 5, 7, 6],
];

const wrapAngle = (a: number) => {
  const p = Math.PI * 2;
  return a - p * Math.round(a / p);
};

// all edges that run along one axis: bit 1 = width (x), 2 = height (y), 4 = depth (z)
function axisPath(p: number[], bit: number) {
  "worklet";
  const path = Skia.Path.Make();
  for (let i = 0; i < 8; i++) {
    if (i & bit) continue;
    const j = i | bit;
    path.moveTo(p[i * 2], p[i * 2 + 1]);
    path.lineTo(p[j * 2], p[j * 2 + 1]);
  }
  return path;
}

export default function SpaceCube({
  widthCm,
  heightCm,
  depthCm,
  maxWidthCm,
  maxHeightCm,
  maxDepthCm,
  onDragChange,
}: Props) {
  const [box, setBox] = useState({ w: 0, h: 0 });
  const cx = useSharedValue(0);
  const cy = useSharedValue(0);
  const unit = useSharedValue(0); // px for a full-length edge

  const onLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    setBox({ w: width, h: height });
    cx.value = width / 2;
    cy.value = height / 2;
    unit.value = Math.min(width, height) * 0.675;
  };

  // ---- orientation ----
  const rx = useSharedValue(POSE_RX);
  const ry = useSharedValue(POSE_RY);
  const time = useSharedValue(0);
  useFrameCallback((info) => {
    time.value = (info.timeSinceFirstFrame ?? 0) / 1000;
  });

  // ---- size: each side eases to its new length (0..1 of the frame) ----
  const limitMax = Math.max(maxWidthCm ?? 0, maxHeightCm ?? 0, maxDepthCm ?? 0);
  const ref = Math.max(widthCm, heightCm, depthCm, limitMax * 0.5, 1);
  // capped at 0.9 so the biggest box still fits the frame in the isometric pose
  const rel = (v: number) => Math.min(0.9, Math.max(0.1, v / ref));
  const sw = useSharedValue(rel(widthCm));
  const sh = useSharedValue(rel(heightCm));
  const sd = useSharedValue(rel(depthCm));

  // ---- highlight: the side that just changed glows copper for a moment ----
  const hlX = useSharedValue(0);
  const hlY = useSharedValue(0);
  const hlZ = useSharedValue(0);
  const prev = useRef({ w: widthCm, h: heightCm, d: depthCm });

  useEffect(() => {
    const spring = { damping: 16, stiffness: 140 };
    sw.value = withSpring(rel(widthCm), spring);
    sh.value = withSpring(rel(heightCm), spring);
    sd.value = withSpring(rel(depthCm), spring);

    const flash = (v: typeof hlX) => {
      v.value = withSequence(
        withTiming(1, { duration: 150 }),
        withDelay(700, withTiming(0, { duration: 450 })),
      );
    };
    if (widthCm !== prev.current.w) flash(hlX);
    if (heightCm !== prev.current.h) flash(hlY);
    if (depthCm !== prev.current.d) flash(hlZ);
    prev.current = { w: widthCm, h: heightCm, d: depthCm };
  }, [widthCm, heightCm, depthCm, ref]);

  // ---- drag to rotate; it eases back to the isometric pose on release ----
  const dragRef = useRef(onDragChange);
  dragRef.current = onDragChange;
  const last = useRef({ x: 0, y: 0 });

  const release = () => {
    const ease = { duration: 1000, easing: Easing.out(Easing.cubic) };
    rx.value = withTiming(rx.value + wrapAngle(POSE_RX - rx.value), ease);
    ry.value = withTiming(ry.value + wrapAngle(POSE_RY - ry.value), ease);
    dragRef.current?.(false);
  };

  const pan = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: () => {
        cancelAnimation(rx);
        cancelAnimation(ry);
        last.current = { x: 0, y: 0 };
        dragRef.current?.(true);
      },
      onPanResponderMove: (_, g) => {
        ry.value += (g.dx - last.current.x) * 0.012;
        rx.value += (g.dy - last.current.y) * 0.012;
        last.current = { x: g.dx, y: g.dy };
      },
      onPanResponderRelease: release,
      onPanResponderTerminate: release,
    }),
  ).current;

  // ---- projection (orthographic, like the generation cube) ----
  const proj = useDerivedValue(() => {
    // a barely-there sway keeps it alive and hints it can be touched
    const a = rx.value + Math.sin(time.value * 0.37) * 0.03;
    const b = ry.value + Math.sin(time.value * 0.5) * 0.05;
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    const cb = Math.cos(b);
    const sb = Math.sin(b);
    const out: number[] = [];
    for (let i = 0; i < 8; i++) {
      const x = (i & 1 ? 0.5 : -0.5) * sw.value;
      const y = (i & 2 ? 0.5 : -0.5) * sh.value;
      const z = (i & 4 ? 0.5 : -0.5) * sd.value;
      const x2 = x * cb + z * sb;
      const z2 = -x * sb + z * cb;
      const y3 = y * ca - z2 * sa;
      out.push(cx.value + x2 * unit.value, cy.value - y3 * unit.value);
    }
    return out;
  });

  const xPath = useDerivedValue(() => axisPath(proj.value, 1));
  const yPath = useDerivedValue(() => axisPath(proj.value, 2));
  const zPath = useDerivedValue(() => axisPath(proj.value, 4));
  const allPath = useDerivedValue(() => {
    const p = proj.value;
    const path = Skia.Path.Make();
    for (let i = 0; i < 8; i++) {
      for (let k = 0; k < 3; k++) {
        const bit = 1 << k;
        if (i & bit) continue;
        const j = i | bit;
        path.moveTo(p[i * 2], p[i * 2 + 1]);
        path.lineTo(p[j * 2], p[j * 2 + 1]);
      }
    }
    return path;
  });
  const facesPath = useDerivedValue(() => {
    const p = proj.value;
    const path = Skia.Path.Make();
    for (let i = 0; i < FACES.length; i++) {
      const f = FACES[i];
      path.moveTo(p[f[0] * 2], p[f[0] * 2 + 1]);
      for (let j = 1; j < 4; j++) path.lineTo(p[f[j] * 2], p[f[j] * 2 + 1]);
      path.close();
    }
    return path;
  });

  return (
    <View
      style={{ flex: 1, width: "100%" }}
      onLayout={onLayout}
      {...pan.panHandlers}
    >
      {box.w > 0 && (
        <Canvas style={{ width: box.w, height: box.h }} pointerEvents="none">
          <Path path={facesPath} color={COLORS.face} />
          <Path
            path={allPath}
            style="stroke"
            strokeWidth={4}
            strokeJoin="round"
            strokeCap="round"
            color={COLORS.halo}
            opacity={0.3}
          >
            <Blur blur={3} />
          </Path>
          <Path
            path={allPath}
            style="stroke"
            strokeWidth={1.25}
            strokeJoin="round"
            strokeCap="round"
            color={COLORS.line}
          />
          <Path
            path={xPath}
            style="stroke"
            strokeWidth={2.5}
            strokeCap="round"
            color={COLORS.highlight}
            opacity={hlX}
          />
          <Path
            path={yPath}
            style="stroke"
            strokeWidth={2.5}
            strokeCap="round"
            color={COLORS.highlight}
            opacity={hlY}
          />
          <Path
            path={zPath}
            style="stroke"
            strokeWidth={2.5}
            strokeCap="round"
            color={COLORS.highlight}
            opacity={hlZ}
          />
        </Canvas>
      )}
    </View>
  );
}
