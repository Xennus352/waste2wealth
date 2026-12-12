"use client";

import { useEffect, useState } from "react";
import { ImagePlus } from "lucide-react";
import EcoRecycleLanding from "@/components/pages/EcoRecycleLanding";
import PostCardContainer from "@/components/pages/PostCardContainer";
import CreatePostModal from "@/components/pages/CreatePostModal";
import { useAuth } from "@/context/AuthContext";
import { usePreferences } from "@/context/PreferencesContext";

export default function Home() {
  const { t } = usePreferences();
  const user = useAuth();
  const [composerOpen, setComposerOpen] = useState(() => {
    if (typeof window === "undefined") return false;
    return new URLSearchParams(window.location.search).get("compose") === "1";
  });
  const [refreshFeed, setRefreshFeed] = useState(false);

  // Clean up /?compose=1 query param once opened
  useEffect(() => {
    if (!user || typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    if (params.get("compose") === "1") {
      params.delete("compose");
      const nextQuery = params.toString();
      const nextUrl = `${window.location.pathname}${nextQuery ? `?${nextQuery}` : ""}${window.location.hash}`;
      window.history.replaceState({}, "", nextUrl);
    }
  }, [user]);

  if (!user) return <EcoRecycleLanding />;

  const displayName =
    user.user_metadata?.full_name || user.full_name || t("You");
  const initial = displayName.trim().charAt(0).toUpperCase() || "?";

  return (
    <div className="page-container community-feed">
      <button
        type="button"
        onClick={() => setComposerOpen(true)}
        className="feed-composer feed-composer-trigger"
        aria-label={t("Create post")}
        aria-haspopup="dialog"
        aria-expanded={composerOpen}
      >
        <span className="feed-composer-avatar" aria-hidden="true">
          {initial}
        </span>
        <span className="feed-composer-prompt">
          {t("What did you make, fix, or reuse? Share the story…")}
        </span>
        <span className="feed-composer-photo">
          <ImagePlus size={17} />
          <span>{t("Add photos")}</span>
        </span>
      </button>

      <div className="community-feed-list">
        <PostCardContainer refreshFeed={refreshFeed} />
      </div>

      <CreatePostModal
        open={composerOpen}
        authorName={displayName}
        onClose={() => setComposerOpen(false)}
        onPublished={() => {
          setComposerOpen(false);
          setRefreshFeed((prev) => !prev);
        }}
      />
    </div>
  );
}
