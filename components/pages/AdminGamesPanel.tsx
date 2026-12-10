"use client";

import { useCallback, useEffect, useState } from "react";
import { Gamepad2, RefreshCw } from "lucide-react";
import toast from "react-hot-toast";
import { quizGames } from "@/lib/quiz-content";
import { usePreferences } from "@/context/PreferencesContext";

type AdminSetting = { id: string; key: string; value: boolean };

function gameKey(gameId: string): string {
  return `quiz_${gameId}_enabled`;
}

export default function AdminGamesPanel({ onSaved }: { onSaved?: () => void }) {
  const { t } = usePreferences();
  const [settings, setSettings] = useState<AdminSetting[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyGame, setBusyGame] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/admin?resource=settings&limit=100", { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not load games.");
      const items = Array.isArray(data.items) ? data.items : [];
      setSettings(items);
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : t("Connection error. Please try again."));
    } finally {
      setLoading(false);
    }
  }, [t]);

  useEffect(() => {
    // Async data fetch; state changes occur after awaits / in cleanup, not in a render cascade.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, [load]);

  const refresh = () => { setLoading(true); void load(); };

  const toggle = async (gameId: string, currentlyEnabled: boolean) => {
    if (busyGame) return;
    const key = gameKey(gameId);
    const existing = settings.find((setting) => setting.key === key);
    setBusyGame(gameId);
    try {
      const res = await fetch("/api/admin", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Idempotency-Key": crypto.randomUUID() },
        body: JSON.stringify({
          action: existing ? "update" : "create",
          resource: "settings",
          id: existing?.id,
          data: { key, value: !currentlyEnabled },
          reason: `Admin toggled game visibility: ${gameId}`,
        }),
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.error || t("Connection error. Please try again."));
      await load();
      onSaved?.();
      window.dispatchEvent(new Event("w2w:refresh-user"));
      toast.success(t("Changes saved."));
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : t("Connection error. Please try again."));
    } finally {
      setBusyGame(null);
    }
  };

  return (
    <section className="admin-games-panel ops-surface" aria-label={t("Games")}>
      <div className="admin-games-heading">
        <span className="admin-games-icon"><Gamepad2 size={19} /></span>
        <div>
          <h2>{t("Games")}</h2>
          <p>{t("Choose which games are visible to members. Hidden games can still not start.")}</p>
        </div>
        <button type="button" className="ops-refresh" onClick={refresh} disabled={loading || !!busyGame} aria-label={t("Refresh data")}>
          <RefreshCw size={15} />
        </button>
      </div>

      <div className="admin-games-list">
        {quizGames.map((game) => {
          const key = gameKey(game.id);
          const setting = settings.find((item) => item.key === key);
          const enabled = setting?.value !== false;
          const title = t(game.title.en, game.title.my);
          const description = t(game.tagline.en, game.tagline.my);
          return (
            <div className="admin-game-row" key={game.id}>
              <div className="admin-game-copy">
                <strong>{title}</strong>
                <p>{description}</p>
                <small>{enabled ? t("Enabled") : t("Disabled")}</small>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={enabled}
                aria-label={`${title} · ${enabled ? t("Enabled") : t("Disabled")}`}
                className={`admin-game-switch ${enabled ? "is-on" : ""}`}
                disabled={loading || busyGame !== null}
                onClick={() => void toggle(game.id, enabled)}
              >
                <span />
                {busyGame === game.id ? t("Saving…") : enabled ? t("Shown") : t("Hidden")}
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
}
