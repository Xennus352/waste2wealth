import { requireFeature } from "@/lib/app-settings";
import { NextRequest, NextResponse } from "next/server";
import { getCollection, newId } from "@/lib/mongodb";
import { deleteImage, saveImage } from "@/lib/storage";
import { ApiError, handleApiError, requireUser } from "@/lib/api";
import { sanitizeRichText, richTextLength } from "@/lib/sanitize";
import {
  POST_MATERIALS,
  POST_MAX_CHARS,
  POST_MAX_IMAGE_BYTES,
  POST_MAX_IMAGES,
} from "@/lib/post-rules";

export async function POST(req: NextRequest) {
  try {
    await requireFeature("community_enabled");
    const user = await requireUser();
    const body = await req.json();

    const rawDescription =
      typeof body.description === "string" ? body.description.trim() : "";
    if (!rawDescription) throw new ApiError("Write something before publishing.", 400);

    const description = sanitizeRichText(rawDescription);
    const length = richTextLength(description);
    if (!length) throw new ApiError("Write something before publishing.", 400);
    if (length > POST_MAX_CHARS) {
      throw new ApiError(`Posts are limited to ${POST_MAX_CHARS.toLocaleString()} characters.`, 400);
    }

    const tags = Array.isArray(body.tags)
      ? Array.from(
          new Set(
            body.tags
              .filter((tag: unknown): tag is string => typeof tag === "string")
              .map((tag: string) => tag.trim())
              .filter((tag: string) =>
                (POST_MATERIALS as readonly string[]).includes(tag)
              )
          )
        )
      : [];

    const images = Array.isArray(body.images) ? body.images : [];
    if (images.length > POST_MAX_IMAGES) {
      throw new ApiError(`Add up to ${POST_MAX_IMAGES} photos.`, 400);
    }
    if (
      images.some(
        (image: { fileData?: unknown } | null) =>
          !image || typeof image.fileData !== "string" || !image.fileData
      )
    ) {
      throw new ApiError("One of the photos could not be read. Try again.", 400);
    }
    const maxEncodedLength = Math.ceil((POST_MAX_IMAGE_BYTES * 4) / 3) + 128;
    if (images.some((image: { fileData: string }) => image.fileData.length > maxEncodedLength)) {
      throw new ApiError("Each photo must be 2 MB or smaller.", 400);
    }

    const image_url: string[] = [];
    try {
      for (const image of images) {
        image_url.push(
          await saveImage({
            fileData: String(image.fileData),
            fileName: String(image.fileName || "image"),
          })
        );
      }
    } catch (error) {
      await Promise.all(image_url.map((url) => deleteImage(url).catch(() => undefined)));
      throw new ApiError(
        error instanceof Error ? error.message : "Could not save that photo. Try again.",
        400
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
