import { NextRequest, NextResponse } from "next/server";
import { getCollection, newId, withTransaction } from "@/lib/mongodb";
import { ApiError, handleApiError, requireUser } from "@/lib/api";

type OrderDoc = {
  _id: string;
  user_id: string;
  buyer_id?: string;
  seller_id: string;
  total_price: number;
  product_id: string;
  quantity: number;
  status: string;
  is_demo?: boolean;
};

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ orderId: string }> }
) {
  try {
    const user = await requireUser();
    const { orderId } = await params;
    if (!orderId) throw new ApiError("Missing orderId", 400);
    const body = await req.json();
    const action = String(body.action || "").toLowerCase();
    if (action !== "confirmed" && action !== "canceled") {
      throw new ApiError("Invalid action", 400);
    }

    return await withTransaction(async (session) => {
      const orders = await getCollection<OrderDoc>("orders");
      const order = await orders.findOne({ _id: orderId }, { session });
      if (!order) throw new ApiError("Order not found", 404);
      if (String(order.status).toLowerCase() !== "pending") {
        throw new ApiError("Order already processed", 400);
      }

      const isSeller = order.seller_id === user.id;
      const isBuyer = (order.buyer_id || order.user_id) === user.id;
      const isAdmin = user.role === "admin";
      if (!isSeller && !isBuyer && !isAdmin) throw new ApiError("Unauthorized", 403);
      if (action === "confirmed" && !isSeller && !isAdmin) throw new ApiError("Only the seller can confirm", 403);

      const now = new Date().toISOString();
      const profiles = await getCollection("profiles");
      const transactions = await getCollection("transactions");
      const notifications = await getCollection("notifications");
      const buyerId = order.buyer_id || order.user_id;
      const total = Number(order.total_price) || 0;

      if (action === "confirmed") {
        const seller = await profiles.findOne({ _id: order.seller_id }, { session });
        await profiles.updateOne({ _id: order.seller_id }, { $inc: { points: total } }, { session });
        await transactions.insertOne({
          _id: newId(),
          id: newId(),
          is_demo: !!seller?.is_demo,
          user_id: order.seller_id,
          order_id: orderId,
          counterparty_id: buyerId,
          type: "income",
          amount: total,
          status: "completed",
          created_at: now,
        }, { session });
        await notifications.insertMany([
          {
            _id: newId(),
            id: newId(),
            is_demo: !!order.is_demo,
            user_id: buyerId,
            title: "Order confirmed ✅",
            message: `Your order has been confirmed by ${user.full_name}.`,
            read: false,
            created_at: now,
          },
          {
            _id: newId(),
            id: newId(),
            is_demo: !!order.is_demo,
            user_id: order.seller_id,
            title: "Payment received 💰",
            message: `An order was confirmed. ${total} points were added to your balance.`,
            read: false,
            created_at: now,
          },
        ], { session });
      } else {
        await profiles.updateOne({ _id: buyerId }, { $inc: { points: total } }, { session });
        await transactions.insertOne({
          _id: newId(),
          id: newId(),
          is_demo: !!order.is_demo,
          user_id: buyerId,
          type: "refund",
          amount: total,
          status: "completed",
          created_at: now,
        }, { session });
        await notifications.insertMany([
          {
            _id: newId(),
            id: newId(),
            is_demo: !!order.is_demo,
          user_id: buyerId,
            title: "Order canceled",
            message: `Your order was canceled. ${total} points were refunded.`,
            read: false,
            created_at: now,
          },
          {
            _id: newId(),
            id: newId(),
            is_demo: !!order.is_demo,
          user_id: order.seller_id,
            title: "Order canceled",
            message: `An order was canceled by the buyer.`,
            read: false,
            created_at: now,
          },
        ], { session });
        // Restore stock when an order is canceled.
        await (await getCollection("products")).updateOne(
          { _id: order.product_id },
          { $inc: { quality: Number(order.quantity) || 0 } }, { session }
        );
      }

      if (isAdmin) await (await getCollection("admin_audit")).insertOne({ _id: newId(), actor_id: user.id, action, resource: "orders", target_id: orderId, reason: action === "confirmed" ? "Admin confirmed order" : "Admin canceled order and refunded buyer", created_at: now }, { session });
      await orders.updateOne(
        { _id: orderId },
        { $set: { status: action, confirmed_at: now, updated_at: now } }, { session }
      );

      return NextResponse.json({
        message:
          action === "confirmed"
            ? "Order confirmed and seller rewarded"
            : "Order canceled and points refunded",
    });
    });
  } catch (error) {
    return handleApiError(error);
  }
}
