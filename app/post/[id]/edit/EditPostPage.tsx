"use client";

import Link from "next/link";
import { ArrowLeft, X } from "lucide-react";
import { PostCreator } from "@/components/pages/PostCreator";
import { usePreferences } from "@/context/PreferencesContext";

export default function EditPostPage({
  postId,
  initialDescription,
  initialTags,
  initialImages,
  authorName,
}: {
  postId: string;
  initialDescription: string;
  initialTags: string[];
  initialImages: string[];
  authorName: string;
}) {
  const { t } = usePreferences();

  return (
    <div className="page-container create-post-page edit-post-page">
      <div className="create-post-back-row">
        <Link href={`/post/${postId}`} className="create-post-back">
          <ArrowLeft size={16} />
          {t("Back to post")}
        </Link>
      </div>

      <div className="create-post-shell">
        <div className="create-post-shell-head">
          <div>
            <h1>{t("Edit post")}</h1>
          </div>
          <Link
            href={`/post/${postId}`}
            className="create-post-close"
            aria-label={t("Close")}
          >
            <X size={20} />
          </Link>
        </div>

        <PostCreator
          mode="edit"
          postId={postId}
          initialDescription={initialDescription}
          initialTags={initialTags}
          initialImages={initialImages}
          authorName={authorName}
        />
      </div>
    </div>
  );
}
