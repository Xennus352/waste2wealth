import { requireFeature } from "@/lib/app-settings";
import { NextRequest, NextResponse } from "next/server";
import { getCollection } from "@/lib/mongodb";
import { deleteImage, saveImage } from "@/lib/storage";
import { ApiError, handleApiError, requireUser } from "@/lib/api";
import { richTextLength, sanitizeRichText } from "@/lib/sanitize";
import {
  POST_MATERIALS,
  POST_MAX_CHARS,
  POST_MAX_IMAGE_BYTES,
  POST_MAX_IMAGES,
} from "@/lib/post-rules";

type PostDoc = {
  _id: string;
  user_id: string;
  description?: string;
  tags?: string[];
  image_url?: string[];
  hidden?: boolean;
  deleted_at?: string;
};

export async function POST(req: NextRequest) {
  try {
    await requireFeature("community_enabled");
    const user = await requireUser();
    const body = await req.json();

    const postId = typeof body.post_id === "string" ? body.post_id.trim() : "";
    if (!postId) throw new ApiError("post_id is required.", 400);

    const posts = await getCollection<PostDoc>("posts");
    const post = await posts.findOne({
      _id: postId,
      hidden: { $ne: true },
      deleted_at: { $exists: false },
    });
    if (!post) throw new ApiError("Post not found.", 404);
    if (post.user_id !== user.id) throw new ApiError("Not allowed.", 403);

    const rawDescription =
      typeof body.description === "string" ? body.description.trim() : "";
    if (!rawDescription) throw new ApiError("Write something before publishing.", 400);

    const description = sanitizeRichText(rawDescription);
    const length = richTextLength(description);
    if (!length) throw new ApiError("Write something before publishing.", 400);
    if (length > POST_MAX_CHARS) {
      throw new ApiError(
        `Posts are limited to ${POST_MAX_CHARS.toLocaleString()} characters.`,
        400
      );
    }

    const tags: string[] = Array.isArray(body.tags)
      ? Array.from(
          new Set<string>(
            body.tags
              .filter((tag: unknown): tag is string => typeof tag === "string")
              .map((tag: string) => tag.trim())
              .filter((tag: string) =>
                (POST_MATERIALS as readonly string[]).includes(tag)
              )
          )
        )
      : [];

    const existingImages = (Array.isArray(post.image_url) ? post.image_url : []).filter(
      (url): url is string => typeof url === "string" && url.length > 0
    );
    const rawKeepImages = Array.isArray(body.keepImages) ? body.keepImages : [];
    const keepImages: string[] = Array.from(
      new Set<string>(
        rawKeepImages
          .filter((url: unknown): url is string => typeof url === "string")
          .map((url: string) => url.trim())
          .filter((url: string) => url.length > 0)
      )
    );
    if (keepImages.some((url) => !existingImages.includes(url))) {
      throw new ApiError(
        "One of the existing photos is no longer available. Refresh and try again.",
        400
      );
    }
    const keepSet = new Set(keepImages);
    const orderedKeepImages = existingImages.filter((url) => keepSet.has(url));

    const images = Array.isArray(body.images) ? body.images : [];
    if (images.length + orderedKeepImages.length > POST_MAX_IMAGES) {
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
    if (
      images.some(
        (image: { fileData: string }) => image.fileData.length > maxEncodedLength
      )
    ) {
      throw new ApiError("Each photo must be 2 MB or smaller.", 400);
    }

    const newImageUrls: string[] = [];
    try {
      for (const image of images) {
        newImageUrls.push(
          await saveImage({
            fileData: String(image.fileData),
            fileName: String(image.fileName || "image"),
          })
        );
      }
    } catch (error) {
      await Promise.all(
        newImageUrls.map((url) => deleteImage(url).catch(() => undefined))
      );
      throw new ApiError(
        error instanceof Error ? error.message : "Could not save that photo. Try again.",
        400
      );
    }

    const nextImages = [...orderedKeepImages, ...newImageUrls];
    const now = new Date().toISOString();
    try {
      const result = await posts.updateOne(
        { _id: postId, user_id: user.id },
        {
          $set: {
            description,
            tags,
            image_url: nextImages,
            updated_at: now,
          },
        }
      );
      if (!result.matchedCount) {
        throw new ApiError("Post not found.", 404);
      }
    } catch (error) {
      await Promise.all(
        newImageUrls.map((url) => deleteImage(url).catch(() => undefined))
      );
      throw error;
    }

    const removedImages = existingImages.filter((url) => !keepSet.has(url));
    await Promise.all(
      removedImages.map((url) => deleteImage(url).catch(() => undefined))
    );

    const { _id, ...rest } = post;
    void _id;
    return NextResponse.json({
      message: "Post updated",
      post: {
        ...rest,
        id: postId,
        description,
        tags,
        image_url: nextImages,
        updated_at: now,
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}
