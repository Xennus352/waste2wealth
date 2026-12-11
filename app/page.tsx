"use client";

import Link from "next/link";
import { ImagePlus } from "lucide-react";
import EcoRecycleLanding from "@/components/pages/EcoRecycleLanding";
import EcoPuzzleBox from "@/components/pages/EcoPuzzleBox";
import PostCardContainer from "@/components/pages/PostCardContainer";
import { useAuth } from "@/context/AuthContext";
import { usePreferences } from "@/context/PreferencesContext";

export default function Home() {
  const { t } = usePreferences();
  const user = useAuth();

  if (!user) return <EcoRecycleLanding />;

  const initial = (user.full_name || t("You")).trim().charAt(0).toUpperCase() || "?";

  return (
    <div className="page-container community-feed">
      {/* <div className="page-heading community-heading">
        <div>
          <div className="eyebrow">{t("Community")}</div>
          <h1>{t("Community feed")}</h1>
        </div>
      </div> */}

      <Link
        href="/community/create"
        className="feed-composer"
        aria-label={t("Create post")}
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
      </Link>

      <div className="community-feed-list">
        <PostCardContainer />
      </div>
      <EcoPuzzleBox />
    </div>
  );
}
