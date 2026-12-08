"use client";

import { usePreferences } from "@/context/PreferencesContext";
import { useRouter } from "next/navigation";

export function LogoutButton() {
  const router = useRouter();
  const { t } = usePreferences();

  const logout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/auth/login");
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
