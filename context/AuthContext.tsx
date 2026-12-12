"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import Loading3D from "@/components/visual/Loading3D";

export type AuthUser = {
  id: string;
  email: string;
  full_name: string;
  role: string;
  is_demo?: boolean;
  points: number;
  avatar_url?: string;
  user_metadata?: { full_name?: string; phone?: string };
};

type AuthActions = {
  refreshUser: () => Promise<AuthUser | null>;
  setAuthUser: (next: AuthUser | null) => void;
};

export const AuthContext = createContext<AuthUser | null>(null);
const AuthActionsContext = createContext<AuthActions>({
  refreshUser: async () => null,
  setAuthUser: () => {},
});

async function loadSessionUser(): Promise<{
  ok: boolean;
  cleared?: boolean;
  user: AuthUser | null;
}> {
  try {
    const res = await fetch("/api/auth/me", {
      cache: "no-store",
      credentials: "same-origin",
    });
    if (!res.ok) {
      if (res.status === 401 || res.status === 403) {
        return { ok: true, cleared: true, user: null };
      }
      return { ok: false, user: null };
    }
    const data = await res.json();
    if (data.user) {
      return {
        ok: true,
        user: {
          ...data.user,
          points: data.profile?.points ?? 0,
          avatar_url: data.profile?.avatar_url ?? undefined,
          user_metadata: {
            full_name: data.profile?.display_name || data.user.full_name,
          },
        },
      };
    }
    return { ok: true, user: null };
  } catch {
    return { ok: false, user: null };
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async (): Promise<AuthUser | null> => {
    const result = await loadSessionUser();
    if (result.ok) {
      setUser(result.user);
    }
    setLoading(false);
    return result.user;
  }, []);

  useEffect(() => {
    let active = true;
    const sync = async () => {
      const result = await loadSessionUser();
      if (!active) return;
      if (result.ok) {
        setUser(result.user);
      }
      setLoading(false);
    };

    void sync();
    const onRefresh = () => {
      void sync();
    };
    window.addEventListener("w2w:refresh-user", onRefresh);
    const interval = setInterval(() => {
      if (!document.hidden) void sync();
    }, 120_000);
    return () => {
      active = false;
      clearInterval(interval);
      window.removeEventListener("w2w:refresh-user", onRefresh);
    };
  }, []);

  const actions = useMemo<AuthActions>(
    () => ({
      refreshUser,
      setAuthUser: setUser,
    }),
    [refreshUser]
  );

  return (
    <AuthActionsContext.Provider value={actions}>
      <AuthContext.Provider value={user}>
        {loading ? (
          <Loading3D label="Loading your community…" />
        ) : (
          children
        )}
      </AuthContext.Provider>
    </AuthActionsContext.Provider>
  );
}

export const useAuth = (): AuthUser | null => useContext(AuthContext);
export const useAuthActions = (): AuthActions => useContext(AuthActionsContext);
