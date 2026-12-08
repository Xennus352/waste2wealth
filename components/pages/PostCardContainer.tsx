"use client";
import { PostData } from "@/types";
import { useEffect, useRef } from "react";
import { usePreferences } from "@/context/PreferencesContext";
import { useInfiniteRecords } from "@/lib/hooks/use-infinite-records";
import InfiniteLoader from "./InfiniteLoader";
import PostCard from "./PostCard";
export default function PostCardContainer({ currentUserPost = "", refreshFeed }: { currentUserPost?: string; refreshFeed?: boolean }) {
  const { t } = usePreferences();
  const { records, setRecords, loading, error, hasMore, loadMore, reload } = useInfiniteRecords<PostData>(`/api/get-post?owner=${encodeURIComponent(currentUserPost)}`);
  const refresh = useRef(refreshFeed);
  useEffect(() => { if (refresh.current !== refreshFeed) { refresh.current = refreshFeed; reload(); } }, [refreshFeed, reload]);
  return <div>{records.map(post => <div key={post.id} className="animated-record"><PostCard post={post} onDelete={id => setRecords(previous => previous.filter(item => item.id !== id))} /></div>)}{!loading && !error && !records.length && <p className="text-center text-muted-foreground py-10">{t("No posts yet")}</p>}<InfiniteLoader loading={loading} error={error} hasMore={hasMore} onLoadMore={error && !records.length ? reload : loadMore} /></div>;
}
