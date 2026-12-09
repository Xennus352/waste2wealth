import { adminCrud } from "@/lib/admin-crud";
import { createHash } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import type { ObjectId } from "mongodb";
import { ApiError, handleApiError } from "@/lib/api";
import { requireAdmin } from "@/lib/admin";
import { getCollection, getDb, newId, withTransaction } from "@/lib/mongodb";
import { escapeSearch, pagination } from "@/lib/pagination";

const resources = { users: "users", products: "products", posts: "posts", orders: "orders", transactions: "transactions", comments: "comments", notifications: "notifications", settings: "settings", audit: "admin_audit" } as const;
type Resource = keyof typeof resources;
export async function GET(req: NextRequest) {
  try {
    await requireAdmin();
    const db = await getDb();
    const params = req.nextUrl.searchParams;
    const resource = params.get("resource") || "overview";
    if (resource === "overview") {
      const counts = await Promise.all(Object.entries(resources).map(async ([key, collection]) => [key, await db.collection(collection).countDocuments({ deleted_at: { $exists: false } })]));
      const demo = await Promise.all(Object.entries(resources).filter(([key]) => key !== "audit").map(async ([key, collection]) => [key, await db.collection(collection).countDocuments({ is_demo: true, deleted_at: { $exists: false } })]));
      const [materials, pendingOrders, settings, recentActivity] = await Promise.all([
        db.collection("products").aggregate([{ $match: { hidden: { $ne: true }, deleted_at: { $exists: false } } }, { $unwind: "$tags" }, { $group: { _id: "$tags", count: { $sum: 1 } } }, { $sort: { count: -1, _id: 1 } }]).toArray(),
        db.collection("orders").countDocuments({ status: "pending", deleted_at: { $exists: false } }),
        db.collection("settings").find({ deleted_at: { $exists: false } }, { projection: { key: 1, value: 1 } }).toArray(),
        db.collection("admin_audit").aggregate([{ $sort: { created_at: -1, _id: -1 } }, { $limit: 5 }, { $lookup: { from: "users", localField: "actor_id", foreignField: "_id", pipeline: [{ $project: { full_name: 1 } }], as: "actor" } }, { $project: { action: 1, resource: 1, created_at: 1, reason: 1, "actor.full_name": 1 } }]).toArray(),
      ]);
      return NextResponse.json({ counts: Object.fromEntries(counts), demo: Object.fromEntries(demo), pendingOrders, materials: materials.map(row => ({ name: row._id, count: row.count })), features: Object.fromEntries(["registration_enabled", "community_enabled", "marketplace_enabled"].map(key => [key, settings.find(row => row.key === key)?.value !== false])), recentActivity: recentActivity.map(({ _id, actor, ...row }) => ({ id: _id, ...row, actor: actor[0]?.full_name || "System" })) });
    }
    if (!Object.prototype.hasOwnProperty.call(resources, resource)) throw new ApiError("Unknown resource", 400);
    const { paged, page, pageSize, limit, offset } = pagination(params);
    const search = escapeSearch(params.get("q") || "");
    const id = params.get("id");
    const filter = { ...(params.get("archived") === "1" ? {} : { deleted_at: { $exists: false } }), ...(id ? { _id: id as unknown as ObjectId } : {}), ...(params.get("demo") === "1" ? { is_demo: true } : {}), ...(search ? { $or: ["full_name", "email", "title", "description", "buyerName", "reason", "user_id", "content", "message", "key"].map(field => ({ [field]: { $regex: search, $options: "i" } })) } : {}) };
    const state = params.get("state") || "all";
    const stateFilter = state === "suspended" && resource === "users" ? { suspended: true } : state === "active" && resource === "users" ? { suspended: { $ne: true } } : state === "hidden" && ["products", "posts"].includes(resource) ? { hidden: true } : state === "active" && ["products", "posts"].includes(resource) ? { hidden: { $ne: true } } : ["pending", "confirmed", "canceled"].includes(state) && resource === "orders" ? { status: state } : {};
    Object.assign(filter, stateFilter, params.get("source") === "real" ? { is_demo: { $ne: true } } : {});
    const collection = db.collection(resources[resource as Resource]);

    if (paged && page > 0 && pageSize > 0) {
      const totalItems = await collection.countDocuments(filter);
      const totalPages = Math.ceil(totalItems / pageSize);
      const skip = (page - 1) * pageSize;
      const pipeline = [
        { $match: filter }, { $sort: { created_at: -1, _id: 1 } }, { $skip: skip }, { $limit: pageSize },
        ...(resource === "users" ? [{ $lookup: { from: "profiles", localField: "_id", foreignField: "_id", pipeline: [{ $project: { points: 1, display_name: 1, phone: 1, bio: 1 } }], as: "profile" } }] : []),
        ...(["products", "posts", "orders", "transactions"].includes(resource) ? [{ $lookup: { from: "profiles", localField: resource === "products" ? "ownerId" : "user_id", foreignField: "_id", pipeline: [{ $project: { display_name: 1, avatar_url: 1 } }], as: "member" } }] : []),
        ...(resource === "orders" ? [{ $lookup: { from: "products", localField: "product_id", foreignField: "_id", pipeline: [{ $project: { title: 1, photo: 1 } }], as: "product" } }] : []),
        ...(resource === "audit" ? [{ $lookup: { from: "users", localField: "actor_id", foreignField: "_id", pipeline: [{ $project: { full_name: 1 } }], as: "actor" } }] : []),
        { $project: { password_hash: 0, session_version: 0 } },
      ];
      const rows = await collection.aggregate(pipeline).toArray();
      return NextResponse.json({ items: rows.map(({ _id, ...row }) => ({ ...row, id: _id })), totalPages, totalItems, page, pageSize });
    }

    const pipeline = [
      { $match: filter }, { $sort: { created_at: -1, _id: 1 } }, { $skip: offset }, { $limit: limit + 1 },
      ...(resource === "users" ? [{ $lookup: { from: "profiles", localField: "_id", foreignField: "_id", pipeline: [{ $project: { points: 1, display_name: 1, phone: 1, bio: 1 } }], as: "profile" } }] : []),
      ...(["products", "posts", "orders", "transactions"].includes(resource) ? [{ $lookup: { from: "profiles", localField: resource === "products" ? "ownerId" : "user_id", foreignField: "_id", pipeline: [{ $project: { display_name: 1, avatar_url: 1 } }], as: "member" } }] : []),
      ...(resource === "orders" ? [{ $lookup: { from: "products", localField: "product_id", foreignField: "_id", pipeline: [{ $project: { title: 1, photo: 1 } }], as: "product" } }] : []),
      ...(resource === "audit" ? [{ $lookup: { from: "users", localField: "actor_id", foreignField: "_id", pipeline: [{ $project: { full_name: 1 } }], as: "actor" } }] : []),
      { $project: { password_hash: 0, session_version: 0 } },
    ];
    const rows = await collection.aggregate(pipeline).toArray();
    return NextResponse.json({ items: rows.slice(0, limit).map(({ _id, ...row }) => ({ ...row, id: _id })), hasMore: rows.length > limit });
  } catch (error) { return handleApiError(error); }
}

