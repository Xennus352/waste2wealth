import { getCollection, newId, withTransaction } from "./mongodb";
import {
  answerCallback,
  editMessageCaption,
  editMessageText,
  escapeHtml,
  sendMessage,
  sendPhoto,
  sendPhotoBuffer,
  tg,
} from "./telegram";
import {
  attachChat,
  getAdminChatIds,
  getLinkByChat,
  getLinkByUser,
  getLinkByCode,
  getPaymentDetails,
  payments,
  setPaymentDetails,
  setPendingPackage,
  type TelegramLink,
  type TelegramPayment,
} from "./telegram-store";
import { formatMmk, packageById, pointPackages, pointsRateMmk } from "./telegram-points";

type TgFrom = { id: number; is_bot?: boolean; first_name?: string; username?: string };

export type TelegramUpdate = {
  update_id: number;
  message?: {
    message_id: number;
    from?: TgFrom;
    chat: { id: number; type: string };
    text?: string;
    caption?: string;
    photo?: { file_id: string; file_size?: number }[];
    document?: { file_id: string; mime_type?: string; file_name?: string };
  };
  callback_query?: {
    id: string;
    from: TgFrom;
    message?: { message_id: number; chat: { id: number } };
    data?: string;
  };
};

const MENU = {
  buy: "🪙 Buy points",
  help: "ℹ️ Help",
};

function packageKeyboard() {
  const rows = pointPackages().map((pkg) => ({
    text: `${pkg.points.toLocaleString("en-US")} pts · ${formatMmk(pkg.mmk)}`,
    callback_data: `pkg:${pkg.id}`,
  }));
  const keyboard: { text: string; callback_data?: string; url?: string }[][] = [];
  for (let i = 0; i < rows.length; i += 2) keyboard.push(rows.slice(i, i + 2));
  keyboard.push([{ text: "✅ I sent the receipt", callback_data: "receipt:help" }]);
  return { inline_keyboard: keyboard };
}

async function profileFor(userId: string) {
  const profiles = await getCollection<{ _id: string; points?: number; display_name?: string }>("profiles");
  return profiles.findOne({ _id: userId });
}

async function userFor(userId: string) {
  const users = await getCollection<{ _id: string; email?: string; role?: string; full_name?: string }>("users");
  return users.findOne({ _id: userId });
}

function isAdminChat(link: TelegramLink | null, chatId: number): boolean {
  const envId = Number(process.env.TELEGRAM_ADMIN_CHAT_ID);
  return !!link?.is_admin || (Number.isFinite(envId) && envId !== 0 && envId === chatId);
}

async function paymentInstructions(pointsLine: string): Promise<string> {
  const details = await getPaymentDetails();
  return [
    `💳 <b>${escapeHtml(pointsLine)}</b>`,
    "",
    details
      ? `Send <b>${escapeHtml(details)}</b>`
      : "The admin has not added payment details yet. Please ask the admin in this chat.",
    "",
    "Then send a <b>photo of your transfer receipt</b> here (or the receipt PDF).",
    "ပြီးရင် ငွေလွှဲပြေစာပုံကို ဒီ chat ထဲ ပို့ပါ။",
  ].join("\n");
}

async function menuText(link: TelegramLink): Promise<string> {
  const profile = await profileFor(link.user_id);
  return [
    "🌿 <b>Waste to Wealth · points</b>",
    "",
    `Your balance: <b>${(profile?.points || 0).toLocaleString("en-US")} points</b>`,
    `Rate: ${pointsRateMmk()} MMK = 1 point`,
    "",
    "Tap a package, pay, then send your receipt photo here.",
    "Admin approves it and the points appear in your account automatically.",
    "",
    "အစီအစဉ်တစ်ခုကို ရွေးပြီး ငွေလွှဲကာ ပြေစာပုံ ပို့ပါ။ Admin အတည်ပြုပြီးပါက ပွိုင့်များ အလိုအလျောက် ဝင်ပါမည်။",
  ].join("\n");
}

async function sendMenu(chatId: number, link: TelegramLink) {
  await sendMessage(chatId, await menuText(link), { keyboard: packageKeyboard() });
}

