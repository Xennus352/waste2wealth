import { readFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { notFound } from "next/navigation";
import PostClient from "./PostClient";
import { getCollection } from "@/lib/mongodb";
import { readImage } from "@/lib/storage";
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

async function imageDimensions(rawImage: string): Promise<{ width?: number; height?: number }> {
  try {
    let bytes: Buffer | null = null;
    if (rawImage.startsWith("/uploads/")) {
      const stored = await readImage(rawImage.slice("/uploads/".length));
      bytes = stored?.bytes || null;
    } else if (rawImage.startsWith("/")) {
      const publicFile = path.join(process.cwd(), "public", rawImage.replace(/^\/+/, ""));
      bytes = await readFile(publicFile);
    }
    if (!bytes) return {};
    const meta = await sharp(bytes).metadata();
    return meta.width && meta.height ? { width: meta.width, height: meta.height } : {};
  } catch {
    return {};
  }
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const post = await getPostDoc(id);
  if (!post) return { title: "Post not found" };

  const images = Array.isArray(post.image_url) ? post.image_url : [];
  const rawImage = images[0] || "/og-fallback.webp";
  const ogImage = rawImage.startsWith("/")
    ? `${baseUrl()}${rawImage}`
    : rawImage || `${baseUrl()}/og-fallback.webp`;
  const plainText = htmlToSingleLine(post.description || "", 200);
  const title = plainText.slice(0, 100) || "Waste2Wealth post";
  const description = plainText.slice(0, 200);
  const dimensions = await imageDimensions(rawImage);

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      url: `${baseUrl()}/post/${id}`,
      siteName: "Waste2Wealth",
      images: [{ url: ogImage, ...dimensions, alt: title }],
      type: "article",
    },
    twitter: { card: "summary_large_image", title, description, images: [ogImage] },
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
