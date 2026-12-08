import { NextRequest, NextResponse } from "next/server";
import { getCollection, newId } from "@/lib/mongodb";
import { ApiError, handleApiError, requireUser } from "@/lib/api";
import { checkAndAwardEngagementRewards } from "@/lib/engagement-rewards";

export async function POST(req: NextRequest) {
  try {
    const user = await requireUser();
    const body = await req.json();
    const postId = String(body.post_id || "");
    if (!postId) throw new ApiError("post_id is required.", 400);

    const posts = await getCollection("posts");
    const post = await posts.findOne({ _id: postId });
    if (!post) throw new ApiError("Post not found.", 404);

    const shares = await getCollection("shares");
    const id = newId();
    const result = await shares.updateOne({ post_id: postId, user_id: user.id }, { $setOnInsert: {
      _id: id, id, post_id: postId, user_id: user.id, created_at: new Date().toISOString(),
    } }, { upsert: true });
    
    // Check for engagement rewards (only if it was a new share)
    if (result.upsertedCount > 0 || result.modifiedCount === 0) {
      await checkAndAwardEngagementRewards(postId, user.id, "share");
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    return handleApiError(error);
  }
}