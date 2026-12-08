import { ApiError } from "./api";

export function pagination(params: URLSearchParams) {
  const paged = params.get("paged") === "1";
  const page = Number(params.get("page") || 1);
  const pageSize = Number(params.get("pageSize") || (paged ? 12 : 100));
  const offset = Number(params.get("offset") || 0);
  const limit = Number(params.get("limit") || (paged ? 12 : 100));
  if (!Number.isSafeInteger(offset) || offset < 0 || offset > 100000 || !Number.isSafeInteger(limit) || limit < 1 || limit > 100) throw new ApiError("Invalid pagination", 400);
  return { paged, page, pageSize, offset, limit };
}
export function escapeSearch(value: string) { return value.slice(0, 120).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }
