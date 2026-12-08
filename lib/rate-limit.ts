import { createHash } from "node:crypto";
import { getCollection } from "./mongodb";
import { ApiError } from "./api";
export async function rateLimit(key: string, limit = 15, windowMs = 15 * 60_000) {
  const bucket = Math.floor(Date.now() / windowMs);
  const id = createHash("sha256").update(`${key}:${bucket}`).digest("hex");
  const collection = await getCollection("rate_limits");
  try {
    const entry = await collection.findOneAndUpdate({ _id: id }, {
      $inc: { count: 1 }, $setOnInsert: { expires_at: new Date((bucket + 1) * windowMs) },
    }, { upsert: true, returnDocument: "after" });
    if (entry && entry.count > limit) throw new ApiError("Too many attempts. Try again later.", 429);
  } catch (error) {
    if ((error as { code?: number }).code === 11000) return rateLimit(key, limit, windowMs);
    throw error;
  }
}
