import { NextRequest, NextResponse } from "next/server";
import { getCollection } from "@/lib/mongodb";
import { deleteImage } from "@/lib/storage";
import { ApiError, handleApiError, requireUser } from "@/lib/api";

export async function POST(req: NextRequest) {
  try {
    const user = await requireUser();
    const body = await req.json();
    const postId = String(body.post_id || "");
    if (!postId) throw new ApiError("post_id is required.", 400);
    const posts = await getCollection("posts");
    const post = await posts.findOne({ _id: postId });
    if (!post) throw new ApiError("Post not found.", 404);
    if (post.user_id !== user.id) throw new ApiError("Not allowed.", 403);

    for (const url of Array.isArray(post.image_url) ? post.image_url : []) {
      await deleteImage(String(url));
    }
    await posts.deleteOne({ _id: postId });
    await (await getCollection("comments")).deleteMany({ post_id: postId });
    await (await getCollection("likes")).deleteMany({ post_id: postId });
    return NextResponse.json({ success: true });
  } catch (error) {
    return handleApiError(error);
  }
}
