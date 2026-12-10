"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { usePreferences } from "@/context/PreferencesContext";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { ArrowRight, Heart, MessageCircle } from "lucide-react";
import { Like, PostData } from "@/types";
import { TimeFormatter } from "@/utils/timeFormatter";
import { useAuth } from "@/context/AuthContext";
import { useEffect, useState } from "react";
import axios from "axios";
import { htmlToSingleLine, htmlToText } from "@/lib/html";
import { AnimatePresence, motion } from "framer-motion";
import { CommentDialog } from "./CommentDialog";
import PostOwnerActions from "./PostOwnerActions";
import ShareButton from "./ShareButton";
import CardSwap from "@/components/ui/CardSwap";

export function PostCard({
  post,
  onDelete,
}: {
  post?: PostData;
  onDelete: (id: string) => void;
}) {
  const user = useAuth();
  const router = useRouter();
  const [likesCount, setLikesCount] = useState(post?.likes_count || 0);
  const [isLiked, setIsLiked] = useState(
    post?.likes?.some((like) => like.user_id === user?.id) || false
  );
  const { t } = usePreferences();
  const [likeBusy, setLikeBusy] = useState(false);

  // Initialize isLiked state on mount
  useEffect(() => {
    if (!user || !post?.likes) return;
    const likes = post.likes as Like[];
    const liked = likes.some((like) => like.user_id === user.id);
    setIsLiked(liked);
    setLikesCount(post.likes_count || likes.length);
  }, [post?.likes, post?.likes_count, user]);

  // Refresh like state periodically
  useEffect(() => {
    if (!post?.id) return;
    let active = true;
    const refresh = async () => {
      try {
        const res = await fetch(`/api/get-post-likes?postId=${encodeURIComponent(post.id!)}`, {
          cache: "no-store",
        });
        const data = await res.json();
        if (active && res.ok) {
          setLikesCount(data.count);
          setIsLiked(data.liked);
        }
      } catch {
        /* ignore transient polling errors */
      }
    };
    refresh();
    // Deliberately no recurring poll: the feed renders many cards, and per-card
    // polling multiplied requests past the host's 100-requests/minute/IP limit.
    return () => {
      active = false;
    };
  }, [post?.id]);

  // Toggle like/unlike
  const toggleLike = async () => {
    if (!user || !post?.id || likeBusy) return;
    setLikeBusy(true);
    try {
      if (isLiked) {
        await axios.post("/api/unlike-post", {
          post_id: post.id,
          user_id: user.id,
        });
        setIsLiked(false);
        setLikesCount((prev) => Math.max(prev - 1, 0));
      } else {
        await axios.post("/api/like-post", {
          post_id: post.id,
          user_id: user.id,
        });
        setIsLiked(true);
        setLikesCount((prev) => prev + 1);
      }
    } catch (err) {
      console.error("Failed to toggle like:", err);
    } finally { setLikeBusy(false); }
  };

  if (!post) {
    return (
      <article className="card p-6 text-center">
        <p className="text-ink-subtle">{t("No post data available.")}</p>
      </article>
    );
  }

  const displayName = post.profiles?.display_name || t("Member");
  const initial = displayName.charAt(0).toUpperCase();
  const hasImages = post.image_url && post.image_url.length > 0;
  const plainText = htmlToText(post.description || "");
  const isLong = plainText.length > 150;
  const previewText = isLong
    ? htmlToSingleLine(post.description || "", 150)
    : "";
  const imageAlt = htmlToSingleLine(post.description || "", 80) || displayName;

  const prefersReduced = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  return (
    <AnimatePresence mode="wait">
      <motion.article
        key={post.id}
        className="card social-post"
        initial={{ opacity: 0, height: 0, scale: 0.95, filter: "blur(4px)" }}
        animate={{ opacity: 1, height: "auto", scale: 1, filter: "blur(0px)" }}
        exit={{ opacity: 0, height: 0, scale: 0.95, filter: "blur(4px)" }}
        whileHover={{ y: -3 }}
        transition={{
          type: "spring",
          stiffness: 260,
          damping: 28,
          duration: 0.35,
        }}
        style={{ willChange: "opacity, height, transform, filter" }}
      >
        <header className="social-post-header">
          <Link href={`/members/${post.user_id}`} className="social-author">
            <Avatar className="w-10 h-10">
              <AvatarFallback className="bg-accent-light text-accent text-base font-medium">
                {initial}
              </AvatarFallback>
            </Avatar>
            <div>
              <strong className="text-ink">{displayName}</strong>
              <small className="text-ink-subtle block mt-0.5">{TimeFormatter(post.created_at)}</small>
            </div>
          </Link>
          <PostOwnerActions
            postId={post.id}
            ownerId={post.user_id}
            onDeleted={() => onDelete(post.id)}
          />
        </header>

        <div className="social-post-body">
          <div
            className="post-card-content"
            role="link"
            tabIndex={0}
            aria-label={t("Read post")}
            onClick={(event) => {
              if ((event.target as HTMLElement).closest("a,button")) return;
              router.push(`/post/${post.id}`);
            }}
            onKeyDown={(event) => {
              if (event.target !== event.currentTarget) return;
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                router.push(`/post/${post.id}`);
              }
            }}
          >
            {isLong ? (
              <p className="post-text post-text-preview">{previewText}</p>
            ) : (
              <div
                className="post-text rich-text-content"
                dangerouslySetInnerHTML={{ __html: post.description || "" }}
              />
            )}
          </div>
          {isLong && (
            <div className="post-see-more-row">
              <Link href={`/post/${post.id}`} className="post-see-more">
                {t("See more")}
                <ArrowRight size={14} />
              </Link>
            </div>
          )}
          {post.tags && post.tags.length > 0 && (
            <div className="product-tags mt-4 flex flex-wrap gap-2">
              {post.tags.map((tag) => (
                <span key={tag} className="badge badge-neutral text-xs">
                  #{t(tag.charAt(0).toUpperCase() + tag.slice(1))}
                </span>
              ))}
            </div>
          )}

          {hasImages && (
            <div className="post-card-swap mt-4">
              <CardSwap
                items={post.image_url.map((image, index) => ({
                  image,
                  alt: `${imageAlt} · ${index + 1}`,
                }))}
                width={420}
                height={300}
                cardDistance={60}
                verticalDistance={70}
                depth={90}
                skewAmount={6}
                visibleCards={Math.max(1, Math.min(post.image_url.length, 4))}
                cardRadius={18}
                delay={4000}
                speed={1}
                bounce={0.35}
                parallax={0.5}
                hoverSpread={0.12}
                dim={0.5}
                autoplay
                pauseOnHover
                draggable
                onCardClick={() => router.push(`/post/${post.id}`)}
              />
            </div>
          )}
        </div>

        <div className="social-post-stats flex items-center gap-6 pt-4 border-t border-line">
          <button
            className={`flex items-center gap-2 text-sm font-medium transition-colors ${
              isLiked ? "text-error" : "text-ink-subtle hover:text-error"
            }`}
            onClick={toggleLike}
            disabled={likeBusy}
            aria-pressed={isLiked}
            aria-label={isLiked ? t("Unlike") : t("Like")}
          >
            <Heart
              size={18}
              fill={isLiked ? "currentColor" : "none"}
              strokeWidth={isLiked ? 0 : 2}
              className="transition-[color,fill,stroke,stroke-width,transform]"
            />
            <span className="tabular-nums">{likesCount}</span>
          </button>

          <button
            className="flex items-center gap-2 text-sm font-medium text-ink-subtle hover:text-ink"
            aria-label={t("Comments")}
          >
            <MessageCircle size={18} strokeWidth={2} />
            <span className="tabular-nums">{post.comments_count || 0}</span>
          </button>

          <ShareButton post={post} />
        </div>

        <div className="social-post-actions flex items-center gap-3 pt-4">
          <CommentDialog postId={post.id} currentUserId={user?.id || ""} />
        </div>
      </motion.article>
    </AnimatePresence>
  );
}

export default PostCard;