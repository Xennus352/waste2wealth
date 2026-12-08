import { NextRequest, NextResponse } from "next/server";
import { getCollection } from "@/lib/mongodb";
import { ApiError, handleApiError, requireUser } from "@/lib/api";

export async function POST(req: NextRequest) {
  try {
    const user = await requireUser();
    const body = await req.json();
    const commentId = String(body.comment_id || "");
    if (!commentId) throw new ApiError("comment_id is required.", 400);
    const comments = await getCollection("comments");
    const comment = await comments.findOne({ _id: commentId });
    if (!comment) throw new ApiError("Comment not found.", 404);
    if (comment.user_id !== user.id) throw new ApiError("Not allowed.", 403);
    await comments.deleteOne({ _id: commentId });
    return NextResponse.json({ success: true });
  } catch (error) {
    return handleApiError(error);
  }
}
