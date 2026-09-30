// store/currentDesignStore.tsx
import { createContext, useContext, useState, ReactNode } from "react";
import { Design } from "../types/design";

type CurrentDesignContextType = {
  design: Design | null;
  clientName: string | null;
  material: string | null;
  setDesign: (design: Design, clientName: string, material: string) => void;
  clearDesign: () => void;
};

const CurrentDesignContext = createContext<
  CurrentDesignContextType | undefined
>(undefined);

export function CurrentDesignProvider({ children }: { children: ReactNode }) {
  const [design, setDesignState] = useState<Design | null>(null);
  const [clientName, setClientName] = useState<string | null>(null);
  const [material, setMaterial] = useState<string | null>(null);

  const setDesign = (
    newDesign: Design,
    newClientName: string,
    newMaterial: string,
  ) => {
    setDesignState(newDesign);
    setClientName(newClientName);
    setMaterial(newMaterial);
  };

  const clearDesign = () => {
    setDesignState(null);
    setClientName(null);
    setMaterial(null);
  };

  return (
    <CurrentDesignContext.Provider
      value={{ design, clientName, material, setDesign, clearDesign }}
    >
      {children}
    </CurrentDesignContext.Provider>
  );
}

export function useCurrentDesign() {
  const context = useContext(CurrentDesignContext);
  if (!context)
    throw new Error(
      "useCurrentDesign must be used inside CurrentDesignProvider",
    );
  return context;
}
