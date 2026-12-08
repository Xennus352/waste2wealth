import { rateLimit } from "@/lib/rate-limit";
import { NextRequest, NextResponse } from "next/server";
import { getCollection } from "@/lib/mongodb";
import { setSessionCookie, signSession, verifyPassword, type AuthUser } from "@/lib/auth";
import { handleApiError, ApiError } from "@/lib/api";

type UserDoc = {
  _id: string;
  email: string;
  password_hash: string;
  full_name: string;
  role: string;
  suspended?: boolean;
};

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const identity = String(body.email || "").trim().toLowerCase();
    if (identity.length > 254 || Buffer.byteLength(String(body.password || ""), "utf8") > 72) throw new ApiError("Invalid credentials length.", 400);
    await rateLimit("login-account:" + identity);
    // Only trust this header when a reverse proxy overwrites it.
    await rateLimit("login-ip:" + (req.headers.get("x-real-ip") || "local"), 100);
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");
    if (!email || !password) throw new ApiError("Email and password are required.", 400);

    const users = await getCollection<UserDoc>("users");
    const user = await users.findOne({ email });
    if (!user || user.suspended || !(await verifyPassword(password, user.password_hash))) {
      throw new ApiError("Invalid email or password.", 401);
    }
    const authUser: AuthUser = {
      id: user._id,
      email: user.email,
      full_name: user.full_name,
      role: user.role || "user",
    };
    await setSessionCookie(await signSession(authUser));
    return NextResponse.json({ user: authUser });
  } catch (error) {
    return handleApiError(error);
  }
}
