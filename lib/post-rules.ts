export const POST_MATERIALS = [
  "Paper",
  "Plastic",
  "Wood",
  "Metal",
  "Glass",
  "Tire",
  "Other",
] as const;

export const POST_MAX_IMAGES = 2;
export const POST_MAX_IMAGE_BYTES = 2 * 1024 * 1024;
export const POST_MAX_CHARS = 20_000;

export type PostMaterial = (typeof POST_MATERIALS)[number];
