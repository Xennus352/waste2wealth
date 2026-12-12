"use client";

import { PostCreator } from "@/components/pages/PostCreator";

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
  return (
    <PostCreator
      mode="edit"
      postId={postId}
      initialDescription={initialDescription}
      initialTags={initialTags}
      initialImages={initialImages}
      authorName={authorName}
    />
  );
}