async function handleStart(m: NonNullable<TelegramUpdate["message"]>) {
  const chatId = m.chat.id;
  const from = m.from;
  const payload = (m.text || "").split(/\s+/)[1] || "";

  if (payload.startsWith("link_")) {
    const code = payload.slice(5);
    const link = await getLinkByCode(code);
    if (!link || !from) {
      await sendMessage(
        chatId,
        "This link has expired. Open the app → <b>Exchange points → Buy points</b> and try again.",
      );
      return;
    }
    const user = await userFor(link.user_id);
    if (!user) {
      await sendMessage(chatId, "This account no longer exists.");
      return;
    }
    await attachChat({
      userId: link.user_id,
      chatId,
      username: from.username || null,
      firstName: from.first_name || null,
      isAdmin: user.role === "admin",
    });
    const fresh = (await getLinkByChat(chatId)) || link;
    await sendMessage(
      chatId,
      [
        `✅ <b>Connected to your account</b>${user.full_name ? `, ${escapeHtml(user.full_name)}` : ""}.`,
        "သင့်အကောင့်နှင့် ချိတ်ဆက်ပြီးပါပြီ။",
        user.role === "admin" ? "\nYou are an admin: receipts will arrive here for approval." : "",
      ].join("\n"),
    );
    await sendMenu(chatId, fresh);
    return;
  }

  if (payload.startsWith("buy_")) {
    const pkg = packageById(payload.slice(4));
    const existing = await getLinkByChat(chatId);
    if (!existing) {
      await sendMessage(
        chatId,
        "Connect your account first: open the app → <b>Exchange points → Buy points</b> → <b>Connect Telegram</b>.",
      );
      return;
    }
    if (!pkg) {
      await sendMenu(chatId, existing);
      return;
    }
    await setPendingPackage(existing.user_id, pkg.id);
    await sendMessage(
      chatId,
      await paymentInstructions(`${pkg.points.toLocaleString("en-US")} points — ${formatMmk(pkg.mmk)}`),
    );
    return;
  }

  const existing = await getLinkByChat(chatId);
  if (existing) {
    await sendMenu(chatId, existing);
    return;
  }  await sendMessage(
    chatId,
    [
      "👋 <b>Waste to Wealth bot</b>",
      "",
      "This bot tops up your points and delivers payment receipts to an admin.",
      "First connect your account: open the app → <b>Exchange points → Buy points</b> → <b>Connect Telegram</b>.",
      "",
      "ပွိုင့်ဝယ်ယူရန် အက်ပ်ထဲမှ သင့်အကောင့်ကို အရင်ချိတ်ဆက်ပါ။",
    ].join("\n"),
  );
}

async function handleBuy(chatId: number) {
  const link = await getLinkByChat(chatId);
  if (!link) {
    await sendMessage(chatId, "Connect your account from the app first (Exchange points → Buy points).");
    return;
  }
  await setPendingPackage(link.user_id, null);
  await sendMenu(chatId, link);
}

async function handleBalance(chatId: number) {
  const link = await getLinkByChat(chatId);
  if (!link) {
    await sendMessage(chatId, "Connect your account from the app first (Exchange points → Buy points).");
    return;
  }
  const profile = await profileFor(link.user_id);
  await sendMessage(
    chatId,
    `💰 Balance: <b>${(profile?.points || 0).toLocaleString("en-US")} points</b>\n\nBuy more with /buy.`,
    { keyboard: { inline_keyboard: [[{ text: MENU.buy, callback_data: "menu:buy" }]] } },
  );
}

async function handleSetPay(m: NonNullable<TelegramUpdate["message"]>, link: TelegramLink | null) {
  const chatId = m.chat.id;
  if (!isAdminChat(link, chatId)) {
    await sendMessage(chatId, "Only an admin can set payment details.");
    return;
  }
  const value = (m.text || "").replace(/^\/setpay(@\w+)?\s*/i, "").trim();
  if (!value) {
    await sendMessage(
      chatId,
      "Usage: <code>/setpay KBZPay 09xxxxxxxx (Waste to Wealth)</code>\nThe same text is shown to members in the bot and the website.",
    );
    return;
  }
  await setPaymentDetails(value, link?.user_id || `telegram:${chatId}`);
  await sendMessage(chatId, `✅ Payment details saved:\n<b>${escapeHtml(value)}</b>`);
}

