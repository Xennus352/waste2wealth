import { NextRequest, NextResponse } from "next/server";
import { getCollection } from "@/lib/mongodb";
import { ApiError, handleApiError, requireUser } from "@/lib/api";

export async function POST(req: NextRequest) {
  try {
    const user = await requireUser();
    const body = await req.json();
    const id = String(body.id || "");
    if (!id) throw new ApiError("id is required", 400);
    const notifications = await getCollection("notifications");
    await notifications.updateOne({ _id: id, user_id: user.id }, { $set: { read: true } });
    return NextResponse.json({ success: true });
  } catch (error) {
    return handleApiError(error);
  }
}
