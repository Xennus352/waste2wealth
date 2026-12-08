"use client";

import EcoRecycleLanding from "@/components/pages/EcoRecycleLanding";
import PostCardContainer from "@/components/pages/PostCardContainer";
import { PostCreator } from "@/components/pages/PostCreator";
import { useAuth } from "@/context/AuthContext";
import { usePreferences } from "@/context/PreferencesContext";
import { useState } from "react";

export default function Home() {
  const { t } = usePreferences();
  const [refreshFeed, setRefreshFeed] = useState<boolean>(false);
 const user = useAuth();


  // function to trigger feed refresh
  const triggerRefresh = () => setRefreshFeed((prev) => !prev);
  return user ? (
    // when user is login
    <div className="page-container community-feed">
      <div className="space-y-6">
        <div className="page-heading"><div><div className="eyebrow">{t("Community")}</div><h1>{t("Projects from the community")}</h1><p>{t("Share what you make, reuse what you have, and meet other makers.")}</p></div></div><p className="preview-note">{t("Some accounts and activity are generated previews with reference photos.")}</p>
        {/* Post Creation Section */}
        <PostCreator onPostCreated={triggerRefresh} />

        {/* --- Feed Separator --- */}
        <div className="max-w-2xl mx-auto pt-4">
          <h2 className="text-xl font-bold text-eco-text-dark mb-4">
            {t("Latest community posts")}
          </h2>
        </div>

        {/* Post Feed Section */}
        <div className="space-y-6 ">
          <PostCardContainer refreshFeed={refreshFeed} />
        </div>
      </div>
    </div>
  ) : (
    <EcoRecycleLanding />
  );
}
