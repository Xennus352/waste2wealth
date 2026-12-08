"use server";

import { getCollection } from "@/lib/mongodb";
import { getCurrentUser } from "@/lib/auth";

export async function getTransactionHistory(userId: string, offset = 0, limit = 20) {
  const user = await getCurrentUser();
  if (!user || (userId && userId !== user.id)) {
    return { success: false, data: [] };
  }
  if (!Number.isSafeInteger(offset) || offset < 0 || offset > 100000 || !Number.isSafeInteger(limit) || limit < 1 || limit > 100) return { success: false, data: [], hasMore: false };
  try {
    const transactions = await (await getCollection<{ _id: string; type: string; amount: number; status: string; created_at: string; user_id: string }>("transactions"))
      .find({ user_id: user.id })
      .sort({ created_at: -1, _id: 1 }).skip(offset).limit(limit + 1)
      .toArray();
    return {
      success: true,
      hasMore: transactions.length > limit,
      data: transactions.slice(0, limit).map(({ _id, ...tx }) => ({ id: _id, ...tx })),
    };
  } catch (error) {
    console.error("Error fetching transactions:", error);
    return { success: false, message: "Could not load transactions." };
  }
}
