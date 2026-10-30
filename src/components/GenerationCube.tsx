// components/GenerationCube.tsx
import { useEffect, useMemo } from "react";
import {
  Blur,
  Canvas,
  Circle,
  ColorMatrix,
  Group,
  Paint,
  Path,
  RadialGradient,
  Skia,
  vec,
} from "@shopify/react-native-skia";
import {
  Easing,
  SharedValue,
  useDerivedValue,
  useFrameCallback,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

export type CubeMode = "calm" | "erratic" | "settle";

type Props = {
  mode: CubeMode;
  size: number; // square canvas, in px (pass scale(...))
};

// ---- tuning knobs: colours read off the Figma, tweak against it ----
const COLORS = {
  membrane: "#4A1D0FBF", // dark red-brown face fill
  rim: "#A38A2E", // olive-amber glow hugging the edges
  halo: "#E8A06A", // peach halo around the lines
  core: "#FFD9B8", // the thin bright line itself
  // orb: jadeite body with tsavorite energy. Greens are the theme's secondaryAccent
  // (500/700); orbEnergy is the one extra, more saturated green.
  orbGlow: "#3FBF7A", // outer aura
  orbEnergy: "#3FBF7A", // swirling plasma + rim light
  orbMid: "#608058", // secondaryAccent 500, body centre
  orbEdge: "#35482C", // secondaryAccent 700, body edge + liquid bumps
};

// isometric pose: the hexagon view from the Figma
const POSE_RX = Math.atan(1 / Math.SQRT2);
const POSE_RY = Math.PI / 4;

// cube topology: corner i has x = bit0, y = bit1, z = bit2
const EDGES: number[][] = [];
for (let i = 0; i < 8; i++) {
  for (const bit of [1, 2, 4]) {
    if (!(i & bit)) EDGES.push([i, i | bit]);
  }
}
const FACES = [
  [0, 2, 6, 4],
  [1, 3, 7, 5],
  [0, 1, 5, 4],
  [2, 3, 7, 6],
  [0, 1, 3, 2],
  [4, 5, 7, 6],
];

function wrap(a: number) {
  "worklet";
  const p = Math.PI * 2;
  return a - p * Math.round(a / p);
}

function useOrbit(
  phase: SharedValue<number>,
  energy: SharedValue<number>,
  c: number,
  r: number,
  speed: number,
  offset: number,
) {
  const cx = useDerivedValue(
    () =>
      c +
      Math.cos(phase.value * speed + offset) * r * (0.72 + 0.12 * energy.value),
  );
  const cy = useDerivedValue(
    () =>
      c +
      Math.sin(phase.value * speed * 1.3 + offset * 1.7) *
        r *
        (0.72 + 0.12 * energy.value),
  );
  return { cx, cy };
}

export default function GenerationCube({ mode, size }: Props) {
  const c = size / 2;
  const s = size * 0.24; // cube half-edge in px
  const r = size * 0.12; // orb radius

  // orientation
  const rx = useSharedValue(POSE_RX);
  const ry = useSharedValue(POSE_RY);
  const rz = useSharedValue(0);
  // current + target angular velocity (rad/s)
  const vx = useSharedValue(0);
  const vy = useSharedValue(0);
  const vz = useSharedValue(0);
  const tx = useSharedValue(0);
  const ty = useSharedValue(0);
  const tz = useSharedValue(0);

  const modeSV = useSharedValue(0); // 0 calm, 1 erratic, 2 settle
  const nextSwitch = useSharedValue(0);
  const energy = useSharedValue(0.35);
  const phase = useSharedValue(0);

  useEffect(() => {
    modeSV.value = mode === "calm" ? 0 : mode === "erratic" ? 1 : 2;
    nextSwitch.value = 0; // pick a fresh direction right away
    energy.value = withTiming(
      mode === "erratic" ? 1 : mode === "calm" ? 0.35 : 0.55,
      { duration: 700, easing: Easing.inOut(Easing.quad) },
    );
  }, [mode]);

  useFrameCallback((info) => {
    const dt = Math.min((info.timeSincePreviousFrame ?? 16) / 1000, 0.05);
    const t = (info.timeSinceFirstFrame ?? 0) / 1000;
    const m = modeSV.value;

    if (m === 2) {
      // settle: ease each angle to the isometric pose, shortest way round
      const k = 1 - Math.exp(-dt * 3.5);
      rx.value += wrap(POSE_RX - rx.value) * k;
      ry.value += wrap(POSE_RY - ry.value) * k;
      rz.value += wrap(0 - rz.value) * k;
      vx.value = 0;
      vy.value = 0;
      vz.value = 0;
    } else {
      if (m === 0) {
        // calm: one slow, steady drift
        tx.value = 0.15;
        ty.value = 0.45;
        tz.value = 0.05;
      } else if (t >= nextSwitch.value) {
        // erratic: new random axis and speed, held for a short random while
        const ax = Math.random() * 2 - 1;
        const ay = Math.random() * 2 - 1;
        const az = Math.random() * 2 - 1;
        const len = Math.sqrt(ax * ax + ay * ay + az * az) || 1;
        const speed =
          (Math.random() < 0.3 ? 0.5 : 1) * (1.2 + Math.random() * 1.9);
        tx.value = (ax / len) * speed;
        ty.value = (ay / len) * speed;
        tz.value = (az / len) * speed;
        nextSwitch.value = t + 0.9 + Math.random() * 1.5;
      }
      const k = 1 - Math.exp(-dt * 2.5);
      vx.value += (tx.value - vx.value) * k;
      vy.value += (ty.value - vy.value) * k;
      vz.value += (tz.value - vz.value) * k;
      rx.value += vx.value * dt;
      ry.value += vy.value * dt;
      rz.value += vz.value * dt;
    }
    phase.value += dt * (0.8 + energy.value * 1.6);
  });

  // 8 corners, rotated and flattened to screen x,y (orthographic, so the
  // isometric pose is a true hexagon)
  const proj = useDerivedValue(() => {
    const ca = Math.cos(rx.value);
    const sa = Math.sin(rx.value);
    const cb = Math.cos(ry.value);
    const sb = Math.sin(ry.value);
    const cc = Math.cos(rz.value);
    const sc = Math.sin(rz.value);
    const out: number[] = [];
    for (let i = 0; i < 8; i++) {
      const x = i & 1 ? 1 : -1;
      const y = i & 2 ? 1 : -1;
      const z = i & 4 ? 1 : -1;
      const x1 = x * cc - y * sc;
      const y1 = x * sc + y * cc;
      const x2 = x1 * cb + z * sb;
      const z2 = -x1 * sb + z * cb;
      const y3 = y1 * ca - z2 * sa;
      out.push(c + x2 * s, c - y3 * s);
    }
    return out;
  });

  const edgesPath = useDerivedValue(() => {
    const p = proj.value;
    const path = Skia.Path.Make();
    for (let i = 0; i < EDGES.length; i++) {
      const a = EDGES[i][0];
      const b = EDGES[i][1];
      path.moveTo(p[a * 2], p[a * 2 + 1]);
      path.lineTo(p[b * 2], p[b * 2 + 1]);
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

  // glow breathes a little, and more when energy is up
  const glow = useDerivedValue(
    () => 0.55 + 0.45 * energy.value + 0.06 * Math.sin(phase.value * 2.1),
  );
  // halo hits harder than the wide rim glow: same breathing, more punch
  const haloOpacity = useDerivedValue(() => Math.min(1, glow.value * 1.35));
  const orbGlowOpacity = useDerivedValue(() => 0.35 + 0.35 * energy.value);
  const plasmaOpacity = useDerivedValue(() => 0.55 + 0.4 * energy.value);
  const rimOpacity = useDerivedValue(
    () => 0.35 + 0.35 * energy.value + 0.08 * Math.sin(phase.value * 3.1),
  );
  // the orb breathes, a little more when energy is up
  const orbR = useDerivedValue(
    () => r * (0.92 + 0.03 * Math.sin(phase.value * 2.3) + 0.02 * energy.value),
  );
  const orbClip = useMemo(() => {
    const path = Skia.Path.Make();
    path.addCircle(c, c, r * 0.94);
    return path;
  }, [c, r]);

  const b1 = useOrbit(phase, energy, c, r, 1.0, 0);
  const b2 = useOrbit(phase, energy, c, r, 0.8, 2.1);
  const b3 = useOrbit(phase, energy, c, r, 1.2, 4.2);
  // plasma blobs swirl closer in and faster than the surface bumps
  const p1 = useOrbit(phase, energy, c, r * 0.6, 1.7, 0.7);
  const p2 = useOrbit(phase, energy, c, r * 0.6, 2.3, 3.0);
  const p3 = useOrbit(phase, energy, c, r * 0.6, 1.3, 5.1);

  return (
    <Canvas style={{ width: size, height: size }}>
      {/* membranes: dark faces, olive-amber light creeping in from the edges */}
      <Path path={facesPath} color={COLORS.membrane} />
      <Path
        path={edgesPath}
        style="stroke"
        strokeWidth={size * 0.07}
        strokeJoin="round"
        strokeCap="round"
        color={COLORS.rim}
        opacity={glow}
      >
        <Blur blur={size * 0.035} />
      </Path>

      {/* orb: aura, liquid body, swirling plasma, rim light, gloss */}
      <Circle
        cx={c}
        cy={c}
        r={r * 1.7}
        color={COLORS.orbGlow}
        opacity={orbGlowOpacity}
      >
        <Blur blur={r * 0.7} />
      </Circle>

      {/* goo: blur the blobs, then crush the alpha so they merge like liquid */}
      <Group
        layer={
          <Paint>
            <Blur blur={r * 0.18} />
            <ColorMatrix
              matrix={[
                1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 30, -14,
              ]}
            />
          </Paint>
        }
      >
        <Circle cx={c} cy={c} r={orbR} color={COLORS.orbEdge} />
        <Circle cx={b1.cx} cy={b1.cy} r={r * 0.28} color={COLORS.orbEdge} />
        <Circle cx={b2.cx} cy={b2.cy} r={r * 0.24} color={COLORS.orbEdge} />
        <Circle cx={b3.cx} cy={b3.cy} r={r * 0.26} color={COLORS.orbEdge} />
      </Group>
      <Circle cx={c} cy={c} r={r * 0.96}>
        <RadialGradient
          c={vec(c - r * 0.25, c - r * 0.3)}
          r={r * 1.5}
          colors={[COLORS.orbMid, COLORS.orbEdge, COLORS.orbEdge]}
          positions={[0, 0.7, 1]}
        />
      </Circle>

      {/* plasma: bright blobs merging and splitting inside the body */}
      <Group clip={orbClip} opacity={plasmaOpacity}>
        <Group
          layer={
            <Paint>
              <Blur blur={r * 0.22} />
              <ColorMatrix
                matrix={[
                  1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 24, -9,
                ]}
              />
            </Paint>
          }
        >
          <Circle cx={p1.cx} cy={p1.cy} r={r * 0.34} color={COLORS.orbEnergy} />
          <Circle cx={p2.cx} cy={p2.cy} r={r * 0.28} color={COLORS.orbEnergy} />
          <Circle cx={p3.cx} cy={p3.cy} r={r * 0.3} color={COLORS.orbEnergy} />
        </Group>
      </Group>

      {/* rim light: the energy catching the edge of the stone */}
      <Circle
        cx={c}
        cy={c}
        r={r * 0.95}
        style="stroke"
        strokeWidth={r * 0.1}
        color={COLORS.orbEnergy}
        opacity={rimOpacity}
      >
        <Blur blur={r * 0.08} />
      </Circle>
      <Circle cx={c - r * 0.38} cy={c - r * 0.45} r={r * 0.3}>
        <RadialGradient
          c={vec(c - r * 0.38, c - r * 0.45)}
          r={r * 0.3}
          colors={["#FFFFFF66", "#FFFFFF00"]}
        />
      </Circle>

      {/* the wireframe on top of the orb, like the Figma: halo, then the sharp line */}
      <Path
        path={edgesPath}
        style="stroke"
        strokeWidth={size * 0.02}
        strokeJoin="round"
        strokeCap="round"
        color={COLORS.halo}
        opacity={haloOpacity}
      >
        <Blur blur={size * 0.012} />
      </Path>
      <Path
        path={edgesPath}
        style="stroke"
        strokeWidth={Math.max(1.25, size * 0.0055)}
        strokeJoin="round"
        strokeCap="round"
        color={COLORS.core}
      />
    </Canvas>
  );
}
