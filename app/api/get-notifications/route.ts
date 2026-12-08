import { NextRequest, NextResponse } from "next/server";
import { getCollection } from "@/lib/mongodb";
import { ApiError, handleApiError, requireUser } from "@/lib/api";

export async function GET(req: NextRequest) {
  try {
    const user = await requireUser();
    const requested = req.nextUrl.searchParams.get("userId");
    if (requested && requested !== user.id) throw new ApiError("Not allowed.", 403);
    const notifications = await (
      await getCollection("notifications")
    )
      .find({ user_id: user.id, deleted_at: { $exists: false } })
      .sort({ created_at: -1 })
      .toArray();
    return NextResponse.json({
      notifications: notifications.map(({ _id, ...notification }) => ({
        id: _id,
        ...notification,
      })),
    });
  } catch (error) {
    return handleApiError(error);
  }
}
