import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import {
  User,
  authenticate,
  getCurrentUser,
  logout as storageLogout,
  registerUser,
  seedIfEmpty,
} from "@/lib/storage";

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<{ error?: string }>;
  register: (name: string, email: string, password: string) => Promise<{ error?: string }>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    seedIfEmpty();
    setUser(getCurrentUser());
    setLoading(false);
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const res = authenticate({ email, password });
    if ("error" in res) return { error: res.error };
    setUser(res.user);
    return {};
  }, []);

  const register = useCallback(async (name: string, email: string, password: string) => {
    const res = registerUser({ name, email, password });
    if ("error" in res) return { error: res.error };
    setUser(res.user);
    return {};
  }, []);

  const logout = useCallback(() => {
    storageLogout();
    setUser(null);
  }, []);

  const value = useMemo(() => ({ user, loading, login, register, logout }), [user, loading, login, register, logout]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
