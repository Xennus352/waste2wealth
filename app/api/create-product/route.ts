import { requireFeature } from "@/lib/app-settings";
import { NextRequest, NextResponse } from "next/server";
import { getCollection, newId } from "@/lib/mongodb";
import { saveImage } from "@/lib/storage";
import { ApiError, handleApiError, requireUser } from "@/lib/api";

export async function POST(req: NextRequest) {
  try {
    await requireFeature("marketplace_enabled");
    const user = await requireUser();
    const body = await req.json();
    const title = String(body.title || "").trim();
    const description = String(body.description || "").trim();
    const price = Number(body.price);
    const quality = Number(body.stock ?? body.quality);
    if (!title || !description || !Number.isSafeInteger(price) || price < 0 || !Number.isSafeInteger(quality) || quality < 0) {
      throw new ApiError("Title, description, a valid price and stock are required.", 400);
    }

    let photo = "";
    const image = Array.isArray(body.images) ? body.images[0] : body.image;
    if (!image?.fileData) throw new ApiError("Add a product photo before publishing.", 400);
    if (image?.fileData) {
      photo = await saveImage({
        fileData: String(image.fileData),
        fileName: String(image.fileName || "product-image"),
      });
    }

    const now = new Date().toISOString();
    const id = newId();
    const product = {
      _id: id,
      id,
      is_demo: !!user.is_demo,
      ownerId: user.id,
      title,
      description,
      price,
      quality,
      photo,
      tags: Array.isArray(body.tags) ? body.tags.map(String) : [],
      created_at: now,
      updated_at: now,
    };
    const products = await getCollection("products");
    await products.insertOne(product);
    const { _id, ...publicProduct } = product;
    void _id;
    return NextResponse.json({ message: "Product created", product: publicProduct });
  } catch (error) {
    return handleApiError(error);
  }
}
