import { NextRequest, NextResponse } from "next/server";
import { pagination } from "@/lib/pagination";
import { getDb } from "@/lib/mongodb";
import { handleApiError } from "@/lib/api";
import { sanitizeRichText } from "@/lib/sanitize";
import { normalizeRichTextHtml } from "@/lib/html";

export async function GET(req: NextRequest) {
  try {
    const db = await getDb();
    const { paged, limit, offset } = pagination(req.nextUrl.searchParams);
    const owner = req.nextUrl.searchParams.get("owner");
    const posts = await db
      .collection("posts")
      .aggregate([
        { $match: { hidden: { $ne: true }, deleted_at: { $exists: false }, ...(owner ? { user_id: owner } : {}) } },
        { $sort: { updated_at: -1, _id: 1 } },
        { $skip: offset },
        { $limit: limit + (paged ? 1 : 0) },
        {
          $lookup: {
            from: "profiles",
            localField: "user_id",
            foreignField: "_id",
            pipeline: [{ $project: { id: 1, display_name: 1, full_name: 1, avatar_url: 1 } }],
            as: "profiles",
          },
        },
        { $unwind: { path: "$profiles", preserveNullAndEmptyArrays: true } },
        {
          $lookup: {
            from: "likes",
            localField: "id",
            foreignField: "post_id",
            as: "likes",
          },
        },
        {
          $lookup: {
            from: "comments",
            localField: "id",
            foreignField: "post_id",
            pipeline: [{ $match: { deleted_at: { $exists: false } } }],
            as: "comments",
          },
        },
        {
          $lookup: {
            from: "shares",
            localField: "id",
            foreignField: "post_id",
            as: "shares",
          },
        },
        {
          $addFields: {
            likes_count: { $size: "$likes" },
            comments_count: { $size: "$comments" },
            shares_count: { $size: "$shares" },
          },
        },
      ])
      .toArray();

    const hasMore = posts.length > limit;
    const items = posts.slice(0, limit).map(({ _id, ...post }) => ({
      id: _id,
      ...post,
      description: sanitizeRichText(
        normalizeRichTextHtml(typeof post.description === "string" ? post.description : "")
      ),
    }));
    return NextResponse.json(paged ? { items, hasMore } : items);

  } catch (error) {
    return handleApiError(error);
  }
}
