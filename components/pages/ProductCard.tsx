"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import axios from "axios";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { ArrowUpRight, Package, Minus, Plus } from "lucide-react";
import { usePreferences } from "@/context/PreferencesContext";
import { toast } from "react-hot-toast";
import { useAuth } from "@/context/AuthContext";

interface ProductCardProps {
  id: string;
  title: string;
  description: string;
  price: number;
  photo?: string;
  tags: string[];
  quality: number;
  is_demo?: boolean;
  ownerId?: string;
  owner?: { display_name?: string; avatar_url?: string };
}

export default function ProductCard({
  id,
  title,
  description,
  price,
  photo,
  tags,
  quality,
  ownerId,
  owner,
}: ProductCardProps) {
  const { t } = usePreferences();
  const [imageFailed, setImageFailed] = useState(false);
  const orderKey = useRef<string | null>(null);
  const [orderQty, setOrderQty] = useState(1);
  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
  });
  const [loading, setLoading] = useState(false);
  const user = useAuth();
  const points = user?.points ?? 0;
  const userId = user?.id;

  const increment = () => setOrderQty((prev) => Math.min(prev + 1, quality));
  const decrement = () => setOrderQty((prev) => Math.max(prev - 1, 1));

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleOrder = async () => {
    if (!user || loading) return;
    const totalPrice = price * orderQty;
    if (points < totalPrice) {
      toast.error(t("Insufficient points"));
      return;
    }

    try {
      setLoading(true);
      orderKey.current ||= crypto.randomUUID();
      await axios.post("/api/place-order", {
        productId: id,
        userId,
        quantity: orderQty,
        buyerInfo: formData,
      }, { headers: { "Idempotency-Key": orderKey.current } });
      orderKey.current = null;
      setLoading(false);
      setOpen(false);
      window.dispatchEvent(new Event("w2w:refresh-user"));
      toast.success(t("Order placed successfully!"));
    } catch (error: any) {
      console.error(
        "Error creating order:",
        error.response?.data?.message || error.message
      );
      setLoading(false);
      toast.error(t("Failed to place order."));
    }
  };

  const totalPrice = price * orderQty;
  const isInsufficient = points < totalPrice;
  const isOutOfStock = quality === 0;
  const isOwner = ownerId === user?.id;

  return (
    <article className="card card-interactive product-card group">
      <div className="relative aspect-video overflow-hidden rounded-t-xl">
        {photo && !imageFailed ? (
          <img
            src={photo}
            alt={title}
            loading="lazy"
            onError={() => setImageFailed(true)}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center gap-3 bg-surface-alt text-ink-subtle p-6">
            <Package size={40} strokeWidth={1.5} />
            <span className="text-center">{t("Product image unavailable")}</span>
          </div>
        )}

        {/* Stock badge */}
        <div className="absolute top-3 left-3">
          {isOutOfStock ? (
            <span className="badge badge-error">{t("Out of stock")}</span>
          ) : quality <= 5 ? (
            <span className="badge badge-warning">{t("Only")} {quality} {t("left")}</span>
          ) : (
            <span className="badge badge-success">{t("In stock")}</span>
          )}
        </div>

        {/* Demo badge */}
        {owner?.display_name && (
          <div className="absolute top-3 right-3">
            <Link
              href={`/members/${ownerId}`}
              className="badge badge-neutral text-xs"
              onClick={(e) => e.stopPropagation()}
            >
              {owner.display_name}
            </Link>
          </div>
        )}
      </div>

      <div className="p-6 space-y-4">
        {/* Tags */}
        {tags && tags.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {tags.map((tag) => (
              <span key={tag} className="badge badge-primary text-xs">
                {t(tag)}
              </span>
            ))}
          </div>
        )}

        {/* Title */}
        <h3 className="text-lg font-semibold text-ink line-clamp-2 group-hover:text-accent transition-colors">
          {title}
        </h3>

        {/* Seller */}
        {owner?.display_name && (
          <Link
            href={`/members/${ownerId}`}
            className="flex items-center gap-2 text-sm text-ink-subtle hover:text-ink transition-colors"
            onClick={(e) => e.stopPropagation()}
          >
            <Avatar className="w-7 h-7">
              <AvatarFallback className="bg-accent-light text-accent text-xs font-medium">
                {owner.display_name.charAt(0)}
              </AvatarFallback>
            </Avatar>
            <span>{owner.display_name}</span>
          </Link>
        )}

        {/* Description */}
        <p className="text-sm text-ink-muted line-clamp-3">{description}</p>

        {/* Price & Stock */}
        <div className="flex items-center justify-between gap-4 pt-2 border-t border-line">
          <div>
            <span className="text-2xl font-bold text-ink tabular-nums">{price.toLocaleString()}</span>
            <span className="text-sm text-ink-subtle ml-1">{t("points")}</span>
          </div>
          <span className={`text-sm font-medium ${isOutOfStock ? "text-error" : "text-success"}`}>
            {isOutOfStock ? t("Out of stock") : `${quality} ${t("In stock")}`}
          </span>
        </div>

        {/* Order Form */}
        <div className="flex items-center gap-3">
          <div className="flex items-center border border-line rounded-lg overflow-hidden">
            <button
              type="button"
              onClick={decrement}
              disabled={orderQty <= 1 || loading}
              aria-label={t("Decrease quantity")}
              className="w-10 h-10 flex items-center justify-center text-ink-subtle hover:bg-surface-alt disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <Minus size={18} strokeWidth={2} />
            </button>
            <span className="w-12 text-center font-medium text-ink" aria-label={t("Quantity")}>
              {orderQty}
            </span>
            <button
              type="button"
              onClick={increment}
              disabled={orderQty >= quality || loading || isOutOfStock}
              aria-label={t("Increase quantity")}
              className="w-10 h-10 flex items-center justify-center text-ink-subtle hover:bg-surface-alt disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <Plus size={18} strokeWidth={2} />
            </button>
          </div>

          <button
            className={`btn btn-primary flex-1 ${isOutOfStock || loading || isOwner ? "opacity-50 cursor-not-allowed" : ""}`}
            disabled={isOutOfStock || loading || isOwner}
            onClick={() => setOpen(true)}
          >
            {t("Buy")}
            {!isOutOfStock && !isOwner && <ArrowUpRight className="w-4 h-4" aria-hidden="true" />}
          </button>
        </div>
      </div>

      <Dialog open={open} onOpenChange={value => { if (!loading) setOpen(value); }}>
        <DialogContent className="sm:max-w-lg max-h-[90dvh] overflow-y-auto bg-card">
          <DialogHeader>
            <DialogTitle>{t("Order details")} · {title}</DialogTitle>
            <DialogDescription>{t("Enter your contact and delivery details.")}</DialogDescription>
          </DialogHeader>
          <form className="app-form" onSubmit={event => { event.preventDefault(); void handleOrder(); }}>
            {["name", "email", "phone", "address"].map(field => (
              <label key={field} htmlFor={`${id}-${field}`} className="label">
                {t(field.charAt(0).toUpperCase() + field.slice(1))}
                <input
                  id={`${id}-${field}`}
                  type={field === "email" ? "email" : field === "phone" ? "tel" : "text"}
                  name={field}
                  required
                  value={formData[field as keyof typeof formData]}
                  onChange={handleChange}
                  className="input"
                />
              </label>
            ))}
            <div className="p-4 bg-accent-light rounded-xl border border-accent/20">
              <div className="flex justify-between text-sm">
                <span className="text-ink-muted">{t("Quantity")}</span>
                <span className="font-semibold text-ink">{orderQty}</span>
              </div>
              <div className="flex justify-between text-sm mt-2">
                <span className="text-ink-muted">{t("Total")}</span>
                <span className="font-bold text-ink">{totalPrice.toLocaleString()} {t("points")}</span>
              </div>
            </div>
            <DialogFooter>
              <button type="button" className="btn btn-secondary" disabled={loading} onClick={() => setOpen(false)}>
                {t("Cancel")}
              </button>
              <button type="submit" className="btn btn-primary" disabled={loading || isInsufficient}>
                {t(loading ? "Ordering…" : "Buy")}
              </button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </article>
  );
}