import { getCollection } from "./mongodb";
import { ApiError } from "./api";

export async function requireFeature(key: "registration_enabled" | "marketplace_enabled" | "community_enabled") {
  const setting = await (await getCollection("settings")).findOne({ key, deleted_at: { $exists: false } });
  if (setting?.value === false) throw new ApiError("This feature is temporarily disabled by the administrator.", 503);
}

export async function getFeatureValue(key: string): Promise<boolean> {
  try {
    const setting = await (await getCollection("settings")).findOne({ key, deleted_at: { $exists: false } });
    return setting?.value !== false;
  } catch {
    return true;
  }
}

export async function getQuizGameEnabled(gameId: string): Promise<boolean> {
  return getFeatureValue(`quiz_${gameId}_enabled`);
}
