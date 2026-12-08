import { NextRequest, NextResponse } from "next/server";
import { ApiError, handleApiError, requireUser } from "@/lib/api";
import { sendWebPaymentReceipt } from "@/lib/telegram-bot";
import { pointsRateMmk } from "@/lib/telegram-points";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_RECEIPT_BYTES = 5 * 1024 * 1024;

function supportedImage(file: File): boolean {
  if (file.type === "image/jpeg") return true;
  if (file.type === "image/png") return true;
  if (file.type === "image/webp") return true;
  return false;
}

function validateImage(bytes: Buffer, mime: string): boolean {
  if (mime === "image/jpeg") return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  if (mime === "image/png") return bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
  if (mime === "image/webp") return bytes.subarray(0, 4).toString("ascii") === "RIFF" && bytes.subarray(8, 12).toString("ascii") === "WEBP";
  return false;
}

export async function POST(req: NextRequest) {
  try {
    const user = await requireUser();
    const form = await req.formData();
    const points = Number(form.get("points"));
    const file = form.get("receipt");
    if (!Number.isSafeInteger(points) || points < 1 || points > 100_000) {
      throw new ApiError("Enter a whole point amount from 1 to 100,000.", 400);
    }
    if (!(file instanceof File)) throw new ApiError("Choose a receipt image first.", 400);
    if (!supportedImage(file)) throw new ApiError("Upload a JPG, PNG or WebP receipt image.", 400);
    if (file.size < 1 || file.size > MAX_RECEIPT_BYTES) {
      throw new ApiError("Receipt images must be smaller than 5 MB.", 400);
    }
    const buffer = Buffer.from(await file.arrayBuffer());
    if (!validateImage(buffer, file.type)) throw new ApiError("The selected file is not a valid image.", 400);

    const mmk = points * pointsRateMmk();
    if (!Number.isSafeInteger(mmk)) throw new ApiError("The amount is too large.", 400);
    await sendWebPaymentReceipt({
      userId: user.id,
      points,
      mmk,
      file: { buffer, type: file.type, name: file.name || "payment-receipt" },
    });
    return NextResponse.json({ ok: true, points, mmk, status: "pending" });
  } catch (error) {
    return handleApiError(error);
  }
}
