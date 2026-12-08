import { createHash } from "node:crypto";
import { rateLimit } from "@/lib/rate-limit";
import { NextRequest, NextResponse } from "next/server";
import { getCollection, withTransaction } from "@/lib/mongodb";
import { hashPassword } from "@/lib/auth";
import { ApiError, handleApiError } from "@/lib/api";

type ResetDoc = { _id: string; user_id: string; expires_at: string };

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const token = String(body.token || "");
    const password = String(body.password || "");
    if (password.length < 8 || Buffer.byteLength(password, "utf8") > 72) throw new ApiError("Password must be at least 8 characters.", 400);

    await rateLimit("reset:" + token, 10);
    return await withTransaction(async (session) => {
      const resets = await getCollection<ResetDoc>("password_resets");
      const reset = await resets.findOneAndDelete({ _id: createHash("sha256").update(token).digest("hex") }, { session });
      if (!reset || new Date(reset.expires_at).getTime() < Date.now()) {
        throw new ApiError("This reset link is invalid or has expired.", 400);
      }
      const users = await getCollection("users");
      await users.updateOne(
        { _id: reset.user_id },
        { $set: { password_hash: await hashPassword(password), session_version: crypto.randomUUID(), updated_at: new Date().toISOString() } }, { session }
      );
      return NextResponse.json({ message: "Password updated. You can sign in now." });
    });
  } catch (error) {
    return handleApiError(error);
  }
}
