import { useEffect, useRef, useState } from "react";
import FurnLoader from "../components/FurnLoader";
import { getProjects } from "../services/projectService";
import { setPrefetchedProjects } from "../store/prefetchStore";
import { useAuth } from "../store/authStore";
import { CurrentDesignProvider } from "../store/currentDesignStore";
import { CurrentProjectProvider } from "../store/currentProjectStore";
import MainNavigator from "./MainNavigator";
import AuthNavigator from "./AuthNavigator";

const PREFETCH_CAP_MS = 6000;

export default function RootNavigator() {
  const { isLoggedIn, isLoading } = useAuth();
  const [bootReady, setBootReady] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const bootStarted = useRef(false);

  useEffect(() => {
    if (isLoading || bootStarted.current) return;
    bootStarted.current = true;

    if (!isLoggedIn) {
      setBootReady(true);
      return;
    }

    let timedOut = false;
    const cap = setTimeout(() => {
      timedOut = true;
      setBootReady(true);
    }, PREFETCH_CAP_MS);

    getProjects()
      .then((data) => {
        if (!timedOut) setPrefetchedProjects(data);
      })
      .catch(() => {}) // Home will fetch and show its own error card
      .finally(() => {
        clearTimeout(cap);
        setBootReady(true);
      });
  }, [isLoading, isLoggedIn]);

  if (!revealed) {
    return (
      <FurnLoader
        loaded={!isLoading && bootReady}
        onDone={() => setRevealed(true)}
      />
    );
  }

  return isLoggedIn ? (
    <CurrentDesignProvider>
      <CurrentProjectProvider>
        <MainNavigator />
      </CurrentProjectProvider>
    </CurrentDesignProvider>
  ) : (
    <AuthNavigator />
  );
}
