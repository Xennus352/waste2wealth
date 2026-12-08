import { NextRequest, NextResponse } from "next/server";
import { getCollection, withTransaction } from "@/lib/mongodb";
import { ApiError, handleApiError, requireUser } from "@/lib/api";

export async function POST(req: NextRequest) {
  try {
    const user = await requireUser();
    const body = await req.json();
    const updates: Record<string, string> = { updated_at: new Date().toISOString() };
    for (const field of ["display_name", "phone", "avatar_url", "bio"]) {
      if (body[field] === undefined) continue;
      if (typeof body[field] !== "string" || body[field].length > (field === "bio" ? 2000 : 500)) throw new ApiError("Invalid profile field", 400);
      updates[field] = body[field].trim();
    }
    const email = String(body.email || user.email).trim().toLowerCase();
    if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new ApiError("Invalid email address", 400);
    if (updates.avatar_url && !updates.avatar_url.startsWith("/uploads/") && !updates.avatar_url.startsWith("https://")) throw new ApiError("Invalid avatar URL", 400);
    await withTransaction(async session => {
      await (await getCollection("profiles")).updateOne({ _id: user.id }, { $set: { ...updates, email } }, { session });
      await (await getCollection("users")).updateOne({ _id: user.id }, { $set: { email, ...(updates.display_name !== undefined ? { full_name: updates.display_name } : {}) } }, { session });
    });
    return NextResponse.json({ success: true, authUser: { ...user, email, ...(updates.display_name !== undefined ? { full_name: updates.display_name } : {}) } });
  } catch (error) { return handleApiError(error); }
}
