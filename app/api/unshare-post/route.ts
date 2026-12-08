import { NextRequest, NextResponse } from "next/server";
import { getCollection } from "@/lib/mongodb";
import { ApiError, handleApiError, requireUser } from "@/lib/api";

export async function POST(req: NextRequest) {
  try {
    const user = await requireUser();
    const body = await req.json();
    const postId = String(body.post_id || "");
    if (!postId) throw new ApiError("post_id is required.", 400);

    const shares = await getCollection("shares");
    await shares.deleteMany({ post_id: postId, user_id: user.id });
    return NextResponse.json({ success: true });
  } catch (error) {
    return handleApiError(error);
  }
}