export async function POST(req: NextRequest) {
  try {
    const actor = await requireAdmin();
    const body = await req.json();
    if (["create", "update", "delete", "restore-record"].includes(body.action)) return await adminCrud(req, actor, body);
    const id = typeof body.id === "string" ? body.id : "";
    const reason = typeof body.reason === "string" ? body.reason.trim() : "";
    if (!id || id.length > 200 || reason.length < 5 || reason.length > 500) throw new ApiError("Enter a reason of 5 to 500 characters.", 400);
    if (body.action === "suspend-member") {
      if (typeof body.suspended !== "boolean") throw new ApiError("Invalid account status", 400);
      return await withTransaction(async session => {
        const users = await getCollection("users");
        const target = await users.findOne({ _id: id }, { session });
        if (!target) throw new ApiError("Member not found", 404);
        if (id === actor.id || target.role === "admin") throw new ApiError("Administrator accounts cannot be suspended here.", 403);
        await users.updateOne({ _id: id }, { $set: { suspended: body.suspended, session_version: newId(), updated_at: new Date().toISOString() } }, { session });
        await (await getCollection("admin_audit")).insertOne({ _id: newId(), actor_id: actor.id, action: body.suspended ? "suspend-member" : "restore-member", resource: "users", target_id: id, reason, created_at: new Date().toISOString() }, { session });
        return NextResponse.json({ success: true });
      });
    }
    if (body.action === "moderate") {
      if (!["posts", "products"].includes(body.resource) || typeof body.hidden !== "boolean") throw new ApiError("Invalid moderation action", 400);
      return await withTransaction(async session => {
        const collection = await getCollection(body.resource);
        const result = await collection.updateOne({ _id: id }, { $set: { hidden: body.hidden, moderated_by: actor.id, moderated_at: new Date().toISOString() } }, { session });
        if (!result.matchedCount) throw new ApiError("Record not found", 404);
        await (await getCollection("admin_audit")).insertOne({ _id: newId(), actor_id: actor.id, action: body.hidden ? "hide" : "restore", resource: body.resource, target_id: id, reason, created_at: new Date().toISOString() }, { session });
        return NextResponse.json({ success: true });
      });
    }
    if (body.action === "adjust-points") {
      const amount = body.amount;
      if (!Number.isSafeInteger(amount) || amount === 0 || Math.abs(amount) > 100000) throw new ApiError("Enter a whole-point adjustment between -100000 and 100000.", 400);
      const key = req.headers.get("idempotency-key") || "";
      if (!/^[a-zA-Z0-9_-]{8,128}$/.test(key)) throw new ApiError("An adjustment key is required.", 400);
      const auditId = createHash("sha256").update(`${actor.id}:${key}`).digest("hex");
      const fingerprint = createHash("sha256").update(JSON.stringify({ id, amount, reason })).digest("hex");
      return await withTransaction(async session => {
        const audit = await getCollection("admin_audit");
        const existing = await audit.findOne({ _id: auditId }, { session });
        if (existing) { if (existing.fingerprint !== fingerprint) throw new ApiError("Key already used", 409); return NextResponse.json({ success: true }); }
        const profiles = await getCollection("profiles");
        const changed = await profiles.findOneAndUpdate({ _id: id, ...(amount < 0 ? { points: { $gte: -amount } } : {}) }, { $inc: { points: amount } }, { session, returnDocument: "after" });
        if (!changed) throw new ApiError("Member not found or insufficient points.", 400);
        const now = new Date().toISOString();
        await (await getCollection("transactions")).insertOne({ _id: newId(), user_id: id, is_demo: !!changed.is_demo, type: amount > 0 ? "admin_credit" : "admin_debit", amount: Math.abs(amount), status: "completed", reason, admin_id: actor.id, created_at: now }, { session });
        await (await getCollection("notifications")).insertOne({ _id: newId(), id: newId(), is_demo: !!changed.is_demo, user_id: id, title: "Points adjusted", message: `${amount > 0 ? "+" : "−"}${Math.abs(amount).toLocaleString()} points · ${reason}`, read: false, created_at: now }, { session });
        await audit.insertOne({ _id: auditId, actor_id: actor.id, action: "adjust-points", resource: "users", target_id: id, amount, reason, fingerprint, created_at: now }, { session });
        return NextResponse.json({ success: true });
      });
    }
    throw new ApiError("Unknown action", 400);
  } catch (error) { return handleApiError(error); }
}
