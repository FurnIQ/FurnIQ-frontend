// store/currentProjectStore.tsx
import { createContext, useContext, useState, ReactNode } from "react";

type CurrentProjectDraft = {
  clientName: string | null;
  name: string | null;
  category: string | null;
  furnitureType: string | null;
  material: string | null;
};

type CurrentProjectContextType = {
  draft: CurrentProjectDraft;
  setClientInfo: (clientName: string, name: string) => void;
  setCategory: (category: string) => void;
  setFurnitureType: (furnitureType: string) => void;
  setMaterial: (material: string) => void;
  resetDraft: () => void;
};

const initialDraft: CurrentProjectDraft = {
  clientName: null,
  name: null,
  category: null,
  furnitureType: null,
  material: null,
};

const CurrentProjectContext = createContext<CurrentProjectContextType | undefined>(undefined);

export function CurrentProjectProvider({ children }: { children: ReactNode }) {
  const [draft, setDraft] = useState<CurrentProjectDraft>(initialDraft);

  const setClientInfo = (clientName: string, name: string) => {
    setDraft(prev => ({ ...prev, clientName, name }));
  };

  const setCategory = (category: string) => {
    setDraft(prev => ({ ...prev, category }));
  };

  const setFurnitureType = (furnitureType: string) => {
    setDraft(prev => ({ ...prev, furnitureType }));
  };

  const setMaterial = (material: string) => {
    setDraft(prev => ({ ...prev, material }));
  };

  const resetDraft = () => {
    setDraft(initialDraft);
  };

  return (
    <CurrentProjectContext.Provider
      value={{ draft, setClientInfo, setCategory, setFurnitureType, setMaterial, resetDraft }}
    >
      {children}
    </CurrentProjectContext.Provider>
  );
}

export function useCurrentProject() {
  const context = useContext(CurrentProjectContext);
  if (!context) throw new Error("useCurrentProject must be used inside CurrentProjectProvider");
  return context;
}