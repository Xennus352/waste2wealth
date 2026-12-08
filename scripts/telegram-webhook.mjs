#!/usr/bin/env node
/**
 * Register or inspect the Telegram webhook for a deployed instance.
 *
 *   npm run telegram:webhook info
 *   npm run telegram:webhook set https://your-domain.com
 *   npm run telegram:webhook delete
 */
import env from "@next/env";

env.loadEnvConfig(process.cwd());

const token = process.env.TELEGRAM_BOT_TOKEN;
const secret = process.env.TELEGRAM_WEBHOOK_SECRET;
const [action = "info", baseArg] = process.argv.slice(2);

if (!token) throw new Error("TELEGRAM_BOT_TOKEN is missing from .env.local");
if (!secret) throw new Error("TELEGRAM_WEBHOOK_SECRET is missing from .env.local");

async function tg(method, payload = {}) {
  const res = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(20000),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || data.ok === false) throw new Error(data.description || `${method} failed (${res.status})`);
  return data.result;
}

if (action === "info") {
  console.log(JSON.stringify(await tg("getWebhookInfo"), null, 2));
} else if (action === "delete") {
  await tg("deleteWebhook", { drop_pending_updates: false });
  console.log("Webhook removed. Start `npm run telegram:dev` for local polling.");
} else if (action === "set") {
  const base = (baseArg || process.env.TELEGRAM_PUBLIC_URL || process.env.NEXT_PUBLIC_APP_URL || "").replace(/\/$/, "");
  if (!/^https:\/\//.test(base)) throw new Error("Pass the public https URL, e.g. npm run telegram:webhook set https://example.com");
  await tg("setWebhook", {
    url: `${base}/api/telegram/webhook`,
    secret_token: secret,
    allowed_updates: ["message", "callback_query"],
  });
  console.log(`Webhook set → ${base}/api/telegram/webhook`);
  console.log("Stop `npm run telegram:dev` on the server when using a webhook.");
} else {
  throw new Error(`Unknown action: ${action}`);
}
