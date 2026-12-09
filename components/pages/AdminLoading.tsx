"use client";

import { usePreferences } from "@/context/PreferencesContext";
import Loading3D from "@/components/visual/Loading3D";

export default function AdminLoading({ label }: { label?: string }) {
  const { t } = usePreferences();
  return (
    <div className="admin-loading" role="status" aria-live="polite" aria-label={label || t("Loading…")}>
      <div className="admin-loading-hero">
        <Loading3D compact />
        <div>
          <strong>{t("Loading…")}</strong>
          <p>{label || t("Loading admin workspace")}</p>
        </div>
      </div>
      <div className="admin-loading-metrics" aria-hidden="true">
        {Array.from({ length: 4 }).map((_, index) => (
          <span key={index} className="admin-loading-shimmer" />
        ))}
      </div>
      <div className="admin-loading-table" aria-hidden="true">
        {Array.from({ length: 5 }).map((_, index) => (
          <span key={index} className="admin-loading-shimmer admin-loading-row" style={{ animationDelay: `${index * 80}ms` }} />
        ))}
      </div>
    </div>
  );
}
