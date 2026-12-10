import { notFound } from "next/navigation";
import PostClient from "./PostClient";
import { getCollection } from "@/lib/mongodb";
import { sanitizeRichText } from "@/lib/sanitize";
import { htmlToSingleLine, normalizeRichTextHtml } from "@/lib/html";

export const revalidate = 0;

type PostDoc = {
  _id: string;
  hidden?: boolean;
  id: string;
  description: string;
  image_url: string[];
  tags: string[];
  created_at: string;
  updated_at: string;
  user_id: string;
};

type ProfileDoc = {
  _id: string;
  display_name?: string;
  full_name?: string;
  avatar_url?: string;
};

async function getPostDoc(id: string): Promise<PostDoc | null> {
  const posts = await getCollection<PostDoc>("posts");
  const post = await posts.findOne({
    _id: id,
    hidden: { $ne: true },
    deleted_at: { $exists: false },
  });
  return post ? { ...post, id: post._id } : null;
}

async function getPostView(id: string) {
  const post = await getPostDoc(id);
  if (!post) return null;

  const profiles = await getCollection<ProfileDoc>("profiles");
  const profile = await profiles.findOne({ _id: post.user_id });
  return {
    ...post,
    description: sanitizeRichText(
      normalizeRichTextHtml(typeof post.description === "string" ? post.description : "")
    ),
    authorName: profile?.display_name || profile?.full_name || "",
    authorAvatar: profile?.avatar_url || null,
  };
}

function baseUrl(): string {
  return (process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000").replace(/\/$/, "");
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const post = await getPostDoc(id);
  if (!post) return { title: "Post not found" };

  const images = Array.isArray(post.image_url) ? post.image_url : [];
  const rawImage = typeof images[0] === "string" ? images[0] : "/og-fallback.webp";
  const externalImage = /^https?:\/\//i.test(rawImage);
  const ogImage = externalImage ? rawImage : `${baseUrl()}/api/og-post/${id}`;
  const plainText = htmlToSingleLine(post.description || "", 200);
  const title = plainText.slice(0, 100) || "Waste2Wealth post";
  const description = plainText.slice(0, 200);
  const imageMeta = externalImage
    ? {}
    : { width: 1200, height: 630, type: "image/jpeg", secureUrl: ogImage };

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      url: `${baseUrl()}/post/${id}`,
      siteName: "Waste2Wealth",
      images: [{ url: ogImage, ...imageMeta, alt: title }],
      type: "article",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [{ url: ogImage, alt: title, ...imageMeta }],
    },
  };
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const post = await getPostView(id);
  if (!post) notFound();
  return (
    <PostClient
      post={post}
      authorName={post.authorName}
      authorAvatar={post.authorAvatar}
    />
  );
}
