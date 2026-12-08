"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from "react";
import { Triangle } from "react-loader-spinner";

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

export const AuthContext = createContext<AuthUser | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const fetchUser = async () => {
      try {
        const res = await fetch("/api/auth/me", { cache: "no-store" });
        if (!active) return;
        // A 429 from the host's edge limit (or any transient error) must not sign
        // the member out — /api/auth/me answers 200 with user:null when signed out.
        if (!res.ok) return;
        const data = await res.json();
        if (!active) return;
        if (data.user) {
          setUser({
            ...data.user,
            points: data.profile?.points ?? 0,
            avatar_url: data.profile?.avatar_url ?? undefined,
            user_metadata: {
              full_name: data.profile?.display_name || data.user.full_name,
            },
          });
        } else {
          setUser(null);
        }
      } catch {
        // Offline or malformed response: keep the existing session.
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchUser();
    window.addEventListener("w2w:refresh-user", fetchUser);
    const interval = setInterval(() => { if (!document.hidden) void fetchUser(); }, 120_000);
    return () => {
      active = false;
      clearInterval(interval);
      window.removeEventListener("w2w:refresh-user", fetchUser);
    };
  }, []);

  return (
    <AuthContext.Provider value={user}>
      {loading ? (
        <div className="flex items-center justify-center min-h-screen">
          <Triangle
            visible={true}
            height="90"
            width="90"
            color="#4fa94d"
            ariaLabel="triangle-loading"
            wrapperStyle={{}}
            wrapperClass=""
          />
        </div>
      ) : (
        children
      )}
    </AuthContext.Provider>
  );
}

export const useAuth = (): AuthUser | null => useContext(AuthContext);
