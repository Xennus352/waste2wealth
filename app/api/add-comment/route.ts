import { NextRequest, NextResponse } from "next/server";
import { getCollection, newId } from "@/lib/mongodb";
import { ApiError, handleApiError, requireUser } from "@/lib/api";
import { checkAndAwardEngagementRewards } from "@/lib/engagement-rewards";

export async function POST(req: NextRequest) {
  try {
    const user = await requireUser();
    const body = await req.json();
    const postId = String(body.postId || "");
    const text = String(body.text || "").trim();
    if (!postId || !text) throw new ApiError("postId and text are required.", 400);

    const posts = await getCollection("posts");
    if (!(await posts.findOne({ _id: postId }))) {
      throw new ApiError("Post not found.", 404);
    }

    const now = new Date().toISOString();
    const id = newId();
    const comment = {
      _id: id,
      id,
      post_id: postId,
      user_id: user.id,
      content: text,
      created_at: now,
    };
    await (await getCollection("comments")).insertOne(comment);

    // Check for engagement rewards
    await checkAndAwardEngagementRewards(postId, user.id, "comment");

    const profile = await (await getCollection("profiles")).findOne({ _id: user.id });
    return NextResponse.json({
      ...comment,
      user: {
        id: user.id,
        display_name: profile?.display_name || user.full_name,
        avatar_url: profile?.avatar_url || null,
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}
