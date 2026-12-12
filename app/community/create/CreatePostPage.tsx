"use client";

import { PostCreator } from "@/components/pages/PostCreator";

export default function CreatePostPage({ authorName }: { authorName: string }) {
  return <PostCreator authorName={authorName} mode="create" />;
}
