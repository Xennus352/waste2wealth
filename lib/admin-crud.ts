import { NextRequest, NextResponse } from "next/server";
import { ApiError } from "./api";
import { getCollection, newId, withTransaction } from "./mongodb";
import { hashPassword, type AuthUser } from "./auth";
import { saveImage, deleteImage } from "./storage";
import { sanitizeRichText } from "./sanitize";
import { htmlToText, normalizeRichTextHtml } from "./html";
import { POST as placeOrder } from "@/app/api/place-order/route";
import { POST as changeOrder } from "@/app/api/order-confirm/[orderId]/route";

const resources = ["users", "products", "posts", "comments", "notifications", "orders", "transactions", "settings"];
type Data = Record<string, unknown>;
function string(data: Data, key: string, required = false, max = 2000) {
  const value = data[key];
  if (typeof value !== "string" || value.length > max || (required && !value.trim())) throw new ApiError(`Invalid ${key}`, 400);
  return value.trim();
}
function integer(data: Data, key: string, min = 0, max = 1000000) {
  const value = Number(data[key]);
  if (!Number.isSafeInteger(value) || value < min || value > max) throw new ApiError(`Invalid ${key}`, 400);
  return value;
}
function imageUrl(value: unknown) {
  if (typeof value !== "string" || value.length > 2048 || !/^(https:\/\/|\/uploads\/[\w.-]+$|\/community\/[\w.-]+$)/.test(value)) throw new ApiError("Add a valid image or upload a photo.", 400);
  return value;
}
async function member(id: string, allowInactive = false) {
  const user = await (await getCollection("users")).findOne({ _id: id, ...(allowInactive ? {} : { deleted_at: { $exists: false } }) });
  if (!user || (!allowInactive && user.suspended)) throw new ApiError("Active member not found", 400);
  return user;
}
export async function adminCrud(req: NextRequest, actor: AuthUser, body: Data) {
  const action = String(body.action), resource = String(body.resource), reason = String(body.reason || "").trim();
  if (!resources.includes(resource) || !["create", "update", "delete", "restore-record"].includes(action)) throw new ApiError("Invalid record operation", 400);
  if (reason.length < 5 || reason.length > 500) throw new ApiError("Enter a reason of 5 to 500 characters.", 400);
  const data = body.data && typeof body.data === "object" && !Array.isArray(body.data) ? body.data as Data : {};
  const id = action === "create" ? newId() : String(body.id || "");
  if (!id || id.length > 200) throw new ApiError("Invalid record ID", 400);
  const collection = await getCollection(resource);
  const current = action === "create" ? null : await collection.findOne({ _id: id });
  if (action !== "create" && !current) throw new ApiError("Record not found", 404);
  if (action === "update" && current?.deleted_at) throw new ApiError("Restore this record before editing it.", 409);

  // Orders always use the same stock, debit and refund transactions as member checkout.
  if (resource === "orders" && action === "create") {
    const buyerId = string(data, "buyer_id", true, 200), productId = string(data, "product_id", true, 200);
    const quantity = integer(data, "quantity", 1, 10000);
    return placeOrder(new NextRequest(req.url, { method: "POST", headers: req.headers, body: JSON.stringify({ buyerId, productId, quantity, buyerInfo: { name: String(data.buyerName || ""), email: String(data.buyerEmail || ""), phone: String(data.buyerPhone || ""), address: String(data.buyerAddress || "") }, adminReason: reason }) }));
  }
  if (resource === "orders" && (action === "delete" || (action === "update" && data.status && data.status !== current?.status))) {
    const status = action === "delete" ? "canceled" : String(data.status);
    if (current?.status === "pending") {
      const result = await changeOrder(new NextRequest(req.url, { method: "POST", headers: req.headers, body: JSON.stringify({ action: status, adminReason: reason }) }), { params: Promise.resolve({ orderId: id }) });
      if (!result.ok) return result;
    } else if (action === "update") throw new ApiError("A settled order cannot be reopened. Create a new order instead.", 409);
  }

  let uploaded: string | undefined;
  const updates: Data = {};
  try {
    if (["create", "update"].includes(action)) {
      if (resource === "users") {
        if (data.full_name !== undefined) updates.full_name = string(data, "full_name", true, 100);
        if (data.email !== undefined) { const email = string(data, "email", true, 254).toLowerCase(); if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new ApiError("Invalid email", 400); updates.email = email; }
        if (data.role !== undefined) {
          if (!["user", "admin"].includes(String(data.role))) throw new ApiError("Invalid role", 400);
          if (data.role !== current?.role && current && (current._id === actor.id || current.role === "admin")) throw new ApiError("Administrator access cannot be removed here.", 403);
          if (data.role === "admin" && current?.is_demo) throw new ApiError("Preview accounts cannot become administrators.", 400);
          updates.role = data.role;
        }
        if (data.phone !== undefined) string(data, "phone", false, 100);
        if (data.bio !== undefined) string(data, "bio", false, 2000);
        if (action === "create") {
          if (!updates.full_name || !updates.email) throw new ApiError("Name and email are required", 400);
          string(data, "password", true, 200);
          const password = String(data.password);
          if (password.length < 8 || Buffer.byteLength(password) > 72) throw new ApiError("Use a password of at least 8 characters and no more than 72 bytes.", 400);
          updates.password_hash = await hashPassword(password); updates.role ||= "user";
        }
      } else if (resource === "products" || resource === "posts") {
        updates.description = string(data, "description", true, 20_000);
        if (resource === "posts") {
          updates.description = sanitizeRichText(
            normalizeRichTextHtml(String(updates.description))
          );
          if (!htmlToText(String(updates.description))) throw new ApiError("Invalid description", 400);
        }
        const ownerField = resource === "products" ? "ownerId" : "user_id";
        const ownerId = String(data[ownerField] || current?.[ownerField] || actor.id);
        const owner = await member(ownerId, !!current);
        if (current && ownerId !== current[ownerField]) throw new ApiError("The author or seller cannot be reassigned. Create a new record instead.", 409);
        updates[ownerField] = ownerId; updates.is_demo = !!owner.is_demo;
        if (!Array.isArray(data.tags) || data.tags.length > 10 || data.tags.some(tag => typeof tag !== "string" || tag.length > 50)) throw new ApiError("Invalid tags", 400);
        updates.tags = data.tags;
        if (resource === "products") { updates.title = string(data, "title", true, 200); updates.price = integer(data, "price"); updates.quality = integer(data, "quality"); }
        if (data.image && typeof data.image === "object") {
          const file = data.image as Data;
          uploaded = await saveImage({ fileData: string(file, "fileData", true, 7 * 1024 * 1024), fileName: String(file.fileName || "admin-photo") });
        }
        if (resource === "products") updates.photo = uploaded || imageUrl(data.photo || current?.photo);
        else {
          const images = uploaded ? [uploaded] : data.image_url ?? current?.image_url ?? [];
          if (!Array.isArray(images) || images.length > 10) throw new ApiError("Add up to 10 related photos", 400);
          updates.image_url = images.map(imageUrl);
        }
      } else if (resource === "comments") {
        updates.content = string(data, "content", true, 2000);
        const postId = String(data.post_id || current?.post_id || ""), userId = String(data.user_id || current?.user_id || actor.id);
        const author = await member(userId, !!current);
        if (!await (await getCollection("posts")).findOne({ _id: postId, deleted_at: { $exists: false } })) throw new ApiError("Post not found", 400);
        if (current && (postId !== current.post_id || userId !== current.user_id)) throw new ApiError("Comment relationships cannot be reassigned", 409);
        Object.assign(updates, { post_id: postId, user_id: userId, is_demo: !!author.is_demo });
      } else if (resource === "notifications") {
        const userId = String(data.user_id || current?.user_id || actor.id); await member(userId);
        Object.assign(updates, { user_id: userId, title: string(data, "title", true, 200), message: string(data, "message", true, 2000), read: !!data.read });
      } else if (resource === "orders") {
        for (const key of ["buyerName", "buyerEmail", "buyerPhone", "buyerAddress"]) if (data[key] !== undefined) updates[key] = string(data, key, false, 500);
      } else if (resource === "transactions") {
        if (action === "create") throw new ApiError("Create a point adjustment with its member and reason.", 400);
        updates.reason = string(data, "reason", true, 500);
        if (data.amount !== undefined || data.user_id !== undefined || data.type !== undefined) throw new ApiError("Recorded amounts cannot be rewritten. Reverse or adjust points instead.", 409);
      } else if (resource === "settings") {
        const key = String(data.key || current?.key || "");
        if (!["registration_enabled", "community_enabled", "marketplace_enabled", "quiz_eco-quiz_enabled", "quiz_waste-sorter_enabled", "quiz_recycle-match_enabled"].includes(key) || typeof data.value !== "boolean") throw new ApiError("Invalid app setting", 400);
        updates.key = key; updates.value = data.value;
      }
    }
    return await withTransaction(async session => {
      const now = new Date().toISOString();
      if (action === "create") {
        if (resource === "settings" && await collection.findOne({ key: updates.key }, { session })) throw new ApiError("This setting already exists", 409);
        await collection.insertOne({ _id: id, id, ...updates, created_at: now, updated_at: now }, { session });
        if (resource === "users") await (await getCollection("profiles")).insertOne({ _id: id, id, user_id: id, email: updates.email, full_name: updates.full_name, display_name: updates.full_name, phone: String(data.phone || ""), bio: String(data.bio || ""), points: 0, created_at: now, updated_at: now }, { session });
      } else if (action === "update") {
        await collection.updateOne({ _id: id }, { $set: { ...updates, updated_at: now } }, { session });
        if (resource === "users") await (await getCollection("profiles")).updateOne({ _id: id }, { $set: { ...(updates.email ? { email: updates.email } : {}), ...(updates.full_name ? { full_name: updates.full_name, display_name: updates.full_name } : {}), ...(data.phone !== undefined ? { phone: data.phone } : {}), ...(data.bio !== undefined ? { bio: data.bio } : {}), updated_at: now } }, { session });
      } else if (action === "delete") {
        const latest = await collection.findOne({ _id: id }, { session });
        if (!latest || latest.deleted_at) throw new ApiError("Record already deleted", 409);
        if (resource === "users" && (id === actor.id || latest.role === "admin")) throw new ApiError("Administrator accounts cannot be deleted here.", 403);
        if (resource === "transactions") {
          if (!["admin_credit", "admin_debit"].includes(latest.type)) throw new ApiError("Purchase and transfer entries must be handled through their order or a compensating point adjustment.", 409);
          const delta = latest.type === "admin_credit" ? -latest.amount : latest.amount;
          const profile = await (await getCollection("profiles")).findOneAndUpdate({ _id: latest.user_id, ...(delta < 0 ? { points: { $gte: -delta } } : {}) }, { $inc: { points: delta } }, { session });
          if (!profile) throw new ApiError("Insufficient points to reverse this adjustment", 409);
          await collection.insertOne({ _id: newId(), user_id: latest.user_id, is_demo: !!latest.is_demo, type: delta > 0 ? "admin_credit" : "admin_debit", amount: Math.abs(delta), status: "completed", reverses_id: id, reason, admin_id: actor.id, created_at: now }, { session });
        }
        await collection.updateOne({ _id: id }, { $set: { deleted_at: now, deleted_by: actor.id, ...(resource === "users" ? { suspended: true, session_version: newId() } : {}), ...(["posts", "products"].includes(resource) ? { hidden: true } : {}), ...(resource === "transactions" ? { status: "reversed" } : {}) } }, { session });
      } else {
        if (resource === "transactions") throw new ApiError("A reversed transaction cannot be restored. Create a new adjustment.", 409);
        await collection.updateOne({ _id: id }, { $unset: { deleted_at: "", deleted_by: "" }, $set: { updated_at: now, ...(resource === "users" ? { suspended: false } : {}), ...(["posts", "products"].includes(resource) ? { hidden: false } : {}) } }, { session });
      }
      await (await getCollection("admin_audit")).insertOne({ _id: newId(), actor_id: actor.id, action, resource, target_id: id, reason, changed_fields: Object.keys(updates).filter(key => key !== "password_hash"), created_at: now }, { session });
      return NextResponse.json({ success: true, id }, { status: action === "create" ? 201 : 200 });
    });
  } catch (error) { if (uploaded) await deleteImage(uploaded); throw error; }
}
