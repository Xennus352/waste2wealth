import { NextRequest, NextResponse } from "next/server";
import { pagination } from "@/lib/pagination";
import { getDb } from "@/lib/mongodb";
import { ApiError, handleApiError, requireUser } from "@/lib/api";

export async function GET(req: NextRequest) {
  try {
    const user = await requireUser();
    const requested = req.nextUrl.searchParams.get("userId");
    if (requested && requested !== user.id) throw new ApiError("Not allowed.", 403);

    const db = await getDb();
    const { paged, limit, offset } = pagination(req.nextUrl.searchParams);
    const orders = await db
      .collection("orders")
      .aggregate([
        { $match: { deleted_at: { $exists: false }, $or: [{ user_id: user.id }, { seller_id: user.id }] } },
        { $sort: { created_at: -1, _id: 1 } },
        { $skip: offset },
        { $limit: limit + (paged ? 1 : 0) },
        {
          $lookup: {
            from: "products",
            localField: "product_id",
            foreignField: "_id",
            as: "product",
          },
        },
        { $unwind: { path: "$product", preserveNullAndEmptyArrays: true } },
        {
          $lookup: {
            from: "profiles",
            localField: "seller_id",
            foreignField: "_id",
            as: "seller",
          },
        },
        { $unwind: { path: "$seller", preserveNullAndEmptyArrays: true } },
      ])
      .toArray();

    const items = orders.slice(0, limit).map(({ _id, ...order }) => ({
        id: _id,
        ...order,
        product: order.product
          ? {
              id: order.product._id,
              title: order.product.title,
              description: order.product.description,
              price: order.product.price,
              photo: order.product.photo,
            }
          : null,
        seller: order.seller
          ? { id: order.seller._id, display_name: order.seller.display_name }
          : null,
      }));
    return NextResponse.json(paged ? { items, hasMore: orders.length > limit } : { orders: items });
  } catch (error) {
    return handleApiError(error);
  }
}
