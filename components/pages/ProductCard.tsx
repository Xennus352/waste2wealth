"use client";

import { useRef, useState, useEffect } from "react";
import axios from "axios";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { ArrowUpRight, Minus, Plus, X, MapPin, User, Tag, Package, Image as ImageIcon } from "lucide-react";
import { usePreferences } from "@/context/PreferencesContext";
import { toast } from "react-hot-toast";
import { useAuth } from "@/context/AuthContext";
import { notifyIsland } from "@/lib/island";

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
  const [detailOpen, setDetailOpen] = useState(false);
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
      setDetailOpen(false);
      window.dispatchEvent(new Event("w2w:refresh-user"));
      toast.success(t("Order placed successfully!"));
      notifyIsland({
        title: t("Order placed successfully!"),
        message: `-${totalPrice.toLocaleString()} ${t("points")} · ${title}`,
        tone: "success",
      });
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

  useEffect(() => {
    if (!detailOpen) setOrderQty(1);
  }, [detailOpen]);

  return (
    <>
      {/* Card - clickable to open detail modal */}
      <article
        className="card card-interactive product-card group"
        onClick={() => setDetailOpen(true)}
        style={{ cursor: "pointer" }}
        tabIndex={0}
        onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setDetailOpen(true); } }}
      >
        <div className="relative aspect-[4/3] overflow-hidden rounded-t-2xl">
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

          {/* Seller badge */}
          {owner?.display_name && (
            <div className="absolute top-3 right-3">
              <span className="badge badge-neutral text-xs">{owner.display_name}</span>
            </div>
          )}
        </div>

        <div className="p-5 space-y-3">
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
          <h3 className="text-base font-semibold text-ink line-clamp-2 group-hover:text-accent transition-colors">
            {title}
          </h3>

          {/* Seller */}
          {owner?.display_name && (
            <div className="flex items-center gap-2 text-sm text-ink-subtle">
              <Avatar className="w-7 h-7">
                <AvatarFallback className="bg-accent-light text-accent text-xs font-medium">
                  {owner.display_name.charAt(0)}
                </AvatarFallback>
              </Avatar>
              <span className="font-medium text-ink">{owner.display_name}</span>
            </div>
          )}

          {/* Price & Stock */}
          <div className="flex items-center justify-between gap-4 pt-2 border-t border-line">
            <div>
              <span className="text-xl font-bold text-ink tabular-nums">{price.toLocaleString()}</span>
              <span className="text-sm text-ink-subtle ml-1">{t("points")}</span>
            </div>
            <span className={`text-sm font-medium ${isOutOfStock ? "text-error" : "text-success"}`}>
              {isOutOfStock ? t("Out of stock") : `${quality} ${t("In stock")}`}
            </span>
          </div>
        </div>
      </article>

      {/* Detail Modal - Responsive: Landscape on desktop, bottom drawer on mobile */}
      <Dialog open={detailOpen} onOpenChange={setDetailOpen}>
        <DialogContent className="product-detail-dialog sm:max-w-4xl max-h-[90dvh] w-full sm:w-auto">
          <div className="product-detail-modal h-full flex flex-col">
            {/* Close button - top right on desktop, top left on mobile */}
            <button
              type="button"
              className="absolute top-4 right-4 z-10 w-10 h-10 rounded-full bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm border border-white/20 dark:border-white/10 flex items-center justify-center hover:bg-white/90 dark:hover:bg-gray-900/90 transition-all"
              onClick={() => setDetailOpen(false)}
              aria-label={t("Close")}
            >
              <X size={20} className="text-ink" />
            </button>

            <div className="flex flex-col sm:flex-row h-full overflow-hidden">
              {/* Image Gallery - Left side on desktop, top on mobile */}
              <div className="relative sm:w-1/2 w-full aspect-[4/3] sm:aspect-auto flex-shrink-0 overflow-hidden sm:rounded-t-none sm:rounded-l-2xl rounded-t-2xl">
                {photo && !imageFailed ? (
                  <img
                    src={photo}
                    alt={title}
                    loading="eager"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center gap-3 bg-surface-alt text-ink-subtle p-6">
                    <Package size={48} strokeWidth={1.5} />
                    <span className="text-center">{t("Product image unavailable")}</span>
                  </div>
                )}
              </div>

              {/* Content - Right side on desktop, bottom on mobile */}
              <div className="flex-1 flex flex-col overflow-y-auto p-6 sm:p-8 bg-white dark:bg-gray-900 sm:rounded-r-2xl sm:rounded-b-none rounded-b-2xl shadow-lg border border-white/20 dark:border-white/10 backdrop-blur-xl">
                {/* Tags */}
                {tags && tags.length > 0 && (
                  <div className="flex flex-wrap gap-2 mb-4">
                    {tags.map((tag) => (
                      <span
                        key={tag}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-accent/10 text-accent text-sm font-medium border border-accent/20"
                      >
                        <Tag size={13} />
                        {t(tag)}
                      </span>
                    ))}
                  </div>
                )}

                {/* Title */}
                <h2 className="text-2xl sm:text-3xl font-bold text-ink mb-2">{title}</h2>

                {/* Seller & Location */}
                {(owner?.display_name || owner?.avatar_url) && (
                  <div className="flex items-center gap-3 p-4 bg-accent/5 rounded-xl border border-accent/10 mb-5">
                    <Avatar className="w-10 h-10">
                      <AvatarFallback className="bg-accent text-white text-base font-medium">
                        {owner?.display_name?.charAt(0) || "?"}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-semibold text-ink">{owner?.display_name || t("Unknown seller")}</p>
                      <p className="text-sm text-ink-muted flex items-center gap-1">
                        <MapPin size={13} />
                        {t("Community member")}
                      </p>
                    </div>
                  </div>
                )}

                {/* Description */}
                <div className="space-y-2 mb-5">
                  <h3 className="font-semibold text-ink">{t("Description")}</h3>
                  <p className="text-ink-muted leading-relaxed whitespace-pre-wrap">{description}</p>
                </div>

                {/* Price, Stock, Points info */}
                <div className="grid grid-cols-2 gap-4 p-4 bg-gray-50 dark:bg-gray-800/50 rounded-xl border border-gray-200/50 dark:border-gray-700/50 mb-5">
                  <div className="flex flex-col gap-1">
                    <span className="text-xs text-ink-muted uppercase tracking-wider">{t("Price per unit")}</span>
                    <span className="text-2xl font-bold text-ink tabular-nums">{price.toLocaleString()} <span className="text-lg font-normal text-ink-muted">{t("points")}</span></span>
                  </div>
                  <div className="flex flex-col gap-1">
                    <span className="text-xs text-ink-muted uppercase tracking-wider">{t("Available stock")}</span>
                    <span className="text-2xl font-bold text-ink tabular-nums">
                      {isOutOfStock
                        ? <span className="text-error">{t("Out of stock")}</span>
                        : `${quality} ${t("In stock")}`}
                    </span>
                  </div>
                  <div className="flex flex-col gap-1 col-span-2">
                    <span className="text-xs text-ink-muted uppercase tracking-wider">{t("Your balance")}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-2xl font-bold text-ink tabular-nums">{points.toLocaleString()} <span className="text-lg font-normal text-ink-muted">{t("points")}</span></span>
                      <span className={`text-sm font-medium px-3 py-1 rounded-full ${points >= totalPrice ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400" : "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"}`}>
                        {points >= totalPrice ? t("Sufficient") : t("Insufficient")}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Quantity Selector */}
                <div className="space-y-3 mb-5">
                  <label className="flex items-center justify-between">
                    <span className="font-medium text-ink">{t("Quantity")}</span>
                    <div className="flex items-center border border-line rounded-xl overflow-hidden">
                      <button
                        type="button"
                        onClick={decrement}
                        disabled={orderQty <= 1 || loading || isOutOfStock}
                        aria-label={t("Decrease quantity")}
                        className="w-12 h-12 flex items-center justify-center text-ink-subtle hover:bg-gray-100 dark:hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                      >
                        <Minus size={20} strokeWidth={2} />
                      </button>
                      <span className="w-16 text-center font-bold text-ink text-lg" aria-label={t("Quantity")}>
                        {orderQty}
                      </span>
                      <button
                        type="button"
                        onClick={increment}
                        disabled={orderQty >= quality || loading || isOutOfStock}
                        aria-label={t("Increase quantity")}
                        className="w-12 h-12 flex items-center justify-center text-ink-subtle hover:bg-gray-100 dark:hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                      >
                        <Plus size={20} strokeWidth={2} />
                      </button>
                    </div>
                  </label>

                  {/* Total Price */}
                  <div className="flex items-center justify-between p-4 bg-accent/10 rounded-xl border border-accent/20">
                    <span className="font-medium text-ink">{t("Total")}</span>
                    <span className="text-2xl font-bold text-accent tabular-nums">{totalPrice.toLocaleString()} {t("points")}</span>
                  </div>
                </div>

                {/* Order Form */}
                <form className="app-form space-y-4 flex-1" onSubmit={event => { event.preventDefault(); void handleOrder(); }}>
                  {["name", "email", "phone", "address"].map(field => (
                    <label key={field} htmlFor={`${id}-${field}`} className="label">
                      <span className="flex items-center gap-2">
                        {field === "name" && <User size={16} />}
                        {field === "email" && <span>@</span>}
                        {field === "phone" && <span>📞</span>}
                        {field === "address" && <MapPin size={16} />}
                        {t(field.charAt(0).toUpperCase() + field.slice(1))}
                      </span>
                      <input
                        id={`${id}-${field}`}
                        type={field === "email" ? "email" : field === "phone" ? "tel" : "text"}
                        name={field}
                        required
                        value={formData[field as keyof typeof formData]}
                        onChange={handleChange}
                        className="input"
                        placeholder={t(`Enter your ${field}`)}
                      />
                    </label>
                  ))}
                  <DialogFooter className="flex-col gap-3 p-0 border-0 mt-auto">
                    <button
                      type="button"
                      className="btn btn-secondary w-full"
                      disabled={loading}
                      onClick={() => setDetailOpen(false)}
                    >
                      {t("Cancel")}
                    </button>
                    <button
                      type="submit"
                      className="btn btn-primary w-full"
                      disabled={loading || isInsufficient || isOutOfStock || isOwner}
                    >
                      {loading ? t("Ordering…") : t("Buy")}
                      {!isOutOfStock && !isOwner && !loading && <ArrowUpRight className="w-4 h-4" aria-hidden="true" />}
                    </button>
                    {(isOutOfStock || isOwner || isInsufficient) && (
                      <p className="text-center text-sm text-ink-muted">
                        {isOutOfStock ? t("This product is out of stock.") : isOwner ? t("You cannot buy your own product.") : t("Not enough points to complete this purchase.")}
                      </p>
                    )}
                  </DialogFooter>
                </form>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}