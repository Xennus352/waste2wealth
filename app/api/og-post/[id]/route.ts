import { readFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { getCollection } from "@/lib/mongodb";
import { readImage } from "@/lib/storage";

const WIDTH = 1200;
const HEIGHT = 630;

async function sourceBytes(rawImage: string): Promise<Buffer> {
  if (rawImage.startsWith("/uploads/")) {
    const stored = await readImage(rawImage.slice("/uploads/".length));
    if (stored?.bytes) return stored.bytes;
  } else if (rawImage.startsWith("/")) {
    const file = path.join(process.cwd(), "public", rawImage.replace(/^\/+/, ""));
    return readFile(file);
  }
  return readFile(path.join(process.cwd(), "public", "og-fallback.webp"));
}

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const posts = await getCollection("posts");
    const post = await posts.findOne({ _id: id, hidden: { $ne: true }, deleted_at: { $exists: false } });
    const images = Array.isArray(post?.image_url) ? post.image_url : [];
    const rawImage = typeof images[0] === "string" ? images[0] : "/og-fallback.webp";
    const input = await sourceBytes(rawImage || "/og-fallback.webp");

    const jpeg = await sharp(input, { animated: false })
      .rotate()
      .resize(WIDTH, HEIGHT, { fit: "cover", position: "attention" })
      .jpeg({ quality: 84, progressive: true })
      .toBuffer();

    return new Response(new Uint8Array(jpeg), {
      headers: {
        "Content-Type": "image/jpeg",
        "Content-Length": String(jpeg.length),
        "Cache-Control": "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800",
      },
    });
  } catch {
    return new Response(null, { status: 404 });
  }
}
