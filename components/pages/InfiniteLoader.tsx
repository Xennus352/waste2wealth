"use client";
import { useEffect, useRef } from "react";
import { usePreferences } from "@/context/PreferencesContext";
import Loading3D from "@/components/visual/Loading3D";

export default function InfiniteLoader({
  loading,
  error,
  hasMore,
  onLoadMore,
  rootMargin = 200,
  triggerKey = 0,
  premium = false,
}: {
  loading: boolean;
  error: boolean;
  hasMore: boolean;
  onLoadMore: () => void;
  rootMargin?: number;
  triggerKey?: number;
  premium?: boolean;
}) {
  const marker = useRef<HTMLDivElement>(null);
  const { t } = usePreferences();
  useEffect(() => {
    const element = marker.current;
    if (!element || loading || error || !hasMore) return;
    const observer = new IntersectionObserver(
      entries => { if (entries[0].isIntersecting) onLoadMore(); },
      { rootMargin: `${rootMargin}px` },
    );
    observer.observe(element);
    // Keep loading if the marker stays inside the extended margin after a batch.
    if (element.getBoundingClientRect().top < window.innerHeight + rootMargin) onLoadMore();
    return () => observer.disconnect();
  }, [loading, error, hasMore, onLoadMore, rootMargin, triggerKey]);
  return (
    <div
      ref={marker}
      className={`infinite-loader ${premium ? "is-premium" : ""}`}
      aria-live="polite"
    >
      {premium && <span className="infinite-loader-track" aria-hidden="true"><i /></span>}
      {loading ? (
        <span>
          <Loading3D compact />
          {t("Loading…")}
        </span>
      ) : error ? (
        <button className="app-button secondary" onClick={onLoadMore}>{t("Try again")}</button>
      ) : hasMore ? (
        <button className="app-button secondary" onClick={onLoadMore}>{t("Load more")}</button>
      ) : (
        <span>{t("You’re all caught up.")}</span>
      )}
    </div>
  );
}
