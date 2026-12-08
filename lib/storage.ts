import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

const MIME_EXTENSIONS: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/jpg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
  "image/avif": "avif",
};

export function uploadDir(): string {
  return path.resolve(process.env.UPLOAD_DIR || path.join(process.cwd(), "public", "uploads"));
}

export async function saveImage(input: {
  fileData: string;
  fileName?: string;
  mimeType?: string;
}): Promise<string> {
  if (input.fileData.length > 7 * 1024 * 1024) throw new Error("Image is larger than 5 MB");
  const raw = input.fileData.includes(",")
    ? input.fileData.slice(input.fileData.indexOf(",") + 1)
    : input.fileData;
  const buffer = Buffer.from(raw, "base64");
  if (!buffer.length) throw new Error("Empty image");
  if (buffer.length > MAX_IMAGE_BYTES) throw new Error("Image is larger than 5 MB");

  const detected = buffer.subarray(0, 12).toString("binary");
  let mime: string | undefined;
  if (detected.startsWith("\x89PNG")) mime = "image/png";
  else if (detected.startsWith("\xff\xd8\xff")) mime = "image/jpeg";
  else if (detected.substring(0, 4) === "GIF8") mime = "image/gif";
  else if (detected.substring(0, 4) === "RIFF" && detected.substring(8, 12) === "WEBP") mime = "image/webp";
  else if (detected.substring(4, 8) === "ftyp" && /avif|avis/.test(detected.substring(8, 12))) mime = "image/avif";
  const ext = mime ? MIME_EXTENSIONS[mime] : undefined;
  if (!ext) throw new Error("Only JPEG, PNG, WebP, GIF and AVIF images are supported");

  const original = path.basename(input.fileName || "image").replace(/[^a-zA-Z0-9._-]/g, "_");
  const storedName = `${crypto.randomUUID()}-${original.replace(/\.[^.]+$/, "")}.${ext}`;
  const dir = uploadDir();
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, storedName), buffer, { flag: "wx" });
  return `/uploads/${storedName}`;
}

export async function deleteImage(url: string): Promise<void> {
  if (!url.startsWith("/uploads/")) return;
  const name = path.basename(url);
  if (!/^[a-zA-Z0-9._-]+$/.test(name)) return;
  try {
    await unlink(path.join(uploadDir(), name));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
  }
}
