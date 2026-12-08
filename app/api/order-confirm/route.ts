import { NextRequest } from "next/server";
import { POST as updateOrder } from "./[orderId]/route";
import { handleApiError } from "@/lib/api";
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    return updateOrder(new NextRequest(req.url, { method: "POST", headers: req.headers, body: JSON.stringify({ action: "confirmed" }) }), { params: Promise.resolve({ orderId: String(body.orderId || "") }) });
  } catch (error) { return handleApiError(error); }
}
