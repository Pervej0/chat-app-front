"use client";

import { createContext, useContext, useState, useCallback, type ReactNode } from "react";
import { type TabKey } from "@/lib/dashboard/constants";

interface TabContextType {
  tab: TabKey;
  setTab: (tab: TabKey) => void;
}

const TabContext = createContext<TabContextType | undefined>(undefined);

export function TabProvider({ children }: { children: ReactNode }) {
  const [tab, setTab] = useState<TabKey>("all");

  return (
    <TabContext.Provider value={{ tab, setTab }}>
      {children}
    </TabContext.Provider>
  );
}

export function useTab() {
  const context = useContext(TabContext);
  if (context === undefined) {
    throw new Error("useTab must be used within a TabProvider");
  }
  return context;
}
