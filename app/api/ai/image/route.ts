import { NextRequest } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 120;

/**
 * GET /api/ai/image?prompt=... — text-to-image via Pollinations.ai (free,
 * keyless). Returns the generated image bytes so the browser can show it
 * directly without cross-origin issues.
 */
export async function GET(req: NextRequest) {
  const prompt = req.nextUrl.searchParams.get("prompt")?.trim() || "";
  if (!prompt) {
    return Response.json({ error: "A prompt is required." }, { status: 400 });
  }
  if (prompt.length > 600) {
    return Response.json({ error: "Prompt is too long." }, { status: 400 });
  }

  const width = Number(req.nextUrl.searchParams.get("width")) || 768;
  const height = Number(req.nextUrl.searchParams.get("height")) || 768;
  const size = (n: number) => Math.min(1024, Math.max(256, Math.round(n)));

  const url = `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}?width=${size(width)}&height=${size(height)}&nologo=true&safe=true`;

  try {
    // The free tier allows one image per 45s per IP. Retry with backoff so a
    // burst of requests still succeeds without bothering the user.
    let upstream: Response | null = null;
    for (let attempt = 0; attempt < 3; attempt++) {
      upstream = await fetch(url, { cache: "no-store" });
      if (upstream.ok) break;
      if (upstream.status !== 402 && upstream.status !== 429) break;
      if (attempt < 2) await new Promise((r) => setTimeout(r, 16000 * (attempt + 1)));
    }
    if (!upstream?.ok) {
      throw new Error(`Image service returned ${upstream?.status || "unknown"}.`);
    }
    const bytes = await upstream.arrayBuffer();
    return new Response(bytes, {
      headers: {
        "Content-Type": upstream.headers.get("content-type") || "image/jpeg",
        "Cache-Control": "public, max-age=86400",
      },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Image generation failed.";
    return Response.json({ error: message }, { status: 502 });
  }
}
