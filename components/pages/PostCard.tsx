"use client";

import Link from "next/link";
import { usePreferences } from "@/context/PreferencesContext";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Heart, MessageCircle, Trash2, Share2 } from "lucide-react";
import { Like, PostData } from "@/types";
import { TimeFormatter } from "@/utils/timeFormatter";
import { useAuth } from "@/context/AuthContext";
import { useEffect, useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import { CommentDialog } from "./CommentDialog";
import ShareButton from "./ShareButton";

export function PostCard({
  post,
  onDelete,
}: {
  post?: PostData;
  onDelete: (id: string) => void;
}) {
  const user = useAuth();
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
        <p className="text-ink-subtle">No post data available.</p>
      </article>
    );
  }

  // delete post
  const handleDelete = async (post_id: string) => {
    try {
      const res = await axios.post("/api/delete-post", { post_id });
      if (res.data.success) {
        onDelete(post.id);
        toast.success("Post deleted!");
      }
    } catch (err) {
      toast.error("Failed to delete post");
    }
  };

  const displayName = post.profiles?.display_name || t("Member");
  const initial = displayName.charAt(0).toUpperCase();
  const hasImages = post.image_url && post.image_url.length > 0;

  return (
    <article className="card social-post">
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
        {post.user_id === user?.id && (
          <button
            className="icon-button text-ink-subtle hover:text-error"
            aria-label={t("Delete post")}
            onClick={() => handleDelete(post.id)}
          >
            <Trash2 size={16} />
          </button>
        )}
      </header>

      <div className="social-post-body">
        <Link href={`/post/${post.id}`} className="post-text block">
          <div
            className="text-ink prose prose-sm max-w-none rich-text-content"
            dangerouslySetInnerHTML={{ __html: post.description || "" }}
          />
        </Link>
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
          <div
            className={`social-post-images mt-4 ${post.image_url.length > 1 ? "grid grid-cols-2 gap-3" : ""}`}
          >
            {post.image_url.map((image, index) => (
              <Link href={`/post/${post.id}`} key={image} className="block rounded-xl overflow-hidden aspect-video">
                <img
                  src={image}
                  alt={`${post.description.slice(0, 80)} · ${index + 1}`}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
                />
              </Link>
            ))}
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
            className="transition-all"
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
    </article>
  );
}

export default PostCard;