async function handlePending(chatId: number, link: TelegramLink | null) {
  if (!isAdminChat(link, chatId)) {
    await sendMessage(chatId, "Only an admin can review payments.");
    return;
  }
  const rows = await (await payments())
    .find({ status: "pending" })
    .sort({ created_at: 1 })
    .limit(10)
    .toArray();
  if (!rows.length) {
    await sendMessage(chatId, "No pending payments. 🌿");
    return;
  }
  for (const row of rows) {
    await sendMessage(chatId, await adminCaption(row), {
      keyboard: {
        inline_keyboard: [
          [
            { text: "✅ Approve", callback_data: `ok:${row._id}` },
            { text: "❌ Reject", callback_data: `no:${row._id}` },
          ],
        ],
      },
    });
  }
}

async function adminCaption(payment: TelegramPayment): Promise<string> {
  const user = await userFor(payment.user_id);
  const profile = await profileFor(payment.user_id);
  return [
    `💳 <b>Points top-up — ${escapeHtml(payment.status)}</b>`,
    "",
    `Account name: <b>${escapeHtml(profile?.display_name || user?.full_name || "Member")}</b>`,
    user?.email ? `Login email: ${escapeHtml(user.email)}` : "",
    `Member account ID: <code>${escapeHtml(payment.user_id)}</code>`,
    `Requested: <b>${payment.points.toLocaleString("en-US")} points</b> · ${formatMmk(payment.mmk)}`,
    `Request: <code>${payment._id.slice(0, 8)}</code>`,
    "",
    "Check the receipt, then approve or reject.",
  ]
    .filter(Boolean)
    .join("\n");
}

async function handleReceipt(m: NonNullable<TelegramUpdate["message"]>) {
  const chatId = m.chat.id;
  const link = await getLinkByChat(chatId);
  if (!link) {
    await sendMessage(
      chatId,
      "Connect your account first: app → <b>Exchange points → Buy points</b> → <b>Connect Telegram</b>.",
    );
    return;
  }

  const photo = m.photo?.[m.photo.length - 1];
  const document = m.document;
  const isImageDoc = !!document?.mime_type?.startsWith("image/");
  const isPdf = document?.mime_type === "application/pdf";
  if (!photo && !isImageDoc && !isPdf) {
    await sendMessage(chatId, "Please send the payment receipt as a photo or PDF.");
    return;
  }

  let pkg = link.pending_package ? packageById(link.pending_package) : null;
  if (!pkg) {
    const digits = (m.caption || "").match(/\d{2,6}/);
    if (digits) pkg = pointPackages().find((item) => item.points === Number(digits[0])) || null;
  }
  if (!pkg) {
    await sendMessage(chatId, "First choose how many points you are buying:", {
      keyboard: packageKeyboard(),
    });
    return;
  }

  if (link.pending_package) await setPendingPackage(link.user_id, null);

  const now = new Date().toISOString();
  const payment: TelegramPayment = {
    _id: newId(),
    user_id: link.user_id,
    chat_id: chatId,
    points: pkg.points,
    mmk: pkg.mmk,
    status: "pending",
    note: m.caption || null,
    created_at: now,
    updated_at: now,
  };
  await (await payments()).insertOne(payment);

  const admins = await getAdminChatIds();
  let delivered = 0;
  for (const adminChat of admins) {
    try {
      const caption = await adminCaption(payment);
      const keyboard = {
        inline_keyboard: [
          [
            { text: "✅ Approve", callback_data: `ok:${payment._id}` },
            { text: "❌ Reject", callback_data: `no:${payment._id}` },
          ],
        ],
      };
      let sent: { message_id: number } | null = null;
      if (photo) {
        sent = await sendPhoto(adminChat, photo.file_id, caption, keyboard);
      } else if (document) {
        await tg("forwardMessage", {
          chat_id: adminChat,
          from_chat_id: chatId,
          message_id: m.message_id,
        });
        sent = await sendMessage(adminChat, caption, { keyboard });
      }
      delivered += 1;
      if (sent) {
        await (await payments()).updateOne(
          { _id: payment._id },
          { $set: { admin_chat_id: adminChat, admin_message_id: sent.message_id } },
        );
      }
    } catch (error) {
      console.error("Could not notify admin", adminChat, error);
    }
  }

  await sendMessage(
    chatId,
    delivered
      ? [
          "🧾 <b>Receipt received.</b>",
          `${pkg.points.toLocaleString("en-US")} points · ${formatMmk(pkg.mmk)}`,
          "An admin will check it now. You will get a message when it is approved.",
          "",
          "ပြေစာရရှိပါပြီ။ Admin စစ်ဆေးပြီးပါက ပွိုင့်များ အလိုအလျောက် ဝင်ပါမည်။",
        ].join("\n")
      : [
          "🧾 <b>Receipt received.</b>",
          "No admin is connected yet, so the review is queued. Please contact the admin directly.",
          "",
          "Admin မချိတ်ဆက်ရသေးပါ။ Admin ကို တိုက်ရိုက် ဆက်သွယ်ပါ။",
        ].join("\n"),
  );
}

