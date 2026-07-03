"use client";
import { createContext, useContext, useState, useEffect } from "react";
import { api } from "@/lib/api";
import type { User } from "@/lib/api";

interface AuthCtx {
  token: string | null;
  user: User | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  loading: boolean;
}

const Ctx = createContext<AuthCtx>({} as AuthCtx);
export const useAuth = () => useContext(Ctx);

export default function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const t = localStorage.getItem("token");
    if (t) {
      setToken(t);
      api.auth.me().then(setUser).catch(() => { localStorage.removeItem("token"); setToken(null); }).finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  async function login(email: string, password: string) {
    const data = await api.auth.login({ email, password });
    localStorage.setItem("token", data.token);
    setToken(data.token);
    setUser(data.user);
  }
  function logout() {
    localStorage.removeItem("token");
    setToken(null);
    setUser(null);
  }

  return <Ctx.Provider value={{ token, user, login, logout, loading }}>{children}</Ctx.Provider>;
}
