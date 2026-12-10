import { NextResponse, type NextRequest } from "next/server";
import { getCollection } from "@/lib/mongodb";
import { jwtVerify } from "jose";

const SESSION_COOKIE = "w2w_session";

const PUBLIC_PATHS = ["/", "/auth", "/api/auth", "/api/health", "/api/og-post", "/api/telegram/webhook", "/uploads", "/games"];

function isPublic(pathname: string): boolean {
  return PUBLIC_PATHS.some(
    (path) => pathname === path || pathname.startsWith(`${path}/`)
  );
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (!["GET", "HEAD", "OPTIONS"].includes(request.method)) {
    const origin = request.headers.get("origin");
    const allowedOrigin = process.env.NEXT_PUBLIC_APP_URL || request.nextUrl.origin;
    if (origin && origin !== new URL(allowedOrigin).origin) return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
    if (Number(request.headers.get("content-length")) > 8 * 1024 * 1024) return NextResponse.json({ error: "Request too large" }, { status: 413 });
  }
  // Shared posts must render for logged-out readers and social/OG crawlers.
  // `/post/<id>/edit` remains private; editing still requires authorization.
  const isSharedPost = /^\/post\/[^/]+$/.test(pathname);
  if (isPublic(pathname) || isSharedPost) return NextResponse.next();

  const token = request.cookies.get(SESSION_COOKIE)?.value;
  const secret = process.env.JWT_SECRET;
  let authenticated = false;
  if (token && secret) {
    try {
      const { payload } = await jwtVerify(token, new TextEncoder().encode(secret), {
        algorithms: ["HS256"],
      });
      const user = await (await getCollection("users")).findOne({ _id: payload.sub });
      authenticated = !!user && !user.suspended && (user.session_version || "initial") === (payload.version || "initial");
    } catch {
      authenticated = false;
    }
  }

  if (!authenticated) {
    if (pathname.startsWith("/api/")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const url = request.nextUrl.clone();
    url.pathname = "/auth/login";
    url.search = "";
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|avif|glb|gltf|bin|ktx2|hdr|exr|mp4|webm|mp3|ogg|woff|woff2|ttf|otf)$).*)",
  ],
};