async function creditPurchase(payment: TelegramPayment, adminChat: number, adminName: string) {
  await withTransaction(async (session) => {
    const claimed = await (await payments()).findOneAndUpdate(
      { _id: payment._id, status: "pending" },
      {
        $set: {
          status: "approved",
          reviewed_at: new Date().toISOString(),
          reviewed_by: adminChat,
          reviewed_by_name: adminName,
          updated_at: new Date().toISOString(),
        },
      },
      { session, returnDocument: "after" },
    );
    if (!claimed) throw new Error("ALREADY_REVIEWED");

    const now = new Date().toISOString();
    const profiles = await getCollection("profiles");
    const profile = await profiles.findOneAndUpdate(
      { _id: payment.user_id },
      { $inc: { points: payment.points }, $set: { updated_at: now } },
      { session, returnDocument: "after" },
    );
    if (!profile) throw new Error("NO_PROFILE");

    await (await getCollection("transactions")).insertOne(
      {
        _id: newId(),
        id: newId(),
        is_demo: !!profile.is_demo,
        user_id: payment.user_id,
        type: "points_purchase",
        amount: payment.points,
        status: "completed",
        reason: `Points purchase · Telegram top-up (${formatMmk(payment.mmk)})`,
        created_at: now,
      },
      { session },
    );

    await (await getCollection("notifications")).insertOne(
      {
        _id: newId(),
        id: newId(),
        is_demo: !!profile.is_demo,
        user_id: payment.user_id,
        title: "Points added ✅",
        message: `${payment.points.toLocaleString("en-US")} points were added after your payment was approved.`,
        read: false,
        created_at: now,
      },
      { session },
    );
  });
}

export async function sendWebPaymentReceipt(input: {
  userId: string;
  points: number;
  mmk: number;
  file: { buffer: Buffer; name: string; type: string };
}): Promise<void> {
  const admins = await getAdminChatIds();
  if (!admins.length) throw new Error("Telegram admin chat is not configured.");
  const profile = await profileFor(input.userId);
  if (!profile) throw new Error("Member profile was not found.");
  const memberLink = await getLinkByUser(input.userId);
  const activeRequests = await (await payments()).countDocuments({ user_id: input.userId, status: "pending" });
  if (activeRequests >= 5) throw new Error("You already have several payments waiting for review.");

  const now = new Date().toISOString();
  const payment: TelegramPayment = {
    _id: newId(),
    user_id: input.userId,
    chat_id: memberLink?.chat_id || 0,
    points: input.points,
    mmk: input.mmk,
    status: "pending",
    note: "Submitted from the website",
    created_at: now,
    updated_at: now,
  };
  await (await payments()).insertOne(payment);
  const keyboard = {
    inline_keyboard: [[
      { text: "✅ Approve", callback_data: `ok:${payment._id}` },
      { text: "❌ Reject", callback_data: `no:${payment._id}` },
    ]],
  };
  let delivered = 0;
  for (const adminChat of admins) {
    try {
      const sent = await sendPhotoBuffer(adminChat, input.file, await adminCaption(payment), keyboard);
      delivered += 1;
      await (await payments()).updateOne(
        { _id: payment._id },
        { $set: { admin_chat_id: adminChat, admin_message_id: sent.message_id } },
      );
    } catch (error) {
      console.error("Could not deliver website receipt to admin", adminChat, error);
    }
  }
  if (!delivered) {
    await (await payments()).deleteOne({ _id: payment._id, status: "pending" });
    throw new Error("Telegram could not deliver the receipt. Please try again.");
  }
}

