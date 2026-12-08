"use client";
import { usePreferences } from "@/context/PreferencesContext";
import { useRef, useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import { useAuth } from "@/context/AuthContext";

interface ProductImage {
  fileName: string;
  fileData: string; // Base64 string
}

interface ProductData {
  userId: string;
  title: string;
  description: string;
  price: number;
  stock: number;
  tags: string[];
  images?: ProductImage[];
}

const availableTags = [
  "Paper",
  "Plastic",
  "Wood",
  "Metal",
  "Glass",
  "Tire",
  "Other",
] as const;
type Tag = (typeof availableTags)[number];

export default function CreateProductForm() {
  const { t } = usePreferences();
  const [tags, setTags] = useState<Tag[]>([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState<number | "">("");
  const [stock, setStock] = useState<number | "">("");
  const [loading, setLoading] = useState(false);
  const [imageBase64, setImageBase64] = useState<string>("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const user = useAuth();

  const toggleTag = (tag: Tag) => {
    setTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handlePriceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setPrice(value === "" ? "" : parseFloat(value));
  };

  const handleStockChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setStock(value === "" ? "" : parseInt(value));
  };

  const handleSubmit = async () => {
    if (loading) return;
    if (!imageBase64) { toast.error(t("Add a product photo before publishing.")); return; }
    if (!title || !description || price === "" || stock === "") {
      toast.error(t("Please fill all required fields"));
      return;
    }

    if (!user?.id) {
      toast.error(t("User not authenticated"));
      return;
    }

    try {
      setLoading(true);
      const imagesData: ProductImage[] = imageBase64
        ? [
            {
              fileName: `product-${user.id}-${Date.now()}-${Math.floor(
                Math.random() * 1000
              )}.jpg`,
              fileData: imageBase64.split(",")[1], // remove base64 prefix
            },
          ]
        : [];

      const productData: ProductData = {
        userId: user.id,
        title,
        description,
        price: Number(price),
        stock: Number(stock),
        tags,
        images: imagesData,
      };

      await axios.post("/api/create-product", productData);
      toast.success(t("Product published successfully!"));

      // Reset form
      setTitle("");
      setDescription("");
      setPrice("");
      setStock("");
      setTags([]);
      setImageBase64("");
    } catch (err: any) {
      console.error(
        "Failed to create product:",
        err.response?.data || err.message
      );
      toast.error(t("Failed to create product. Please try again."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="app-form" onSubmit={e => { e.preventDefault(); void handleSubmit(); }}>
      <h3 className="text-2xl font-bold mb-4 text-eco-textDark">
        {t("Post a recycled product")}
      </h3>

      <div className="grid gap-4">
        <input
          type="text"
          aria-label={t("Product title")} placeholder={t("Product title")}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full border border-[#A5D6A7] px-3 py-2 rounded focus:outline-none focus:ring-2 focus:ring-[#66BB6A]"
        />

        <textarea
          aria-label={t("Description")} placeholder={t("Description")}
          rows={3}
          value={description}
          onChange={(e) => {
            setDescription(e.target.value);
            // Auto-resize
            const target = e.target;
            target.style.height = "auto"; // reset height
            target.style.height = target.scrollHeight + "px"; // set new height
          }}
          className="w-full border border-[#A5D6A7] px-3 py-2 rounded focus:outline-none focus:ring-2 focus:ring-[#66BB6A]"
        />

        <div className="grid grid-cols-2 gap-4">
          <input
            type="number" min="0" step="1" required
            aria-label={t("Price (points)")} placeholder={t("Price (points)")}
            value={price}
            onChange={handlePriceChange}
            className="border border-[#A5D6A7] px-3 py-2 rounded focus:outline-none focus:ring-2 focus:ring-[#66BB6A]"
          />

          <input
            type="number" min="0" step="1" required
            aria-label={t("Stock quantity")} placeholder={t("Stock quantity")}
            value={stock}
            onChange={handleStockChange}
            className="border border-[#A5D6A7] px-3 py-2 rounded focus:outline-none focus:ring-2 focus:ring-[#66BB6A]"
          />
        </div>
        {/* tags  */}
        <div>
          <p className="mb-2 font-medium text-eco-textDark">{t("Tags")}</p>
          <div className="flex flex-wrap gap-2">
            {availableTags.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => toggleTag(tag)}
                className={`px-3 py-1 rounded-full border ${
                  tags.includes(tag)
                    ? "bg-eco-primary text-eco-surface border-eco-primary"
                    : "border-[#A5D6A7] text-eco-textDark"
                } transition hover:border-eco-primary`}
              >
                {t(tag)}
              </button>
            ))}
          </div>
        </div>
        {/* image upload  */}
        <div>
          <p className="mb-2 font-medium text-eco-textDark">{t("Upload image")}</p>

          <div
            role="button" tabIndex={0} aria-label={t("Upload image")} onKeyDown={e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); fileInputRef.current?.click(); } }}
            onDragOver={(e) => e.preventDefault()}
            onDragEnter={(e) => e.preventDefault()}
            onDragLeave={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              const file = e.dataTransfer.files[0];
              if (!file) return;

              const reader = new FileReader();
              reader.onloadend = () => setImageBase64(reader.result as string);
              reader.readAsDataURL(file);
            }}
            className="flex flex-col items-center justify-center w-full h-48 border-2 border-dashed border-[#A5D6A7] rounded-lg hover:border-[#66BB6A] hover:bg-eco-background transition relative cursor-pointer"
            onClick={() => fileInputRef.current?.click()}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                const reader = new FileReader();
                reader.onloadend = () =>
                  setImageBase64(reader.result as string);
                reader.readAsDataURL(file);
              }}
              className="hidden"
            />

            {imageBase64 ? (
              <div className="relative w-full h-full flex items-center justify-center">
                <img
                  src={imageBase64}
                  alt="Preview"
                  className="max-h-40 object-contain rounded-lg"
                />
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setImageBase64("");
                  }}
                  className="absolute top-2 right-2 bg-red-500 text-white px-2 py-1 rounded hover:bg-red-600 text-sm transition"
                >
                  {t("Remove")}
                </button>
              </div>
            ) : (
              <div className="text-center text-eco-textDark">
                <p className="font-semibold">{t("Click or drag an image to upload")}</p>
                <p className="text-sm text-muted-foreground">{t("Supported: JPG, PNG")}</p>
              </div>
            )}
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="app-button w-full"
        >
          {t(loading ? "Publishing…" : "Publish product")}
        </button>
      </div>
    </form>
  );
}
