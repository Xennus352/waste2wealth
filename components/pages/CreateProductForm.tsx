"use client";
import { ImagePlus, Sparkles, X } from "lucide-react";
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
    <form
      className="app-form sell-product-form"
      onSubmit={e => { e.preventDefault(); void handleSubmit(); }}
    >
      <header className="sell-form-intro">
        <span className="sell-form-icon" aria-hidden="true">
          <Sparkles size={20} />
        </span>
        <div>
          <p className="eyebrow">{t("Post Recycled Products")}</p>
          <h3>{t("Post a recycled product")}</h3>
          <p>{t("Share something useful, reusable, or upcycled with your community.")}</p>
        </div>
      </header>

      <div className="sell-form-card">
        <section className="sell-form-section sell-form-story">
          <label className="field-label" htmlFor="product-title">{t("Product title")}</label>
          <input
            id="product-title"
            type="text"
            aria-label={t("Product title")}
            placeholder={t("Product title")}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="sell-input"
            required
          />

          <label className="field-label" htmlFor="product-description">{t("Description")}</label>
          <textarea
            id="product-description"
            aria-label={t("Description")}
            placeholder={t("Description")}
            rows={4}
            value={description}
            onChange={(e) => {
              setDescription(e.target.value);
              const target = e.target;
              target.style.height = "auto";
              target.style.height = `${Math.max(target.scrollHeight, 96)}px`;
            }}
            className="sell-textarea"
            required
          />
        </section>

        <section className="sell-form-section sell-form-numbers" aria-label={t("Price (points)")}>
          <div className="sell-field">
            <label className="field-label" htmlFor="product-price">{t("Price (points)")}</label>
            <input
              id="product-price"
              type="number" min="0" step="1" required
              aria-label={t("Price (points)")} placeholder="0"
              value={price}
              onChange={handlePriceChange}
              className="sell-input"
            />
          </div>
          <div className="sell-field">
            <label className="field-label" htmlFor="product-stock">{t("Stock quantity")}</label>
            <input
              id="product-stock"
              type="number" min="0" step="1" required
              aria-label={t("Stock quantity")} placeholder="0"
              value={stock}
              onChange={handleStockChange}
              className="sell-input"
            />
          </div>
        </section>

        <section className="sell-form-section">
          <p className="field-label">{t("Tags")}</p>
          <div className="sell-tag-list">
            {availableTags.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => toggleTag(tag)}
                className={`sell-tag ${tags.includes(tag) ? "is-selected" : ""}`}
                aria-pressed={tags.includes(tag)}
              >
                {t(tag)}
              </button>
            ))}
          </div>
        </section>

        <section className="sell-form-section sell-photo-section">
          <p className="field-label">{t("Upload image")}</p>
          <div
            role="button" tabIndex={0} aria-label={t("Upload image")}
            onKeyDown={e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); fileInputRef.current?.click(); } }}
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
            className="sell-photo-drop"
            onClick={() => fileInputRef.current?.click()}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                const reader = new FileReader();
                reader.onloadend = () => setImageBase64(reader.result as string);
                reader.readAsDataURL(file);
              }}
              className="hidden"
            />

            {imageBase64 ? (
              <div className="sell-photo-preview">
                <img src={imageBase64} alt="Preview" />
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); setImageBase64(""); }}
                  className="sell-photo-remove"
                  aria-label={t("Remove")}
                >
                  <X size={15} />
                </button>
              </div>
            ) : (
              <div className="sell-photo-empty">
                <span className="sell-photo-icon"><ImagePlus size={24} /></span>
                <p>{t("Click or drag an image to upload")}</p>
                <p className="sell-photo-hint">{t("JPG, PNG, WebP, GIF or AVIF")}</p>
              </div>
            )}
          </div>
        </section>

        <button type="submit" disabled={loading} className="app-button sell-submit">
          <Sparkles size={17} />
          {t(loading ? "Publishing…" : "Publish product")}
        </button>
      </div>
    </form>
  );
}
