import { requireUser, handleApiError, fail } from "@/lib/api";
export async function POST() {
  try {
    await requireUser();
    return fail("Point purchases require verified payment approval. Contact support.", 403);
  } catch (error) { return handleApiError(error); }
}
