"use client";
import { useEffect, useRef } from "react";
import { usePreferences } from "@/context/PreferencesContext";
import { LoaderCircle } from "lucide-react";
export default function InfiniteLoader({ loading, error, hasMore, onLoadMore }: { loading: boolean; error: boolean; hasMore: boolean; onLoadMore: () => void }) {
  const marker = useRef<HTMLDivElement>(null);
  const { t } = usePreferences();
  useEffect(() => {
    if (!marker.current || loading || error || !hasMore) return;
    const observer = new IntersectionObserver(entries => { if (entries[0].isIntersecting) onLoadMore(); }, { rootMargin: "200px" });
    observer.observe(marker.current);
    return () => observer.disconnect();
  }, [loading, error, hasMore, onLoadMore]);
  return <div ref={marker} className="infinite-loader" aria-live="polite">{loading ? <span><LoaderCircle size={17} className="animate-spin" />{t("Loading…")}</span> : error ? <button className="app-button secondary" onClick={onLoadMore}>{t("Try again")}</button> : hasMore ? <button className="app-button secondary" onClick={onLoadMore}>{t("Load more")}</button> : <span>{t("You’re all caught up.")}</span>}</div>;
}
