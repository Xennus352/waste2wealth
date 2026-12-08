import { NextRequest, NextResponse } from "next/server";
import { pagination, escapeSearch } from "@/lib/pagination";
import { getDb } from "@/lib/mongodb";
import { handleApiError } from "@/lib/api";

export async function GET(req: NextRequest) {
  try {
    const db = await getDb();
    const params = req.nextUrl.searchParams;
    const { paged, limit, offset } = pagination(params);
    const query = params.get("q")?.trim() || "";
    const material = params.get("material");
    const sort = params.get("sort");
    const match = { hidden: { $ne: true }, deleted_at: { $exists: false }, $and: [
      { $or: [{ quality: { $gt: 0 } }, { quality: { $exists: false } }] },
      ...(query ? [{ $or: [{ title: { $regex: escapeSearch(query), $options: "i" } }, { description: { $regex: escapeSearch(query), $options: "i" } }] }] : []),
      ...(material ? [{ tags: { $regex: `^${escapeSearch(material)}$`, $options: "i" } }] : []),
    ] };
    const products = await db
      .collection("products")
      .aggregate([
        { $match: match },
        { $sort: sort === "price" ? { price: 1, _id: 1 } : { updated_at: sort === "old" ? 1 : -1, _id: 1 } },
        { $skip: offset },
        { $limit: limit + (paged ? 1 : 0) },
        {
          $lookup: {
            from: "profiles",
            localField: "ownerId",
            foreignField: "_id",
            pipeline: [{ $project: { id: 1, display_name: 1, full_name: 1, avatar_url: 1 } }],
            as: "owner",
          },
        },
        { $unwind: { path: "$owner", preserveNullAndEmptyArrays: true } },
      ])
      .toArray();

    const hasMore = products.length > limit;
    const items = products.slice(0, limit).map(({ _id, ...product }) => ({ id: _id, ...product }));
    return NextResponse.json(paged ? { items, hasMore } : items);

  } catch (error) {
    return handleApiError(error);
  }
}
