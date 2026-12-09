"use server";

import { getCollection, newId, withTransaction } from "@/lib/mongodb";
import { getCurrentUser } from "@/lib/auth";

interface TransferPayload {
  senderId: string;
  receiverId: string;
  amount: number;
}

export async function transferPoints({ receiverId, amount }: TransferPayload) {
  const user = await getCurrentUser();
  if (!user) return { success: false, message: "You must be signed in." };
  if (!receiverId || !Number.isSafeInteger(amount) || amount <= 0 || user.id === receiverId) {
    return { success: false, message: "❌ Invalid input." };
  }

  try {
    return await withTransaction(async (session) => {
      const profiles = await getCollection("profiles");
      const receiver = await profiles.findOne({ _id: receiverId }, { session });
      if (!receiver) throw new Error("Receiver account not found.");
      if (!!receiver.is_demo !== !!user.is_demo) throw new Error("Demo and real accounts cannot transfer points to each other.");

      const debited = await profiles.findOneAndUpdate(
        { _id: user.id, points: { $gte: amount } },
        { $inc: { points: -amount }, $set: { updated_at: new Date().toISOString() } }, { session }
      );
      if (!debited) throw new Error("Insufficient balance.");

      await profiles.updateOne(
        { _id: receiverId },
        { $inc: { points: amount }, $set: { updated_at: new Date().toISOString() } }, { session }
      );

      const now = new Date().toISOString();
      await (await getCollection("transactions")).insertMany([
        {
          _id: newId(),
          id: newId(),
          is_demo: !!user.is_demo,
          user_id: user.id,
          type: "transfer",
          counterparty_id: receiverId,
          amount,
          status: "success",
          created_at: now,
        },
        {
          _id: newId(),
          id: newId(),
          is_demo: !!user.is_demo,
          user_id: receiverId,
          type: "receive",
          counterparty_id: user.id,
          amount,
          status: "success",
          created_at: now,
        },
      ], { session });

      await (await getCollection("notifications")).insertMany([
        {
          _id: newId(),
          id: newId(),
          is_demo: !!user.is_demo,
          user_id: receiverId,
          title: "Points received",
          message: `${user.full_name || "A member"} sent you ${amount.toLocaleString()} points.`,
          read: false,
          created_at: now,
        },
        {
          _id: newId(),
          id: newId(),
          is_demo: !!user.is_demo,
          user_id: user.id,
          title: "Points sent",
          message: `You sent ${amount.toLocaleString()} points.`,
          read: false,
          created_at: now,
        },
      ], { session });

      return { success: true, message: "Transfer complete." };
    });
  } catch (error) {
    return { success: false, message: error instanceof Error ? error.message : "Transfer failed." };
  }
}
