// store/workshopSettingsStore.tsx
//
// The user's workshop presets: where the workshop is, and the default rates the cost estimator
// starts from. They are PRESETS only: every one stays editable in the estimator.
//
// TODAY this is local (AsyncStorage, one record per user id), so it lives on one phone and
// disappears on reinstall. When Wale's settings endpoint ships (PATCH /users/me, shape TBD), only
// the two marked spots in this file change (load and persist); no screen needs to know.
//
// Mount <WorkshopSettingsProvider> inside the auth provider (it needs the logged-in user's id).
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  ReactNode,
} from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useAuth } from "./authStore";

export type DeliveryZone = "within" | "outside";

export type WorkshopSettings = {
  state: string | null; // canonical state name, used by the app AND the backend
  city: string | null; // informational only
  labourRate: number | null; // one rate (no flat/day)
  overheadPercent: number | null;
  profitMarginPercent: number | null;
  deliveryPrices: { within: number | null; outside: number | null };
  defaultZone: DeliveryZone;
};

export const EMPTY_SETTINGS: WorkshopSettings = {
  state: null,
  city: null,
  labourRate: null,
  overheadPercent: null,
  profitMarginPercent: null,
  deliveryPrices: { within: null, outside: null },
  defaultZone: "within",
};

export type SettingsPatch = Partial<
  Omit<WorkshopSettings, "deliveryPrices">
> & {
  deliveryPrices?: Partial<WorkshopSettings["deliveryPrices"]>;
};

type WorkshopSettingsContextType = {
  settings: WorkshopSettings;
  loaded: boolean; // false until the stored record has been read
  update: (patch: SettingsPatch) => Promise<void>;
};

const WorkshopSettingsContext = createContext<
  WorkshopSettingsContextType | undefined
>(undefined);

const storageKey = (userId: string) => `furniq:workshopSettings:${userId}`;

function merge(base: WorkshopSettings, patch: SettingsPatch): WorkshopSettings {
  return {
    ...base,
    ...patch,
    deliveryPrices: { ...base.deliveryPrices, ...(patch.deliveryPrices ?? {}) },
  };
}

export function WorkshopSettingsProvider({
  children,
}: {
  children: ReactNode;
}) {
  const { user } = useAuth();
  const userId = user?.id ?? null;

  const [settings, setSettings] = useState<WorkshopSettings>(EMPTY_SETTINGS);
  const [loaded, setLoaded] = useState(false);
  const current = useRef<WorkshopSettings>(EMPTY_SETTINGS); // latest value, safe across rapid updates

  // ---- LOAD (swap spot 1: read from the server, fall back to / cache in local) ----
  useEffect(() => {
    let cancelled = false;
    setLoaded(false);

    if (!userId) {
      current.current = EMPTY_SETTINGS;
      setSettings(EMPTY_SETTINGS);
      setLoaded(true);
      return;
    }

    (async () => {
      let next = EMPTY_SETTINGS;
      try {
        const raw = await AsyncStorage.getItem(storageKey(userId));
        if (raw) next = merge(EMPTY_SETTINGS, JSON.parse(raw));
      } catch {
        // unreadable record: start empty, never block the app on a preference
      }
      if (cancelled) return;
      current.current = next;
      setSettings(next);
      setLoaded(true);
    })();

    return () => {
      cancelled = true;
    };
  }, [userId]);

  const update = useCallback(
    async (patch: SettingsPatch) => {
      const next = merge(current.current, patch);
      current.current = next;
      setSettings(next);

      // ---- PERSIST (swap spot 2: also PATCH the server; keep this write as the local cache) ----
      if (!userId) return;
      try {
        await AsyncStorage.setItem(storageKey(userId), JSON.stringify(next));
      } catch {
        // the in-memory value is already updated; a failed cache write isn't worth an error screen
      }
    },
    [userId],
  );

  const value = useMemo(
    () => ({ settings, loaded, update }),
    [settings, loaded, update],
  );

  return (
    <WorkshopSettingsContext.Provider value={value}>
      {children}
    </WorkshopSettingsContext.Provider>
  );
}

export function useWorkshopSettings() {
  const context = useContext(WorkshopSettingsContext);
  if (!context) {
    throw new Error(
      "useWorkshopSettings must be used inside WorkshopSettingsProvider",
    );
  }
  return context;
}
