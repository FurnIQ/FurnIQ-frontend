// utils/lastEstimateStorage.ts
//
// "Last job" values used to prefill the cost estimator. Local only: the estimate response
// doesn't return the percentages or material prices, so the server can't supply them.
// Scoped per user id so a shared phone doesn't leak one user's prices into another's.
// Storage failures are swallowed on purpose; prefill is a convenience and must never
// break the estimator.
//
// Prefill order once settings exist: settings first, then this, then empty.
import AsyncStorage from "@react-native-async-storage/async-storage";

export type LastEstimate = {
  deliveryCost: number | null;
  overheadPercent: number | null;
  profitMarginPercent: number | null;
  materialPrices: Record<string, number>; // price per board, by material name
};

const storageKey = (userId: string) => `furniq:lastEstimate:${userId}`;

export async function loadLastEstimate(
  userId: string,
): Promise<LastEstimate | null> {
  try {
    const raw = await AsyncStorage.getItem(storageKey(userId));
    return raw ? (JSON.parse(raw) as LastEstimate) : null;
  } catch {
    return null;
  }
}

export async function saveLastEstimate(userId: string, data: LastEstimate) {
  try {
    // merge prices so a Plywood job doesn't wipe the MDF price from an earlier one
    const previous = await loadLastEstimate(userId);
    const merged: LastEstimate = {
      ...data,
      materialPrices: {
        ...(previous?.materialPrices ?? {}),
        ...data.materialPrices,
      },
    };
    await AsyncStorage.setItem(storageKey(userId), JSON.stringify(merged));
  } catch {
    // ignore
  }
}
