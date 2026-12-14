import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { api } from "../data";
import type { AuthUser } from "../data/backend";
import type { Profile } from "../lib/types";

interface AuthState {
  user: AuthUser | null;
  profile: Profile | null;
  loading: boolean;
  refreshProfile: () => Promise<void>;
}

const Ctx = createContext<AuthState>({ user: null, profile: null, loading: true, refreshProfile: async () => {} });

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  const loadProfile = useCallback(async (u: AuthUser | null) => {
    if (!u) return setProfile(null);
    // A new sign-up writes its profile just after auth fires; retry briefly.
    for (let i = 0; i < 4; i++) {
      const p = await api.getProfile(u.uid).catch(() => null);
      if (p) return setProfile(p);
      await new Promise((r) => setTimeout(r, 400));
    }
    setProfile(null);
  }, []);

  useEffect(
    () =>
      api.onAuth(async (u) => {
        setUser(u);
        await loadProfile(u);
        setLoading(false);
      }),
    [loadProfile],
  );

  return (
    <Ctx.Provider value={{ user, profile, loading, refreshProfile: () => loadProfile(user) }}>
      {children}
    </Ctx.Provider>
  );
}

export const useAuth = () => useContext(Ctx);
