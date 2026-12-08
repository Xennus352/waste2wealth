import { ApiError, requireUser } from "./api";
export async function requireAdmin() {
  const user = await requireUser();
  if (user.role !== "admin") throw new ApiError("Administrator access required.", 403);
  return user;
}
