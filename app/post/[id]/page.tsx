import { notFound } from "next/navigation";
import PostClient from "./PostClient";
import { getCollection } from "@/lib/mongodb";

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

async function getPost(id: string): Promise<PostDoc | null> {
  const posts = await getCollection<PostDoc>("posts");
  const post = await posts.findOne({ _id: id, hidden: { $ne: true }, deleted_at: { $exists: false } });
  return post ? { ...post, id: post._id } : null;
}

function baseUrl(): string {
  return (process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000").replace(/\/$/, "");
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const post = await getPost(id);
  if (!post) return { title: "Post not found" };

  const images = Array.isArray(post.image_url) ? post.image_url : [];
  const ogImage = images[0]?.startsWith("/")
    ? `${baseUrl()}${images[0]}`
    : images[0] || `${baseUrl()}/og-fallback.webp`;
  const title = post.description?.slice(0, 100) || "Waste2Wealth post";

  return {
    title,
    openGraph: {
      title,
      url: `${baseUrl()}/post/${id}`,
      siteName: "Waste2Wealth",
      images: [{ url: ogImage, width: 1200, height: 630, alt: title }],
      type: "article",
    },
    twitter: { card: "summary_large_image", title, images: [ogImage] },
  };
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const post = await getPost(id);
  if (!post) notFound();
  return <PostClient post={post} />;
}