async function handleCallback(q: NonNullable<TelegramUpdate["callback_query"]>) {
  const data = q.data || "";
  const chatId = q.message?.chat.id;
  const link = await getLinkByChat(q.from.id);
  if (!chatId) return answerCallback(q.id, "This action needs a chat.");

  if (data === "menu:buy") {
    await answerCallback(q.id, "Opening packages");
    return handleBuy(chatId);
  }
  if (data === "receipt:help") {
    await answerCallback(q.id, "Send a photo of your receipt");
    await sendMessage(chatId, "Choose a package first, pay, then send the receipt photo here.");
    return;
  }
  if (data.startsWith("pkg:")) {
    const pkg = packageById(data.slice(4));
    if (!pkg) return answerCallback(q.id, "Unknown package");
    if (!link) {
      await answerCallback(q.id, "Connect your account first");
      return sendMessage(chatId, "Connect your account from the app first (Exchange points → Buy points).");
    }
    await setPendingPackage(link.user_id, pkg.id);
    await answerCallback(q.id, `${pkg.points} points selected`);
    await sendMessage(chatId, await paymentInstructions(`${pkg.points.toLocaleString("en-US")} points — ${formatMmk(pkg.mmk)}`));
    return;
  }

  if (data.startsWith("ok:") || data.startsWith("no:")) {
    const approve = data.startsWith("ok:");
    const id = data.slice(3);
    if (!isAdminChat(link, q.from.id)) {
      await answerCallback(q.id, "Only an admin can approve payments.");
      return;
    }
    const payment = await (await payments()).findOne({ _id: id });
    if (!payment || payment.status !== "pending") {
      await answerCallback(q.id, "This payment was already reviewed.");
      return;
    }
    const adminName = q.from.first_name || link?.first_name || "Admin";

    if (approve) {
      try {
        await creditPurchase(payment, q.from.id, adminName);
      } catch (error) {
        const message = (error as Error).message;
        await answerCallback(q.id, message === "ALREADY_REVIEWED" ? "Already reviewed" : "Could not credit points");
        return;
      }
      await answerCallback(q.id, `Approved · +${payment.points} points`);
      if (payment.chat_id) await sendMessage(
        payment.chat_id,
        [
          "✅ <b>Payment approved!</b>",
          `+${payment.points.toLocaleString("en-US")} points added to your balance.`,
          "",
          "ငွေပေးချေမှု အတည်ပြုပြီးပါပြီ။ ပွိုင့်များ သင့်အကောင့်ထဲ ဝင်ပါပြီ။",
        ].join("\n"),
      );
      const messageId = q.message?.message_id || payment.admin_message_id;
      const messageChat = q.message?.chat.id || payment.admin_chat_id;
      if (messageId && messageChat) {
        const caption = `${await adminCaption({ ...payment, status: "approved" })}\n\n✅ <b>Approved</b> by ${escapeHtml(adminName)}`;
        await editMessageCaption(messageChat, messageId, caption)
          .catch(() => editMessageText(messageChat, messageId, caption).catch(() => undefined));
      }
    } else {
      await (await getCollection("telegram_rejection_drafts")).updateOne(
        { _id: String(q.from.id) },
        { $set: {
          payment_id: id,
          admin_chat_id: q.message?.chat.id || chatId,
          admin_message_id: q.message?.message_id || null,
          updated_at: new Date().toISOString(),
        } },
        { upsert: true },
      );
      await answerCallback(q.id, "Send the rejection reason in a message");
      await sendMessage(q.from.id,
        `Please send the reason for rejecting request <code>${escapeHtml(id.slice(0, 8))}</code>. The member will see this reason. Send /cancel to stop.`,
      );
      return;
    }
    return;
  }

  await answerCallback(q.id, "Unknown action");
}

