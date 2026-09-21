import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import type { Connector } from "./types";
import { seedConnectors } from "./demo";

interface AewState {
  connectors: Connector[];
  demoMode: boolean;
  setDemoMode: (v: boolean) => void;
  upsertConnector: (c: Connector) => void;
  getConnector: (key: string) => Connector | undefined;
  updateConnector: (key: string, patch: Partial<Connector>) => void;
}

const AewContext = createContext<AewState | null>(null);

export function AewProvider({ children }: { children: ReactNode }) {
  const [connectors, setConnectors] = useState<Connector[]>(seedConnectors);
  const [demoMode, setDemoMode] = useState(true);

  const value = useMemo<AewState>(
    () => ({
      connectors,
      demoMode,
      setDemoMode,
      upsertConnector: (c) =>
        setConnectors((prev) => {
          const idx = prev.findIndex((p) => p.key === c.key);
          if (idx === -1) return [c, ...prev];
          const next = [...prev];
          next[idx] = c;
          return next;
        }),
      getConnector: (key) => connectors.find((c) => c.key === key),
      updateConnector: (key, patch) =>
        setConnectors((prev) => prev.map((c) => (c.key === key ? { ...c, ...patch } : c))),
    }),
    [connectors, demoMode],
  );

  return <AewContext.Provider value={value}>{children}</AewContext.Provider>;
}

export function useAew() {
  const ctx = useContext(AewContext);
  if (!ctx) throw new Error("useAew must be used inside AewProvider");
  return ctx;
}
