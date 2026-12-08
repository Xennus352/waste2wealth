import { rateLimit } from "@/lib/rate-limit";
import { NextRequest, NextResponse } from "next/server";
import { getCollection } from "@/lib/mongodb";
import { hashPassword, verifyPassword, setSessionCookie, signSession, type AuthUser } from "@/lib/auth";
import { ApiError, handleApiError, requireUser } from "@/lib/api";

export async function POST(req: NextRequest) {
  try {
    const user: AuthUser = await requireUser();
    await rateLimit("update-password:" + user.id, 10);
    const body = await req.json();
    const password = String(body.password || "");
    if (password.length < 8 || Buffer.byteLength(password, "utf8") > 72) throw new ApiError("Password must be at least 8 characters.", 400);
    const users = await getCollection("users");
    const stored = await users.findOne({ _id: user.id });
    if (!stored || !(await verifyPassword(String(body.currentPassword || ""), stored.password_hash))) throw new ApiError("Current password is incorrect.", 403);
    await users.updateOne(
      { _id: user.id },
      { $set: { password_hash: await hashPassword(password), session_version: crypto.randomUUID(), updated_at: new Date().toISOString() } }
    );
    await setSessionCookie(await signSession(user));
    return NextResponse.json({ message: "Password updated." });
  } catch (error) {
    return handleApiError(error);
  }
}
