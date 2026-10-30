import { useSyncExternalStore } from "react";

// Counter, not a boolean: two overlapping calls shouldn't hide the loader early.
let count = 0;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
};

export const loader = {
  show() {
    count += 1;
    emit();
  },
  hide() {
    count = Math.max(0, count - 1);
    emit();
  },
};

/**
 * Wrap any async call. Shows the loader while it runs, hides it when it
 * settles (success or error). Errors still throw, so your try/catch works.
 *
 *   await withLoader(() => deleteProject(id));
 */
export async function withLoader<T>(task: () => Promise<T>): Promise<T> {
  loader.show();
  try {
    return await task();
  } finally {
    loader.hide();
  }
}

export function useLoaderActive() {
  return useSyncExternalStore(
    subscribe,
    () => count > 0,
    () => false,
  );
}
