import { notFound, redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { getCollection } from "@/lib/mongodb";
import { sanitizeRichText } from "@/lib/sanitize";
import { normalizeRichTextHtml } from "@/lib/html";
import EditPostPage from "./EditPostPage";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Edit post · Waste to Wealth",
  description: "Update your community post on Waste to Wealth.",
};

type PostDoc = {
  _id: string;
  hidden?: boolean;
  deleted_at?: string;
  description?: string;
  image_url?: string[];
  tags?: string[];
  user_id: string;
  created_at: string;
  updated_at: string;
};

export default async function EditPostRoute({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await getCurrentUser();
  if (!user) redirect("/auth/login");

  const posts = await getCollection<PostDoc>("posts");
  const post = await posts.findOne({
    _id: id,
    hidden: { $ne: true },
    deleted_at: { $exists: false },
  });
  if (!post) notFound();
  if (post.user_id !== user.id) redirect(`/post/${id}`);

  const initialDescription = sanitizeRichText(
    normalizeRichTextHtml(
      typeof post.description === "string" ? post.description : ""
    )
  );
  const initialImages = (Array.isArray(post.image_url) ? post.image_url : []).filter(
    (url): url is string => typeof url === "string" && url.length > 0
  );
  const initialTags = (Array.isArray(post.tags) ? post.tags : []).filter(
    (tag): tag is string => typeof tag === "string"
  );

  return (
    <EditPostPage
      postId={id}
      initialDescription={initialDescription}
      initialTags={initialTags}
      initialImages={initialImages}
      authorName={user.full_name}
    />
  );
}
