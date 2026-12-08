import { NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";
import { handleApiError } from "@/lib/api";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ postId: string }> }
) {
  try {
    const { postId } = await params;
    if (!postId) return NextResponse.json({ error: "PostId is required" }, { status: 400 });
    const db = await getDb();
    const comments = await db
      .collection("comments")
      .aggregate([
        { $match: { post_id: postId, deleted_at: { $exists: false } } },
        { $sort: { created_at: 1 } },
        {
          $lookup: {
            from: "profiles",
            localField: "user_id",
            foreignField: "_id",
            pipeline: [{ $project: { id: 1, display_name: 1, avatar_url: 1 } }],
            as: "profiles",
          },
        },
        { $unwind: { path: "$profiles", preserveNullAndEmptyArrays: true } },
      ])
      .toArray();
    return NextResponse.json(
      comments.map(({ _id, ...comment }) => ({ id: _id, ...comment }))
    );
  } catch (error) {
    return handleApiError(error);
  }
}
