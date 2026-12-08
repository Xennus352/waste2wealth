import { NextResponse } from "next/server";
import { getCollection } from "@/lib/mongodb";
import { ApiError, handleApiError, requireUser } from "@/lib/api";

export async function POST(req: Request) {
  try {
    const user = await requireUser();
    const body = await req.json().catch(() => ({}));
    const profiles = await getCollection("profiles");
    const existing = await profiles.findOne({ _id: user.id });
    if (!existing) {
      const now = new Date().toISOString();
      await profiles.insertOne({
        _id: user.id,
        id: user.id,
        user_id: user.id,
        email: user.email,
        display_name: String(body.display_name || user.full_name || ""),
        phone: String(body.phone || ""),
        avatar_url: null,
        bio: "",
        points: 100,
        created_at: now,
        updated_at: now,
      });
    }
    return NextResponse.json({ success: true });
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return handleApiError(error);
  }
}
