import { NextResponse } from "next/server";
import { getCollection } from "@/lib/mongodb";
import { handleApiError, requireUser } from "@/lib/api";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ userId: string }> }
) {
  try {
    const user = await requireUser();
    const { userId } = await params;
    if (!userId) return NextResponse.json({ error: "Invalid user id" }, { status: 400 });
    const profiles = await getCollection("profiles");
    const profile = await profiles.findOne({ _id: userId });
    if (!profile) {
      return NextResponse.json({
        display_name: "",
        phone: "",
        avatar_url: null,
      });
    }
    return NextResponse.json({
      display_name: profile.display_name || "",
      phone: user.id === userId ? profile.phone || "" : "",
      avatar_url: profile.avatar_url || null,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
