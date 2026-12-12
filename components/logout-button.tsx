"use client";

import { useAuthActions } from "@/context/AuthContext";
import { usePreferences } from "@/context/PreferencesContext";
import { useRouter } from "next/navigation";

export function LogoutButton() {
  const router = useRouter();
  const { t } = usePreferences();
  const { setAuthUser } = useAuthActions();

  const logout = async () => {
    await fetch("/api/auth/logout", {
      method: "POST",
      credentials: "same-origin",
    });
    setAuthUser(null);
    router.replace("/auth/login");
    router.refresh();
  };

  return (
    <button
      className="app-button secondary"
      onClick={logout}
    >
      {t("Sign out")}
    </button>
  );
}
