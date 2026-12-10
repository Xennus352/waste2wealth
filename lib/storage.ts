import { mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { getCollection } from "@/lib/mongodb";

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

const MIME_EXTENSIONS: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/jpg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
  "image/avif": "avif",
};

const MIME_BY_EXTENSION: Record<string, string> = {
  jpg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  gif: "image/gif",
  avif: "image/avif",
};

export type StoredImage = { bytes: Buffer; contentType: string };

type ImageDoc = {
  _id: string;
  contentType: string;
  size: number;
  data: string;
  created_at: string;
};

export function uploadDir(): string {
  return path.resolve(process.env.UPLOAD_DIR || path.join(process.cwd(), "public", "uploads"));
}

async function images() {
  return getCollection<ImageDoc>("uploads");
}

/**
 * Uploaded files live in MongoDB, not on the container disk: Railway replaces
 * the container on every deploy, so files written to the filesystem vanish and
 * every saved photo would 404 afterwards. A local copy is still written when
 * the directory is writable, so development stays fast.
 */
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

  await (await images()).insertOne({
    _id: storedName,
    contentType: mime || MIME_BY_EXTENSION[ext],
    size: buffer.length,
    data: buffer.toString("base64"),
    created_at: new Date().toISOString(),
  });

  try {
    const dir = uploadDir();
    await mkdir(dir, { recursive: true });
    await writeFile(path.join(dir, storedName), buffer, { flag: "wx" });
  } catch {
    // The database copy is the durable one; a disk cache miss is harmless.
  }

  return `/uploads/${storedName}`;
}

export function isStoredName(name: string): boolean {
  return /^[a-zA-Z0-9._-]+$/.test(name) && Boolean(MIME_BY_EXTENSION[name.split(".").pop() || ""]);
}

export async function readImage(name: string): Promise<StoredImage | null> {
  if (!isStoredName(name)) return null;

  try {
    const bytes = await readFile(path.join(uploadDir(), name));
    const contentType = MIME_BY_EXTENSION[name.split(".").pop() || ""] || "application/octet-stream";
    return { bytes, contentType };
  } catch {
    // Fall through to the database copy.
  }

  const doc = await (await images()).findOne({ _id: name }, { projection: { data: 1, contentType: 1 } });
  if (!doc?.data) return null;
  return {
    bytes: Buffer.from(doc.data, "base64"),
    contentType: doc.contentType || MIME_BY_EXTENSION[name.split(".").pop() || ""] || "application/octet-stream",
  };
}

export async function deleteImage(url: string): Promise<void> {
  if (!url.startsWith("/uploads/")) return;
  const name = path.basename(url);
  if (!isStoredName(name)) return;

  await (await images()).deleteOne({ _id: name }).catch(() => undefined);
  try {
    await unlink(path.join(uploadDir(), name));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
  }
}
