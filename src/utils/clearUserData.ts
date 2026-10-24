// utils/clearUserData.ts
//
// Removes the per-user data this app keeps on the phone. Call it when an account is deleted,
// BEFORE logging out (logout clears the token and the stored user). The storage keys must match
// the ones in store/workshopSettingsStore.tsx and utils/lastEstimateStorage.ts.
// Never throws: a failed cleanup must not block logging out.
import AsyncStorage from "@react-native-async-storage/async-storage";

export async function clearLocalUserData(userId: string) {
  try {
    await AsyncStorage.multiRemove([
      `furniq:workshopSettings:${userId}`,
      `furniq:lastEstimate:${userId}`,
    ]);
  } catch {
    // ignore
  }
}
