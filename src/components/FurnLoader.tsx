import { useEffect, useRef } from "react";
import {
  Animated,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import {
  RiveView,
  Fit,
  useRiveFile,
  useViewModelInstance,
  useRiveBoolean,
} from "@rive-app/react-native";
import { scale } from "../utils/responsive";
import { COLORS } from "../theme";

// Timings from the .riv (60fps): build = 135 frames, resolve = 60 frames
const BUILD_LOOP_MS = 2250;
const RESOLVE_MS = 1000;
const HOLD_MS = 150; // beat on the settled wordmark before fading
const FADE_MS = 250;
const BACKDROP = {
  opaque: COLORS.brand.surface.light[50],
  translucent: `${COLORS.brand.surface.light[50]}EB`, // 92%
};

type Props = {
  /** Flip to true when the screen's data has finished loading */
  loaded: boolean;
  /** Called once the loader has resolved and faded out: swap in the content here */
  onDone?: () => void;
  riveStyle?: StyleProp<ViewStyle>; // optional override
  backdrop?: "opaque" | "translucent";
};

export default function FurnLoader({
  loaded,
  onDone,
  riveStyle,
  backdrop = "opaque",
}: Props) {
  const { riveFile } = useRiveFile(require("../../assets/furniq-loader.riv"));
  const { instance } = useViewModelInstance(riveFile, { async: true });
  const { setValue: setLoaded } = useRiveBoolean("loaded", instance);

  const opacity = useRef(new Animated.Value(1)).current;
  const startedAt = useRef<number | null>(null); // when the build loop began playing
  const doneRef = useRef(onDone);
  doneRef.current = onDone;

  // Tell Rive the load finished
  useEffect(() => {
    if (loaded && instance) setLoaded(true);
  }, [loaded, instance, setLoaded]);

  useEffect(() => {
    if (instance && startedAt.current === null) startedAt.current = Date.now();
  }, [instance]);

  // Work out when resolve will have finished, then fade out and hand over.
  // Estimate: Rive finishes the current build loop first (exit time 100%),
  // then plays resolve (1s).
  useEffect(() => {
    if (!loaded || !instance || startedAt.current === null) return;

    const elapsed = Date.now() - startedAt.current;
    const intoLoop = elapsed % BUILD_LOOP_MS;
    const untilBuildEnds = BUILD_LOOP_MS - intoLoop;
    const wait = untilBuildEnds + RESOLVE_MS + HOLD_MS;

    const timer = setTimeout(() => {
      Animated.timing(opacity, {
        toValue: 0,
        duration: FADE_MS,
        useNativeDriver: true,
      }).start(() => doneRef.current?.());
    }, wait);

    return () => clearTimeout(timer);
  }, [loaded, instance, opacity]);

  return (
    <Animated.View
      pointerEvents="auto"
      style={[
        styles.container,
        { backgroundColor: BACKDROP[backdrop] },
        { opacity },
      ]}
    >
      {riveFile && instance && (
        <View>
          <RiveView
            file={riveFile}
            dataBind={instance}
            fit={Fit.Contain}
            autoPlay
            style={[styles.rive, riveStyle]}
          />
        </View>
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  // Full-screen overlay, loader dead centre
  container: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: "center",
    justifyContent: "center",
  },
  rive: {
    width: scale(200),
    height: scale(200),
  },
});

/*
Usage:

const [ready, setReady] = useState(false);   // content swap
const { data } = useProjects();

{!ready && (
  <FurnLoader loaded={!!data} onDone={() => setReady(true)} />
)}
{ready && <Content />}   // fade this in yourself

Note: Date.now() at first layout is an estimate of where the loop is. If it
ever clips resolve, the exact fix is a `done` boolean that Rive sets at the
end of resolve, which the app listens to instead of the timer.
*/
