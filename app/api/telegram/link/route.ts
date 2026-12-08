import { NextResponse } from "next/server";
import { requireUser, handleApiError } from "@/lib/api";
import { getBotUsername } from "@/lib/telegram";
import {
  ensureLinkCode,
  getLinkByUser,
  getPaymentDetails,
  listUserPayments,
} from "@/lib/telegram-store";
import { formatMmk, pointPackages, pointsRateMmk } from "@/lib/telegram-points";

export const dynamic = "force-dynamic";

async function payload(userId: string, includeUrl: boolean) {
  const [link, paymentDetails, recent, botUsername] = await Promise.all([
    getLinkByUser(userId),
    getPaymentDetails(),
    listUserPayments(userId, 5),
    getBotUsername(),
  ]);

  let url: string | null = null;
  if (includeUrl && botUsername) {
    const code = await ensureLinkCode(userId);
    url = `https://t.me/${botUsername}?start=link_${code}`;
  }

  return {
    linked: !!link?.chat_id,
    telegramUsername: link?.telegram_username || null,
    isTelegramAdmin: !!link?.is_admin,
    botUsername,
    botUrl: botUsername ? `https://t.me/${botUsername}` : null,
    url,
    rate: pointsRateMmk(),
    packages: pointPackages().map((pkg) => ({ ...pkg, priceLabel: formatMmk(pkg.mmk) })),
    paymentDetails,
    recent: recent.map((row) => ({
      id: row._id,
      points: row.points,
      mmk: row.mmk,
      status: row.status,
      rejection_reason: row.rejection_reason || null,
      created_at: row.created_at,
    })),
  };
}

export async function GET() {
  try {
    const user = await requireUser();
    return NextResponse.json(await payload(user.id, false));
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST() {
  try {
    const user = await requireUser();
    return NextResponse.json(await payload(user.id, true));
  } catch (error) {
    return handleApiError(error);
  }
}
