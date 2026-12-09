import { requireFeature } from "@/lib/app-settings";
import { createHash } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { getCollection, newId, withTransaction } from "@/lib/mongodb";
import { ApiError, handleApiError, requireUser } from "@/lib/api";

type ProductDoc = {
  _id: string;
  id: string;
  ownerId: string;
  price: number;
  quality: number;
  hidden?: boolean;
  is_demo?: boolean;
};

export async function POST(req: NextRequest) {
  try {
    const actor = await requireUser();
    await requireFeature("marketplace_enabled");
    const body = await req.json();
    let user = actor;
    if (body.buyerId && body.buyerId !== actor.id) {
      if (actor.role !== "admin") throw new ApiError("Administrator access required.", 403);
      const buyer = await (await getCollection("users")).findOne({ _id: String(body.buyerId), suspended: { $ne: true }, deleted_at: { $exists: false } });
      if (!buyer) throw new ApiError("Buyer not found", 400);
      user = { id: buyer._id, email: buyer.email, full_name: buyer.full_name, role: buyer.role, is_demo: !!buyer.is_demo };
    }
    const productId = String(body.productId || "");
    const quantity = Number(body.quantity);
    const buyerInfo = body.buyerInfo || {};
    if (!productId || !Number.isSafeInteger(quantity) || quantity < 1) {
      throw new ApiError("Invalid order details.", 400);
    }

    const key = req.headers.get("idempotency-key");
    if (key && !/^[a-zA-Z0-9_-]{8,128}$/.test(key)) throw new ApiError("Invalid idempotency key", 400);
    const orderId = key ? createHash("sha256").update(user.id + ":" + key).digest("hex") : newId();
    return await withTransaction(async (session) => {
      const orders = await getCollection("orders");
      const existing = await orders.findOne({ _id: orderId }, { session });
      if (existing) {
        if (existing.product_id !== productId || existing.quantity !== quantity) throw new ApiError("Key already used for a different order", 409);
        return NextResponse.json({ message: "Order already placed", orderId });
      }
      const products = await getCollection<ProductDoc>("products");
      const product = await products.findOne({ _id: productId }, { session });
      if (!product || product.hidden) throw new ApiError("Product not found", 404);
      if (user.is_demo && !product.is_demo) throw new ApiError("Demo and real accounts cannot trade with each other.", 403);
      if ((product.quality ?? 0) < quantity) throw new ApiError("Not enough stock", 400);

      if (product.ownerId === user.id) throw new ApiError("You cannot buy your own product", 400);
      const totalPrice = Number(product.price) * quantity;
      if (!Number.isSafeInteger(totalPrice) || totalPrice < 0) throw new ApiError("Invalid price", 400);
      const profiles = await getCollection("profiles");
      const buyer = await profiles.findOne({ _id: user.id }, { session });
      if (!buyer) throw new ApiError("Failed to fetch buyer profile", 500);
      if ((buyer.points ?? 0) < totalPrice) throw new ApiError("Insufficient balance", 400);

      const stockUpdated = await products.findOneAndUpdate(
        { _id: productId, quality: { $gte: quantity } },
        { $inc: { quality: -quantity } },
        { returnDocument: "after", session }
      );
      if (!stockUpdated) throw new ApiError("Not enough stock", 400);

      const pointsUpdated = await profiles.findOneAndUpdate(
        { _id: user.id, points: { $gte: totalPrice } },
        { $inc: { points: -totalPrice } }, { session }
      );
      if (!pointsUpdated) {

        throw new ApiError("Insufficient balance", 400);
      }

      const now = new Date().toISOString();
      const transactions = await getCollection("transactions");
      const notifications = await getCollection("notifications");

      await transactions.insertOne({
        _id: newId(),
        id: newId(),
        user_id: user.id,
        is_demo: !!user.is_demo,
        type: "spend",
        order_id: orderId,
        counterparty_id: product.ownerId,
        amount: totalPrice,
        status: "completed",
        created_at: now,
      }, { session });

      await orders.insertOne({
        _id: orderId,
        id: orderId,
        user_id: user.id,
        is_demo: !!user.is_demo,
        buyer_id: user.id,
        seller_id: product.ownerId,
        product_id: productId,
        quantity,
        total_price: totalPrice,
        buyerName: String(buyerInfo.name || ""),
        buyerEmail: String(buyerInfo.email || ""),
        buyerPhone: String(buyerInfo.phone || ""),
        buyerAddress: String(buyerInfo.address || ""),
        status: "pending",
        created_at: now,
        updated_at: now,
      }, { session });

      await notifications.insertOne({
        _id: newId(),
        id: newId(),
        is_demo: !!user.is_demo,
        user_id: product.ownerId,
        title: "New Order 📦",
        message: `Buyer: ${buyerInfo.name}\nQuantity: ${quantity}\nTotal: ${totalPrice}`,
        read: false,
        created_at: now,
      }, { session });

      await notifications.insertOne({
        _id: newId(),
        id: newId(),
        is_demo: !!user.is_demo,
        user_id: user.id,
        title: "Order placed ✅",
        message: `Your order for ${quantity} item${quantity === 1 ? "" : "s"} was placed. ${totalPrice} points were reserved.`,
        read: false,
        created_at: now,
      }, { session });

      if (actor.role === "admin") await (await getCollection("admin_audit")).insertOne({ _id: newId(), actor_id: actor.id, action: "create", resource: "orders", target_id: orderId, reason: String(body.adminReason || "Administrator purchase"), created_at: now }, { session });
      return NextResponse.json({ message: "Order successful", orderId }, { status: 201 });
    });
  } catch (error) {
    return handleApiError(error);
  }
}
