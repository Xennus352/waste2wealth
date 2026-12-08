import { NextRequest, NextResponse } from "next/server";
import { getCollection } from "@/lib/mongodb";
import { getCurrentUser } from "@/lib/auth";
import { handleApiError } from "@/lib/api";

export async function GET(req: NextRequest) {
  try {
    const postId = req.nextUrl.searchParams.get("postId") || "";
    if (!postId) return NextResponse.json({ count: 0, liked: false });
    const likes = await getCollection("likes");
    const [count, user] = await Promise.all([
      likes.countDocuments({ post_id: postId }),
      getCurrentUser(),
    ]);
    const liked = user
      ? Boolean(await likes.findOne({ post_id: postId, user_id: user.id }))
      : false;
    return NextResponse.json({ count, liked });
  } catch (error) {
    return handleApiError(error);
  }
}
