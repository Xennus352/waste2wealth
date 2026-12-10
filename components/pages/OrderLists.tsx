"use client";
import { useEffect, useState } from "react";
import { toast } from "react-hot-toast";
import { usePreferences } from "@/context/PreferencesContext";
import { Package } from "lucide-react";
import { useInfiniteRecords } from "@/lib/hooks/use-infinite-records";
import InfiniteLoader from "./InfiniteLoader";
interface Order { id: string; product: { title: string; description: string; photo?: string } | null; user_id: string; quantity: number; total_price: number; status: string; is_demo?: boolean; }
export default function OrderLists({ userId }: { userId: string }) {
  const { t } = usePreferences();
  const [pending, setPending] = useState<string | null>(null);
  const url = `/api/get-orders?userId=${encodeURIComponent(userId)}`;
  const { records, setRecords, loading, error, hasMore, loadMore, reload } = useInfiniteRecords<Order>(url, 12);
  useEffect(() => {
    const abort = new AbortController();
    const interval = setInterval(async () => {
      if (document.hidden) return;
      try { const res = await fetch(`${url}&paged=1&limit=100`, { signal: abort.signal }); if (!res.ok) return; const data = await res.json(); setRecords(previous => previous.map(item => data.items.find((row: Order) => row.id === item.id) || item)); } catch { /* next poll retries */ }
    }, 60_000);
    return () => { abort.abort(); clearInterval(interval); };
  }, [url, setRecords]);
  const handleAction = async (id: string, action: "confirmed" | "canceled") => {
    if (pending) return; setPending(id);
    try { const res = await fetch(`/api/order-confirm/${id}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action }) }); const data = await res.json(); if (!res.ok) throw new Error(data.error); toast.success(t("Changes saved.")); window.dispatchEvent(new Event("w2w:refresh-user")); setRecords(previous => previous.map(item => item.id === id ? { ...item, status: action } : item)); }
    catch (cause) { toast.error(cause instanceof Error ? cause.message : t("Connection error. Please try again.")); } finally { setPending(null); }
  };
  return (
    <div className="my-orders-panel">
      <div className="orders-list">
        {records.map(order => (
          <article key={order.id} className="order-item order-card animated-record">
            <div className="order-card-media">
              {order.product?.photo ? (
                <img src={order.product.photo} alt="" loading="lazy" decoding="async" />
              ) : (
                <Package size={28} strokeWidth={1.5} />
              )}
            </div>
            <div className="order-card-body">
              <div className="order-card-topline">
                <span className="order-status" data-status={order.status}>{t(order.status)}</span>
                {order.is_demo && <span className="demo-badge">{t("Demo")}</span>}
              </div>
              <h3 className="order-card-title">{order.product?.title || t("Product unavailable")}</h3>
              {order.product?.description && (
                <p className="order-card-description">{order.product.description}</p>
              )}
              <div className="order-card-metrics">
                <span><small>{t("Quantity")}</small><strong>{order.quantity}</strong></span>
                <span><small>{t("Total")}</small><strong>{Number(order.total_price).toLocaleString()} {t("points")}</strong></span>
              </div>
              {order.status === "pending" && (
                <div className="form-actions order-card-actions">
                  {order.user_id !== userId && (
                    <button disabled={pending !== null} className="app-button" onClick={() => handleAction(order.id, "confirmed")}>
                      {t("Confirm order")}
                    </button>
                  )}
                  <button disabled={pending !== null} className="app-button secondary" onClick={() => handleAction(order.id, "canceled")}>
                    {t("Cancel order")}
                  </button>
                </div>
              )}
            </div>
          </article>
        ))}
      </div>
      {!loading && !error && !records.length && (
        <div className="empty-state">
          <Package size={32} />
          <h3>{t("No orders yet")}</h3>
        </div>
      )}
      <InfiniteLoader loading={loading} error={error} hasMore={hasMore} onLoadMore={error && !records.length ? reload : loadMore} />
    </div>
  );
}