/** Process one Telegram update. Safe to call twice for the same update. */
export async function handleTelegramUpdate(update: TelegramUpdate): Promise<void> {
  const updates = await getCollection("telegram_updates");
  const key = String(update.update_id);
  if (await updates.findOne({ _id: key })) return;

  if (update.callback_query) {
      await handleCallback(update.callback_query);
    } else if (update.message) {
      const m = update.message;
      if (m.chat.type !== "private") {
        await sendMessage(m.chat.id, "Please message me privately to buy points.");
      } else {
        const text = (m.text || "").trim();
        const link = await getLinkByChat(m.chat.id);
        const rejectionDrafts = await getCollection<{
          _id: string; payment_id: string; admin_chat_id?: number; admin_message_id?: number | null;
        }>("telegram_rejection_drafts");
        const rejectionDraft = isAdminChat(link, m.chat.id) ? await rejectionDrafts.findOne({ _id: String(m.chat.id) }) : null;
        if (rejectionDraft && text === "/cancel") {
          await rejectionDrafts.deleteOne({ _id: String(m.chat.id) });
          await sendMessage(m.chat.id, "Rejection cancelled.");
        } else if (rejectionDraft && text && !text.startsWith("/")) {
          const reason = text.slice(0, 500).trim();
          const result = await (await payments()).findOneAndUpdate(
            { _id: rejectionDraft.payment_id, status: "pending" },
            {
              $set: {
                status: "rejected",
                rejection_reason: reason,
                reviewed_at: new Date().toISOString(),
                reviewed_by: m.from?.id || m.chat.id,
                reviewed_by_name: m.from?.first_name || link?.first_name || "Admin",
                updated_at: new Date().toISOString(),
              },
            },
            { returnDocument: "after" },
          );
          await rejectionDrafts.deleteOne({ _id: String(m.chat.id) });
          if (!result) {
            await sendMessage(m.chat.id, "This payment was already reviewed.");
          } else {
            if (result.chat_id) {
              await sendMessage(result.chat_id,
                `❌ <b>Payment rejected.</b> Your points were not added.\nReason: ${escapeHtml(reason)}\n\nပြေစာကို အတည်ပြု၍ မရပါ။ အကြောင်းရင်း - ${escapeHtml(reason)}`,
              );
            }
            const messageId = rejectionDraft.admin_message_id || result.admin_message_id;
            const adminMessageChat = rejectionDraft.admin_chat_id || result.admin_chat_id;
            const caption = `${await adminCaption(result)}\n\n❌ <b>Rejected</b>\nReason: ${escapeHtml(reason)}`;
            if (messageId && adminMessageChat) await editMessageCaption(adminMessageChat, messageId, caption)
              .catch(() => editMessageText(adminMessageChat, messageId, caption).catch(() => undefined));
            await sendMessage(m.chat.id, "Rejection saved and sent to the member.");
          }
        } else if (text.startsWith("/start")) {
          await handleStart(m);
        } else if (/^\/(buy|points)(@\w+)?/i.test(text)) {
          await handleBuy(m.chat.id);
        } else if (/^\/balance(@\w+)?/i.test(text)) {
          await handleBalance(m.chat.id);
        } else if (/^\/setpay(@\w+)?/i.test(text)) {
          await handleSetPay(m, link);
        } else if (/^\/pending(@\w+)?/i.test(text)) {
          await handlePending(m.chat.id, link);
        } else if (/^\/chatid(@\w+)?/i.test(text)) {
          await sendMessage(m.chat.id, `Chat ID: <code>${m.chat.id}</code>`);
        } else if (/^\/(help|start)(@\w+)?/i.test(text)) {
          await sendMessage(
            m.chat.id,
            [
              "<b>Commands</b>",
              "/buy — points packages",
              "/balance — your points",
              "/pending — review pending payments (admin)",
              "/setpay — set payment details (admin)",
              "/chatid — show this chat id",
            ].join("\n"),
          );
        } else if (m.photo || m.document) {
          await handleReceipt(m);
        } else {
          const existing = link;
          if (existing) await sendMenu(m.chat.id, existing);
          else await handleStart(m);
        }
      }
    }

  await updates.updateOne(
    { _id: key },
    { $setOnInsert: { received_at: new Date().toISOString() } },
    { upsert: true },
  );
}
