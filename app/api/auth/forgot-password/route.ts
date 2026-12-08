import { createHash } from "node:crypto";
import { rateLimit } from "@/lib/rate-limit";
import { NextRequest, NextResponse } from "next/server";
import { getCollection, newId } from "@/lib/mongodb";
import { sendPasswordResetEmail } from "@/lib/email";
import { ApiError, handleApiError } from "@/lib/api";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const identity = String(body.email || "").trim().toLowerCase();
    if (identity.length > 254 || Buffer.byteLength(String(body.password || ""), "utf8") > 72) throw new ApiError("Invalid credentials length.", 400);
    await rateLimit("forgot-password-account:" + identity);
    // Only trust this header when a reverse proxy overwrites it.
    await rateLimit("forgot-password-ip:" + (req.headers.get("x-real-ip") || "local"), 100);
    const email = String(body.email || "").trim().toLowerCase();
    if (!process.env.RESEND_API_KEY) throw new ApiError("Password recovery email is not configured.", 503);
    const users = await getCollection("users");
    const user = await users.findOne({ email });

    // Always respond the same way so accounts cannot be enumerated.
    const generic = { message: "If that email exists, a reset link has been sent." };
    if (!user) return NextResponse.json(generic);

    const token = newId() + newId();
    const resets = await getCollection("password_resets");
    await resets.deleteMany({ user_id: user._id });
    await resets.insertOne({
      _id: createHash("sha256").update(token).digest("hex"),
      user_id: user._id,
      expires_at: new Date(Date.now() + 30 * 60 * 1000),
      created_at: new Date().toISOString(),
    });
    await sendPasswordResetEmail(email, token);
    return NextResponse.json(generic);
  } catch (error) {
    return handleApiError(error);
  }
}
