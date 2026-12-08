/**
 * Minimal Telegram Bot API client used by the points-purchase flow.
 * Only the methods the bot needs are wrapped so failures stay explicit.
 */

const API_BASE = process.env.TELEGRAM_API_BASE || "https://api.telegram.org";

export type TgUser = { id: number; is_bot: boolean; first_name: string; username?: string };

function token(): string {
  const value = process.env.TELEGRAM_BOT_TOKEN;
  if (!value) throw new Error("TELEGRAM_BOT_TOKEN is not set.");
  return value;
}

export async function tg<T = unknown>(
  method: string,
  payload?: Record<string, unknown>,
): Promise<T> {
  const res = await fetch(`${API_BASE}/bot${token()}/${method}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload || {}),
    signal: AbortSignal.timeout(20_000),
    cache: "no-store",
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || data?.ok === false) {
    throw new Error(`Telegram ${method} failed: ${data?.description || res.status}`);
  }
  return data.result as T;
}

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export type InlineKeyboard = { inline_keyboard: { text: string; callback_data?: string; url?: string }[][] };

export function sendMessage(
  chatId: number | string,
  text: string,
  options: { keyboard?: InlineKeyboard; preview?: boolean } = {},
) {
  return tg<{ message_id: number }>("sendMessage", {
    chat_id: chatId,
    text,
    parse_mode: "HTML",
    disable_web_page_preview: options.preview !== true,
    ...(options.keyboard ? { reply_markup: options.keyboard } : {}),
  });
}

export function sendPhoto(
  chatId: number | string,
  fileId: string,
  caption: string,
  keyboard?: InlineKeyboard,
) {
  return tg<{ message_id: number }>("sendPhoto", {
    chat_id: chatId,
    photo: fileId,
    caption,
    parse_mode: "HTML",
    ...(keyboard ? { reply_markup: keyboard } : {}),
  });
}

/** Upload a member receipt to Telegram without writing the file to disk or MongoDB. */
export async function sendPhotoBuffer(
  chatId: number | string,
  file: { buffer: Buffer; name: string; type: string },
  caption: string,
  keyboard?: InlineKeyboard,
) {
  const form = new FormData();
  form.set("chat_id", String(chatId));
  form.set("photo", new Blob([Uint8Array.from(file.buffer)], { type: file.type }), file.name);
  form.set("caption", caption);
  form.set("parse_mode", "HTML");
  if (keyboard) form.set("reply_markup", JSON.stringify(keyboard));
  const res = await fetch(`${API_BASE}/bot${token()}/sendPhoto`, {
    method: "POST",
    body: form,
    signal: AbortSignal.timeout(20_000),
    cache: "no-store",
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || data?.ok === false) {
    throw new Error(`Telegram sendPhoto failed: ${data?.description || res.status}`);
  }
  return data.result as { message_id: number };
}

export async function answerCallback(id: string, text: string) {
  // Telegram rejects callback IDs that have expired or were already answered.
  // That must not abort the rest of the update (the payment is often credited
  // by the time we answer), so a failed acknowledgement is only best-effort.
  try {
    await tg("answerCallbackQuery", { callback_query_id: id, text, show_alert: false });
  } catch {
    // Ignore: stale callback IDs are normal when an admin taps an old message.
  }
}

export function editMessageCaption(chatId: number | string, messageId: number, caption: string) {
  return tg("editMessageCaption", {
    chat_id: chatId,
    message_id: messageId,
    caption,
    parse_mode: "HTML",
  });
}

export function editMessageText(chatId: number | string, messageId: number, text: string) {
  return tg("editMessageText", {
    chat_id: chatId,
    message_id: messageId,
    text,
    parse_mode: "HTML",
    disable_web_page_preview: true,
  });
}

let cachedBot: { user: TgUser; at: number } | null = null;

/** Bot identity, cached for an hour. Falls back to TELEGRAM_BOT_USERNAME. */
export async function getBotUser(): Promise<TgUser | null> {
  if (cachedBot && Date.now() - cachedBot.at < 3_600_000) return cachedBot.user;
  try {
    const user = await tg<TgUser>("getMe");
    cachedBot = { user, at: Date.now() };
    return user;
  } catch (error) {
    console.error("Telegram getMe failed:", error);
    const username = process.env.TELEGRAM_BOT_USERNAME;
    return username ? { id: 0, is_bot: true, first_name: "Waste to Wealth", username } : null;
  }
}

export async function getBotUsername(): Promise<string | null> {
  return (await getBotUser())?.username || null;
}
