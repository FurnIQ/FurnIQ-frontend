import {
  getFurnitureTypes,
  FurnitureType,
} from "../services/furnitureTypeService";

// In-memory only: resets on app restart, so it can never go stale across sessions.
let cached: FurnitureType[] | null = null;
let inflight: Promise<FurnitureType[]> | null = null;

export function getCachedFurnitureTypes(): FurnitureType[] | null {
  return cached;
}

/**
 * Returns the cached list instantly if we have it. If a fetch is already
 * running (e.g. the Home prefetch), it joins that one instead of starting a
 * second request.
 */
export function loadFurnitureTypes(force = false): Promise<FurnitureType[]> {
  if (cached && !force) return Promise.resolve(cached);
  if (inflight) return inflight;

  inflight = getFurnitureTypes()
    .then((data) => {
      cached = data;
      return data;
    })
    .finally(() => {
      inflight = null;
    });

  return inflight;
}

/** Fire-and-forget warm-up. Failures are ignored: the screen retries itself. */
export function prefetchFurnitureTypes() {
  loadFurnitureTypes().catch(() => {});
}
