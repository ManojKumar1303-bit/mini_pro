import { createContext, useCallback, useContext, useMemo, useState } from "react";

interface UIContextValue {
  authOpen: boolean;
  openAuth: () => void;
  closeAuth: () => void;
}

const UIContext = createContext<UIContextValue | null>(null);

export function UIProvider({ children }: { children: React.ReactNode }) {
  const [authOpen, setAuthOpen] = useState(false);

  const openAuth = useCallback(() => setAuthOpen(true), []);
  const closeAuth = useCallback(() => setAuthOpen(false), []);

  const value = useMemo(() => ({ authOpen, openAuth, closeAuth }), [authOpen, openAuth, closeAuth]);

  return <UIContext.Provider value={value}>{children}</UIContext.Provider>;
}

export function useUI() {
  const ctx = useContext(UIContext);
  if (!ctx) throw new Error("useUI must be used within UIProvider");
  return ctx;
}
