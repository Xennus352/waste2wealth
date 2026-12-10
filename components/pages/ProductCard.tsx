"use client";

import { useRef, useState, useEffect } from "react";
import axios from "axios";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { ArrowUpRight, Coins, Minus, Plus, X, MapPin, User, Tag, Package, ShoppingCart, Sparkles } from "lucide-react";
import { htmlToText } from "@/lib/html";
import { usePreferences } from "@/context/PreferencesContext";
import { toast } from "react-hot-toast";
import { useAuth } from "@/context/AuthContext";
import { notifyIsland } from "@/lib/island";
import GameIcon from "@/components/games/GameIcon";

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
  variant?: "default" | "market";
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
  variant = "default",
}: ProductCardProps) {
  const market = variant === "market";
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
      {market ? (
        <article
          className="card card-interactive product-card product-card-market group"
          onClick={() => setDetailOpen(true)}
          tabIndex={0}
          role="button"
          onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setDetailOpen(true); } }}
          aria-label={`${title} · ${t("View details")}`}
        >
          <div className="product-market-media">
            {photo && !imageFailed ? (
              <img src={photo} alt={title} loading="lazy" onError={() => setImageFailed(true)} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center gap-2 bg-surface-alt text-ink-subtle">
                <Package size={38} strokeWidth={1.5} />
                <span className="text-center text-sm">{t("Product image unavailable")}</span>
              </div>
            )}
            {isOutOfStock ? (
              <span className="badge badge-error">{t("Out of stock")}</span>
            ) : quality <= 5 ? (
              <span className="badge badge-warning">{t("Only")} {quality} {t("left")}</span>
            ) : (
              <span className="badge badge-success">{t("In stock")}</span>
            )}
          </div>
          <div className="product-market-body">
            {tags && tags.length > 0 && (
              <div className="product-market-tags">
                {tags.map((tag) => <span key={tag} className="badge badge-primary text-xs">#{t(tag)}</span>)}
              </div>
            )}
            <h3 className="product-market-title">{title}</h3>
            <p className="product-market-desc">{htmlToText(description || "")}</p>
            <div className="product-market-meta">
              <span className="product-market-price"><Coins size={14} /> <strong>{price.toLocaleString()}</strong> <small>{t("points")} / item</small></span>
              <span className="product-market-stock"><small>{t("Stock")}</small><strong>{quality}</strong></span>
              <span className="product-market-total"><small>{t("Total")}</small><strong>{Number(price).toLocaleString(undefined, { maximumFractionDigits: 2 })} {t("points")}</strong></span>
            </div>
            <button
              type="button"
              className="product-market-buy"
              onClick={(event) => { event.stopPropagation(); setDetailOpen(true); }}
              aria-label={`${t("Buy")} ${title}`}
            >
              <ShoppingCart size={18} />
            </button>
          </div>
        </article>
      ) : (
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
            <div className="absolute top-3 left-3">
              {isOutOfStock ? (
                <span className="badge badge-error">{t("Out of stock")}</span>
              ) : quality <= 5 ? (
                <span className="badge badge-warning">{t("Only")} {quality} {t("left")}</span>
              ) : (
                <span className="badge badge-success">{t("In stock")}</span>
              )}
            </div>
            {owner?.display_name && (
              <div className="absolute top-3 right-3">
                <span className="badge badge-neutral text-xs">{owner.display_name}</span>
              </div>
            )}
          </div>
          <div className="p-5 space-y-3">
            {tags && tags.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {tags.map((tag) => (
                  <span key={tag} className="badge badge-primary text-xs">
                    {t(tag)}
                  </span>
                ))}
              </div>
            )}
            <h3 className="text-base font-semibold text-ink line-clamp-2 group-hover:text-accent transition-colors">
              {title}
            </h3>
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
      )}

      {/* Detail Modal - Responsive: Landscape on desktop, bottom drawer on mobile */}
      <Dialog open={detailOpen} onOpenChange={setDetailOpen}>
        <DialogContent showCloseButton={false} className="product-detail-dialog product-modal-dialog w-full sm:max-w-4xl">
          <button
            type="button"
            className="product-modal-close"
            onClick={() => setDetailOpen(false)}
            aria-label={t("Close")}
          >
            <X size={20} />
          </button>

          <div className="product-detail-modal product-modal-shell">
            {/* Image Gallery - Left side on desktop, top on mobile */}
            <div className="product-modal-media">
              {photo && !imageFailed ? (
                <img src={photo} alt={title} loading="eager" className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center gap-3 bg-surface-alt text-ink-subtle p-6">
                  <Package size={48} strokeWidth={1.5} />
                  <span className="text-center">{t("Product image unavailable")}</span>
                </div>
              )}
              <span className={`product-modal-stock ${isOutOfStock ? "is-out" : ""}`}>
                {isOutOfStock ? t("Out of stock") : `${quality} ${t("In stock")}`}
              </span>
            </div>

            {/* Content - Right side on desktop, bottom on mobile */}
            <div className="product-modal-content">
              <div className="product-modal-hero">
                <span className="product-modal-mascot"><GameIcon variant="leaf" size={52} /></span>
                <span className="product-modal-kicker"><Sparkles size={13} /> {t("Eco find")}</span>
              </div>

              {tags && tags.length > 0 && (
                <div className="product-modal-tags">
                  {tags.map((tag) => (
                    <span key={tag} className="product-modal-tag"><Tag size={13} />{t(tag)}</span>
                  ))}
                </div>
              )}

              <DialogTitle asChild>
                <h2 className="product-modal-title">{title}</h2>
              </DialogTitle>

              {(owner?.display_name || owner?.avatar_url) && (
                <div className="product-modal-seller">
                  <Avatar className="w-10 h-10">
                    <AvatarFallback className="bg-accent text-white text-base font-medium">
                      {owner?.display_name?.charAt(0) || "?"}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="product-modal-seller-name">{owner?.display_name || t("Unknown seller")}</p>
                    <p className="product-modal-seller-meta"><MapPin size={13} />{t("Community member")}</p>
                  </div>
                </div>
              )}

              <DialogDescription asChild>
                <p className="product-modal-description">{description}</p>
              </DialogDescription>

              <div className="product-modal-stats">
                <div>
                  <span>{t("Price per unit")}</span>
                  <strong>{price.toLocaleString()} <small>{t("points")}</small></strong>
                </div>
                <div>
                  <span>{t("Available stock")}</span>
                  <strong className={isOutOfStock ? "is-error" : ""}>
                    {isOutOfStock ? t("Out of stock") : quality}
                  </strong>
                </div>
                <div className="product-modal-stat-wide">
                  <span>{t("Your balance")}</span>
                  <strong>
                    {points.toLocaleString()} <small>{t("points")}</small>
                    <em className={points >= totalPrice ? "is-ok" : "is-bad"}>
                      {points >= totalPrice ? t("Sufficient") : t("Insufficient")}
                    </em>
                  </strong>
                </div>
              </div>

              <div className="product-modal-quantity">
                <label>
                  <span className="font-medium">{t("Quantity")}</span>
                  <div className="product-modal-stepper">
                    <button type="button" onClick={decrement} disabled={orderQty <= 1 || loading || isOutOfStock} aria-label={t("Decrease quantity")}>
                      <Minus size={20} />
                    </button>
                    <span aria-label={t("Quantity")}>{orderQty}</span>
                    <button type="button" onClick={increment} disabled={orderQty >= quality || loading || isOutOfStock} aria-label={t("Increase quantity")}>
                      <Plus size={20} />
                    </button>
                  </div>
                </label>
                <div className="product-modal-total">
                  <span>{t("Total")}</span>
                  <strong>{totalPrice.toLocaleString()} {t("points")}</strong>
                </div>
              </div>

              <form className="product-modal-form" onSubmit={event => { event.preventDefault(); void handleOrder(); }}>
                {["name", "email", "phone", "address"].map(field => (
                  <label key={field} htmlFor={`${id}-${field}`} className="product-modal-field">
                    <span>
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
                <DialogFooter className="product-modal-footer">
                  <button type="button" className="product-modal-cancel" disabled={loading} onClick={() => setDetailOpen(false)}>
                    {t("Cancel")}
                  </button>
                  <button type="submit" className="product-modal-buy" disabled={loading || isInsufficient || isOutOfStock || isOwner}>
                    {loading ? t("Ordering…") : t("Buy")}
                    {!isOutOfStock && !isOwner && !loading && <ArrowUpRight className="w-4 h-4" aria-hidden="true" />}
                  </button>
                  {(isOutOfStock || isOwner || isInsufficient) && (
                    <p className="product-modal-blocked">
                      {isOutOfStock ? t("This product is out of stock.") : isOwner ? t("You cannot buy your own product.") : t("Not enough points to complete this purchase.")}
                    </p>
                  )}
                </DialogFooter>
              </form>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}