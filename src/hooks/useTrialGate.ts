// hooks/useTrialGate.ts
import { useEffect, useState } from "react";
import { AppState } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

// Set this right before you build the preview. Lagos is UTC+1 all year.
const EXPIRES_AT = new Date("2026-11-05T23:59:59+01:00").getTime();

const KEY = "trial:lastSeen";

export type TrialState = "checking" | "ok" | "expired";

async function check(): Promise<"ok" | "expired"> {
  let lastSeen = 0;
  try {
    lastSeen = Number(await AsyncStorage.getItem(KEY)) || 0;
  } catch {}

  // the clock can only move forward: setting the phone's date back gains nothing
  const now = Math.max(Date.now(), lastSeen);
  try {
    await AsyncStorage.setItem(KEY, String(now));
  } catch {}

  return now > EXPIRES_AT ? "expired" : "ok";
}

export function useTrialGate(): TrialState {
  const [state, setState] = useState<TrialState>("checking");

  useEffect(() => {
    // once expired, it stays expired
    const run = () =>
      check().then((next) =>
        setState((prev) => (prev === "expired" ? prev : next)),
      );

    run();
    // an app left open for days still expires: re-check whenever it comes back
    const sub = AppState.addEventListener("change", (s) => {
      if (s === "active") run();
    });
    return () => sub.remove();
  }, []);

  return state;
}
