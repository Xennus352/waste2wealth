import { NextRequest, NextResponse } from "next/server";
import { requireUser, handleApiError } from "@/lib/api";
import { pagination } from "@/lib/pagination";
import { getCollection } from "@/lib/mongodb";
export async function GET(req: NextRequest) {
  try {
    const user = await requireUser();
    const { limit, offset } = pagination(req.nextUrl.searchParams);
    const rows = await (await getCollection("transactions")).aggregate([
      { $match: { user_id: user.id } }, { $sort: { created_at: -1, _id: 1 } }, { $skip: offset }, { $limit: limit + 1 },
      { $lookup: { from: "orders", localField: "order_id", foreignField: "_id", pipeline: [{ $project: { product_id: 1 } }], as: "order" } },
      { $lookup: { from: "products", localField: "order.product_id", foreignField: "_id", pipeline: [{ $project: { title: 1, photo: 1 } }], as: "product" } },
      { $lookup: { from: "profiles", localField: "counterparty_id", foreignField: "_id", pipeline: [{ $project: { display_name: 1 } }], as: "counterparty" } },
    ]).toArray();
    return NextResponse.json({ items: rows.slice(0, limit).map(({ _id, order, product, counterparty, ...row }) => { void order; return { ...row, id: _id, product: product[0] ? { title: product[0].title, photo: product[0].photo } : null, counterparty: counterparty[0]?.display_name || null }; }), hasMore: rows.length > limit });
  } catch (error) { return handleApiError(error); }
}
