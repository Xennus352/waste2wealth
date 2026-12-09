"use client";

import Link from "next/link";
import { ArrowLeft, CalendarDays, Leaf, Plus } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import PostOwnerActions from "@/components/pages/PostOwnerActions";
import { PostData } from "@/types";
import { usePreferences } from "@/context/PreferencesContext";
import { TimeFormatter } from "@/utils/timeFormatter";

export default function PostClient({
  post,
  authorName,
  authorAvatar,
}: {
  post: PostData;
  authorName: string;
  authorAvatar?: string | null;
}) {
  const { t } = usePreferences();
  const images: string[] = Array.isArray(post.image_url) ? post.image_url : [];
  const name = authorName.trim() || t("Member");
  const initial = name.charAt(0).toUpperCase() || "?";

  return (
    <div className="page-container post-page">
      <div className="post-page-top">
        <Link href="/" className="post-back-link">
          <ArrowLeft size={16} />
          {t("Back to community")}
        </Link>
        <span className="post-page-kicker">
          <Leaf size={14} />
          {t("Community post")}
        </span>
      </div>

      <article className="post-article">
        <header className="post-article-header">
          <div className="post-article-author">
            <Avatar className="post-article-avatar">
              {authorAvatar ? <AvatarImage src={authorAvatar} alt="" /> : null}
              <AvatarFallback className="bg-accent-light text-accent text-base font-medium">
                {initial}
              </AvatarFallback>
            </Avatar>
            <div className="post-article-meta">
              <strong>{name}</strong>
              <span>
                <CalendarDays size={13} />
                {TimeFormatter(post.created_at)}
              </span>
            </div>
          </div>
          <PostOwnerActions
            postId={post.id}
            ownerId={post.user_id}
            redirectAfterDelete="/"
          />
        </header>

        {images.length > 0 && (
          <div className={`post-gallery ${images.length > 1 ? "has-two" : ""}`}>
            {images.map((image, index) => (
              <div className="post-gallery-item" key={`${image}-${index}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={image}
                  alt={`${name} — ${t("photo")} ${index + 1}`}
                  loading={index === 0 ? "eager" : "lazy"}
                  decoding="async"
                />
              </div>
            ))}
          </div>
        )}

        <div className="post-article-body">
          <div
            className="rich-text-content post-article-content"
            dangerouslySetInnerHTML={{ __html: post.description || "" }}
          />

          {post.tags && post.tags.length > 0 && (
            <div className="post-article-tags">
              {post.tags.map((tag) => (
                <span key={tag} className="badge badge-neutral">
                  #{t(tag.charAt(0).toUpperCase() + tag.slice(1))}
                </span>
              ))}
            </div>
          )}
        </div>

        <footer className="post-article-footer">
          <Link href="/" className="app-button secondary">
            <ArrowLeft size={16} />
            {t("Back to community")}
          </Link>
          <Link href="/community/create" className="app-button">
            <Plus size={16} />
            {t("Share your own project")}
          </Link>
        </footer>
      </article>
    </div>
  );
}
