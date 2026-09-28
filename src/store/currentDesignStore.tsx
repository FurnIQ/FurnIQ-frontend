// store/currentDesignStore.tsx
import { createContext, useContext, useState, ReactNode } from "react";
import { Design } from "../types/design";

type CurrentDesignContextType = {
  design: Design | null;
  setDesign: (design: Design) => void;
  clearDesign: () => void;
};

const CurrentDesignContext = createContext<CurrentDesignContextType | undefined>(undefined);

export function CurrentDesignProvider({ children }: { children: ReactNode }) {
  const [design, setDesignState] = useState<Design | null>(null);

  const setDesign = (newDesign: Design) => setDesignState(newDesign);
  const clearDesign = () => setDesignState(null);

  return (
    <CurrentDesignContext.Provider value={{ design, setDesign, clearDesign }}>
      {children}
    </CurrentDesignContext.Provider>
  );
}

export function useCurrentDesign() {
  const context = useContext(CurrentDesignContext);
  if (!context) throw new Error("useCurrentDesign must be used inside CurrentDesignProvider");
  return context;
}