// hooks/useDeliverableDownload.ts
//
// Runs the download sequence for the Deliverables screen:
//
//   tap -> light haptic, flight starts, download starts (in parallel)
//   flight leaves the top edge -> "<label> download started" toast
//   flight done AND download done -> showDone (the dim + check overlay)
//   overlay finished -> everything unlocks
//
// The download starts at the tap, not after the flight, so a fast download never flashes
// the check before the toast. A failed download cancels the sequence and sets `failed`.
import { useCallback, useRef, useState } from "react";
import * as Haptics from "expo-haptics";
import { useToast } from "../store/toastStore";
import type { FlightOrigin } from "../components/deliverables/DownloadFlight";

export function useDeliverableDownload() {
  const { show } = useToast();

  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [flightOrigin, setFlightOrigin] = useState<FlightOrigin | null>(null);
  const [showDone, setShowDone] = useState(false);
  const [failed, setFailed] = useState(false);

  // refs, so the callbacks below never read stale values
  const flightDone = useRef(false);
  const downloadDone = useRef(false);
  const aborted = useRef(false);
  const label = useRef("");

  const maybeShowDone = () => {
    if (flightDone.current && downloadDone.current && !aborted.current) {
      setShowDone(true);
    }
  };

  const start = useCallback(
    (
      key: string,
      origin: FlightOrigin,
      toastLabel: string,
      run: () => Promise<unknown>,
    ) => {
      if (busyKey) return;

      flightDone.current = false;
      downloadDone.current = false;
      aborted.current = false;
      label.current = toastLabel;

      setFailed(false);
      setBusyKey(key);
      setFlightOrigin(origin);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

      run()
        .then(() => {
          downloadDone.current = true;
          maybeShowDone();
        })
        .catch(() => {
          aborted.current = true;
          setFlightOrigin(null);
          setBusyKey(null);
          setFailed(true);
        });
    },
    [busyKey],
  );

  const onFlightArrived = useCallback(() => {
    setFlightOrigin(null);
    if (aborted.current) return;
    flightDone.current = true;
    show("downloadStarted", { label: `${label.current} download started` });
    maybeShowDone();
  }, [show]);

  const onDoneFinished = useCallback(() => {
    setShowDone(false);
    setBusyKey(null);
  }, []);

  const clearFailed = useCallback(() => setFailed(false), []);

  return {
    busyKey,
    flightOrigin,
    showDone,
    failed,
    clearFailed,
    start,
    onFlightArrived,
    onDoneFinished,
  };
}
