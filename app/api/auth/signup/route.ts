import { requireFeature } from "@/lib/app-settings";
import { rateLimit } from "@/lib/rate-limit";
import { NextRequest, NextResponse } from "next/server";
import { createUser, setSessionCookie, signSession } from "@/lib/auth";
import { handleApiError, ApiError } from "@/lib/api";

export async function POST(req: NextRequest) {
  try {
    await requireFeature("registration_enabled");
    const body = await req.json();
    const identity = String(body.email || "").trim().toLowerCase();
    if (identity.length > 254 || Buffer.byteLength(String(body.password || ""), "utf8") > 72) throw new ApiError("Invalid credentials length.", 400);
    await rateLimit("signup-account:" + identity);
    // Only trust this header when a reverse proxy overwrites it.
    await rateLimit("signup-ip:" + (req.headers.get("x-real-ip") || "local"), 100);
    const email = String(body.email || "").trim();
    const password = String(body.password || "");
    const fullName = String(body.fullName || "").trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw new ApiError("Enter a valid email address.", 400);
    }
    if (fullName.length > 120) throw new ApiError("Name is too long.", 400);
    if (password.length < 8) {
      throw new ApiError("Password must be at least 8 characters.", 400);
    }
    const user = await createUser({ email, password, fullName });
    await setSessionCookie(await signSession(user));
    return NextResponse.json({ user });
  } catch (error) {
    return handleApiError(error);
  }
}
