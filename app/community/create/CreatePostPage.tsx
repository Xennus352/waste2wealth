"use client";

import Link from "next/link";
import { ArrowLeft, ImagePlus, Lightbulb, UsersRound, X } from "lucide-react";
import { PostCreator } from "@/components/pages/PostCreator";
import { usePreferences } from "@/context/PreferencesContext";

export default function CreatePostPage({ authorName }: { authorName: string }) {
  const { t } = usePreferences();

  return (
    <div className="page-container create-post-page">
      <div className="create-post-back-row">
        <Link href="/" className="create-post-back">
          <ArrowLeft size={16} />
          {t("Back to community")}
        </Link>
      </div>

      <div className="create-post-shell">
        <div className="create-post-shell-head">
          <div>
            <h1>{t("Create post")}</h1>
          </div>
          <Link href="/" className="create-post-close" aria-label={t("Close")}>
            <X size={20} />
          </Link>
        </div>

        <PostCreator authorName={authorName} />
      </div>

      <div className="create-post-tips" aria-label={t("Posting tips")}>
        <span>
          <Lightbulb size={15} />
          {t("Make it useful")}
        </span>
        <span>
          <ImagePlus size={15} />
          {t("Photos are optional")}
        </span>
        <span>
          <UsersRound size={15} />
          {t("Everyone can see it")}
        </span>
      </div>
    </div>
  );
}
