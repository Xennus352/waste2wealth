import { getCollection, newId } from "./mongodb";

export const PAYMENT_DETAILS_KEY = "telegram_payment_details";

export type TelegramLink = {
  _id: string;
  user_id: string;
  code: string;
  chat_id?: number;
  telegram_username?: string | null;
  first_name?: string | null;
  is_admin: boolean;
  pending_package?: string | null;
  linked_at?: string;
  created_at: string;
  updated_at: string;
};

export type TelegramPayment = {
  _id: string;
  user_id: string;
  chat_id: number;
  points: number;
  mmk: number;
  status: "pending" | "approved" | "rejected";
  receipt_file_id?: string | null;
  receipt_type?: "photo" | "document" | null;
  note?: string | null;
  rejection_reason?: string | null;
  created_at: string;
  updated_at: string;
  reviewed_at?: string | null;
  reviewed_by?: number | null;
  reviewed_by_name?: string | null;
  admin_chat_id?: number | null;
  admin_message_id?: number | null;
};

function links() {
  return getCollection<TelegramLink>("telegram_links");
}

export function payments() {
  return getCollection<TelegramPayment>("telegram_payments");
}

export async function getLinkByChat(chatId: number): Promise<TelegramLink | null> {
  return (await links()).findOne({ chat_id: chatId });
}

export async function getLinkByUser(userId: string): Promise<TelegramLink | null> {
  return (await links()).findOne({ _id: userId });
}

export async function getLinkByCode(code: string): Promise<TelegramLink | null> {
  return (await links()).findOne({ code });
}

/** One stable short code per member; Telegram start payloads are limited to 64 bytes. */
export async function ensureLinkCode(userId: string): Promise<string> {
  const collection = await links();
  const existing = await collection.findOne({ _id: userId });
  if (existing?.code) return existing.code;

  const code = newId().replace(/-/g, "").slice(0, 16);
  const now = new Date().toISOString();
  await collection.updateOne(
    { _id: userId },
    {
      $set: { user_id: userId, code, updated_at: now },
      $setOnInsert: { is_admin: false, created_at: now },
    },
    { upsert: true },
  );
  return code;
}

/** A Telegram chat can only be attached to one member account. */
export async function attachChat(input: {
  userId: string;
  chatId: number;
  username?: string | null;
  firstName?: string | null;
  isAdmin: boolean;
}): Promise<void> {
  const collection = await links();
  const now = new Date().toISOString();
  await collection.updateMany(
    { chat_id: input.chatId, _id: { $ne: input.userId } },
    { $unset: { chat_id: "", telegram_username: "", linked_at: "" }, $set: { updated_at: now } },
  );
  await collection.updateOne(
    { _id: input.userId },
    {
      $set: {
        chat_id: input.chatId,
        telegram_username: input.username || null,
        first_name: input.firstName || null,
        is_admin: input.isAdmin,
        linked_at: now,
        updated_at: now,
      },
    },
  );
}

export async function setPendingPackage(userId: string, packageId: string | null): Promise<void> {
  await (await links()).updateOne(
    { _id: userId },
    { $set: { pending_package: packageId, updated_at: new Date().toISOString() } },
  );
}

export async function getPaymentDetails(): Promise<string | null> {
  const settings = await getCollection<{ _id: string; key: string; value: unknown }>("settings");
  const row = await settings.findOne({ key: PAYMENT_DETAILS_KEY });
  const value = typeof row?.value === "string" ? row.value.trim() : "";
  return value || null;
}

export async function setPaymentDetails(value: string, adminId: string): Promise<void> {
  const settings = await getCollection("settings");
  const now = new Date().toISOString();
  await settings.updateOne(
    { key: PAYMENT_DETAILS_KEY },
    {
      $set: { value, updated_by: adminId, updated_at: now },
      $setOnInsert: { _id: newId(), key: PAYMENT_DETAILS_KEY, created_at: now },
    },
    { upsert: true },
  );
}

export async function getAdminChatIds(): Promise<number[]> {
  const ids = new Set<number>();
  const envId = Number(process.env.TELEGRAM_ADMIN_CHAT_ID);
  if (Number.isFinite(envId) && envId !== 0) ids.add(envId);
  const admins = await (await links()).find({ is_admin: true, chat_id: { $exists: true } }).toArray();
  for (const row of admins) if (typeof row.chat_id === "number") ids.add(row.chat_id);
  return [...ids];
}

export async function listUserPayments(userId: string, limit = 5): Promise<TelegramPayment[]> {
  return (await payments())
    .find({ user_id: userId })
    .sort({ created_at: -1 })
    .limit(limit)
    .toArray();
}

