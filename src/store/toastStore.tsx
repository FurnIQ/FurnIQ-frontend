// store/toastStore.tsx
import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  ReactNode,
} from "react";
import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Toast, { ToastType } from "../components/Toast";
import { scale } from "../utils/responsive";
import { CREDIT_COSTS } from "../constants/credits";

// Credit costs live HERE, once. Call sites say show("designConfirmed") and never pass a number.
// If Wale changes a cost, change it in this one place (and in the real call's UI copy).
// creditsAdded has no fixed cost, so its caller passes { amount }.
const TOAST_AMOUNTS: Partial<Record<ToastType, number>> = {
  editApplied: CREDIT_COSTS.edit,
  imageGenerated: CREDIT_COSTS.generateImage,
  designConfirmed: CREDIT_COSTS.confirm,
  quoteGenerated: CREDIT_COSTS.estimate,
};

type ToastState = {
  visible: boolean;
  type: ToastType;
  amount?: number;
  duration?: number;
  showId: number; // bumps on every show(), so the same toast twice in a row replays
  label?: string;
};

type ShowOptions = { amount?: number; duration?: number; label?: string };

type ToastContextType = {
  show: (type: ToastType, options?: ShowOptions) => void;
  hide: () => void;
};

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export function ToastProvider({ children }: { children: ReactNode }) {
  const insets = useSafeAreaInsets();
  const [state, setState] = useState<ToastState>({
    visible: false,
    type: "editUndone",
    showId: 0,
  });

  const show = useCallback((type: ToastType, options?: ShowOptions) => {
    setState((prev) => ({
      visible: true,
      type,
      amount: options?.amount ?? TOAST_AMOUNTS[type],
      duration: options?.duration,
      showId: prev.showId + 1,
      label: options?.label,
    }));
  }, []);

  const hide = useCallback(() => {
    setState((prev) => ({ ...prev, visible: false }));
  }, []);

  const value = useMemo(() => ({ show, hide }), [show, hide]);

  return (
    <ToastContext.Provider value={value}>
      <View style={{ flex: 1 }}>
        {children}
        <Toast
          visible={state.visible}
          type={state.type}
          amount={state.amount}
          duration={state.duration}
          showId={state.showId}
          topOffset={insets.top + scale(8)}
          onDismiss={hide}
          label={state.label}
        />
      </View>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) throw new Error("useToast must be used inside ToastProvider");
  return context;
}
