"use client";
import { PostData } from "@/types";
import { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { usePreferences } from "@/context/PreferencesContext";
import { useInfiniteRecords } from "@/lib/hooks/use-infinite-records";
import InfiniteLoader from "./InfiniteLoader";
import PostCard from "./PostCard";

/** iOS-style: feed cards gently shrink as they scroll past the viewport centre. */
function FeedScrollItem({
  children,
  index,
  premium,
}: {
  children: React.ReactNode;
  index: number;
  premium: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { animations } = usePreferences();

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    if (!animations || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let frame = 0;
    const update = () => {
      frame = 0;
      const rect = element.getBoundingClientRect();
      if (rect.bottom < -120 || rect.top > window.innerHeight + 120) return;
      const centre = rect.top + rect.height / 2;
      const past = Math.min(1, Math.max(0, (window.innerHeight / 2 - centre) / (window.innerHeight / 2)));
      const scale = 1 - past * 0.05;
      element.style.setProperty("--feed-scale", scale.toFixed(4));
      element.style.setProperty("--feed-opacity", (1 - past * 0.12).toFixed(3));
      element.classList.toggle("is-compact", past > 0.04);
    };
    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [animations]);

  return (
    <div
      ref={ref}
      className={`animated-record feed-scroll-item ${premium ? "premium-feed-item" : ""}`}
    >
      {premium ? (
        <motion.div
          className="premium-feed-enter"
          initial={{ opacity: 0, y: 26, scale: 0.975, filter: "blur(6px)" }}
          animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
          transition={{
            type: "spring",
            stiffness: 210,
            damping: 26,
            delay: Math.min(index, 9) * 0.055,
          }}
        >
          {children}
        </motion.div>
      ) : (
        children
      )}
    </div>
  );
}

export default function PostCardContainer({
  currentUserPost = "",
  refreshFeed,
  premium = false,
}: {
  currentUserPost?: string;
  refreshFeed?: boolean;
  premium?: boolean;
}) {
  const { t } = usePreferences();
  const { records, setRecords, loading, error, hasMore, loadMore, reload } = useInfiniteRecords<PostData>(`/api/get-post?owner=${encodeURIComponent(currentUserPost)}`);
  const refresh = useRef(refreshFeed);
  useEffect(() => { if (refresh.current !== refreshFeed) { refresh.current = refreshFeed; reload(); } }, [refreshFeed, reload]);
  return (
    <div className={premium ? "premium-feed" : undefined}>
      {records.map((post, index) => (
        <FeedScrollItem key={post.id} index={index} premium={premium}>
          <PostCard
            post={post}
            onDelete={id => setRecords(previous => previous.filter(item => item.id !== id))}
          />
        </FeedScrollItem>
      ))}
      {!loading && !error && !records.length && <p className="text-center text-muted-foreground py-10">{t("No posts yet")}</p>}
      <InfiniteLoader
        loading={loading}
        error={error}
        hasMore={hasMore}
        onLoadMore={error && !records.length ? reload : loadMore}
        rootMargin={premium ? 520 : 200}
        triggerKey={premium ? records.length : 0}
        premium={premium}
      />
    </div>
  );
}
