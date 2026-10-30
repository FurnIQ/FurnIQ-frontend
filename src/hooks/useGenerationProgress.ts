// hooks/useGenerationProgress.ts
import {
  Easing,
  useFrameCallback,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

// Honest estimate, not a measurement: we never know how long generation takes,
// so the bar crawls along a curve that keeps slowing down (never reaches 100% by
// itself), jumps its floor when a real stage lands, and only completes when the
// work actually finishes.
//
//   0.85 * t / (t + 12):  ~17% at 3s, ~40% at 10s, ~47% at 15s, ~61% at 30s
const CEILING = 0.85;
const HALF_LIFE_S = 12;

export function useGenerationProgress() {
  const bar = useSharedValue(0); // 0..1, read this in an animated style
  const elapsed = useSharedValue(0);
  const floor = useSharedValue(0);
  const state = useSharedValue(0); // 0 running, 1 finishing, 2 halted

  useFrameCallback((info) => {
    if (state.value !== 0) return;
    const dt = Math.min((info.timeSincePreviousFrame ?? 16) / 1000, 0.05);
    elapsed.value += dt;
    const estimate = (CEILING * elapsed.value) / (elapsed.value + HALF_LIFE_S);
    const target = Math.max(estimate, floor.value);
    if (target > bar.value) {
      // ease toward the target so a floor jump glides instead of snapping
      bar.value += (target - bar.value) * (1 - Math.exp(-dt * 4));
    }
  });

  /** A real stage landed: the bar may never sit below this */
  const lift = (value: number) => {
    floor.value = Math.max(floor.value, value);
  };
  /** Work failed: freeze the bar where it is */
  const halt = () => {
    state.value = 2;
  };
  /** Retry: carry on from where it froze */
  const resume = () => {
    state.value = 0;
  };
  /** Work finished: sprint to 100% */
  const finish = (ms = 450) => {
    state.value = 1;
    bar.value = withTiming(1, {
      duration: ms,
      easing: Easing.out(Easing.cubic),
    });
  };

  return { bar, lift, halt, resume, finish };
}
