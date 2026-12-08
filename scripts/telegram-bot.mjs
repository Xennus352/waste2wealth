#!/usr/bin/env node
/**
 * Local Telegram bot runner.
 *
 * Telegram cannot reach http://localhost, so this worker long-polls the Bot API
 * and forwards every update to the app's webhook route, which holds all the
 * logic. Use it for local development; on a deployed server use
 * `npm run telegram:webhook set` instead and stop this worker.
 */
import env from "@next/env";
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";

env.loadEnvConfig(process.cwd());

const token = process.env.TELEGRAM_BOT_TOKEN;
const secret = process.env.TELEGRAM_WEBHOOK_SECRET;
const appUrl = (process.env.TELEGRAM_APP_URL || process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000").replace(/\/$/, "");
const offsetFile = path.join(process.cwd(), "data", "telegram-offset.json");

if (!token) throw new Error("TELEGRAM_BOT_TOKEN is missing from .env.local");
if (!secret) throw new Error("TELEGRAM_WEBHOOK_SECRET is missing from .env.local");

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function tg(method, payload = {}, timeout = 20000) {
  const res = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(timeout),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || data.ok === false) throw new Error(data.description || `${method} failed (${res.status})`);
  return data.result;
}

async function readOffset() {
  try {
    const raw = JSON.parse(await readFile(offsetFile, "utf8"));
    return Number(raw.offset) || 0;
  } catch {
    return 0;
  }
}

async function saveOffset(offset) {
  await writeFile(offsetFile, JSON.stringify({ offset, updated_at: new Date().toISOString() }), "utf8");
}

async function forward(update) {
  const res = await fetch(`${appUrl}/api/telegram/webhook`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-telegram-bot-api-secret-token": secret },
    body: JSON.stringify(update),
    signal: AbortSignal.timeout(60000),
  });
  if (!res.ok) throw new Error(`app webhook answered ${res.status}`);
}

async function main() {
  const me = await tg("getMe");
  await tg("deleteWebhook", { drop_pending_updates: false }).catch(() => {});
  console.log(`Telegram bot @${me.username} polling → ${appUrl}`);

  let offset = await readOffset();
  let stopping = false;
  for (const signal of ["SIGINT", "SIGTERM"]) {
    process.on(signal, () => {
      stopping = true;
      console.log("\nStopping bot runner…");
    });
  }

  while (!stopping) {
    let updates = [];
    try {
      updates = await tg(
        "getUpdates",
        { offset, timeout: 30, allowed_updates: ["message", "callback_query"] },
        40000,
      );
    } catch (error) {
      console.error("getUpdates failed:", error.message);
      await sleep(5000);
      continue;
    }

    for (const update of updates) {
      try {
        await forward(update);
        offset = update.update_id + 1;
        await saveOffset(offset);
      } catch (error) {
        console.error(`update ${update.update_id} failed: ${error.message}`);
        await sleep(5000);
        // Do not advance the offset: retry the same update next round.
        continue;
      }
    }
  }
  process.exit(0);
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
