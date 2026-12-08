import { requireFeature } from "@/lib/app-settings";
import { NextRequest, NextResponse } from "next/server";
import { getCollection, newId } from "@/lib/mongodb";
import { saveImage } from "@/lib/storage";
import { ApiError, handleApiError, requireUser } from "@/lib/api";

export async function POST(req: NextRequest) {
  try {
    await requireFeature("community_enabled");
    const user = await requireUser();
    const body = await req.json();
    const description = String(body.description || "").trim();
    const tags = Array.isArray(body.tags) ? body.tags.map(String) : [];
    if (!description) throw new ApiError("Description is required.", 400);

    const images = Array.isArray(body.images) ? body.images : [];
    if (images.length < 1 || images.length > 2 || images.some((image: { fileData?: string }) => !image?.fileData)) throw new ApiError("Add a description and at least one related photo.", 400);
    const image_url: string[] = [];
    for (const image of images) {
      if (!image?.fileData) continue;
      image_url.push(
        await saveImage({
          fileData: String(image.fileData),
          fileName: String(image.fileName || "image"),
        })
      );
    }

    const now = new Date().toISOString();
    const id = newId();
    const post = {
      _id: id,
      id,
      is_demo: !!user.is_demo,
      user_id: user.id,
      description,
      tags,
      image_url,
      created_at: now,
      updated_at: now,
    };
    const posts = await getCollection("posts");
    await posts.insertOne(post);
    const { _id, ...publicPost } = post;
    void _id;
    return NextResponse.json({ message: "Post created", post: publicPost });
  } catch (error) {
    return handleApiError(error);
  }
}
