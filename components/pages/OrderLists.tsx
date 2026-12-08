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
  return <div><div className="grid gap-4">{records.map(order => <article key={order.id} className="order-item animated-record"><div className="flex gap-4 items-start">{order.product?.photo && <img src={order.product.photo} alt="" className="w-20 h-20 rounded-lg object-cover" />}<div className="min-w-0 flex-1"><h3 className="font-medium">{order.product?.title || t("Product unavailable")}{order.is_demo && <span className="demo-badge ml-2">{t("Demo")}</span>}</h3><p className="text-sm text-muted-foreground mt-1">{t("Quantity")}: {order.quantity} · {t("Total")}: {order.total_price} {t("points")}</p><span className="inline-block text-xs text-eco-primary bg-eco-primarySoft rounded px-2 py-1 mt-2">{t(order.status)}</span></div></div>{order.status === "pending" && <div className="form-actions mt-4">{order.user_id !== userId && <button disabled={pending !== null} className="app-button" onClick={() => handleAction(order.id, "confirmed")}>{t("Confirm order")}</button>}<button disabled={pending !== null} className="app-button secondary" onClick={() => handleAction(order.id, "canceled")}>{t("Cancel order")}</button></div>}</article>)}</div>{!loading && !error && !records.length && <div className="empty-state"><Package size={32} /><h3>{t("No orders yet")}</h3></div>}<InfiniteLoader loading={loading} error={error} hasMore={hasMore} onLoadMore={error && !records.length ? reload : loadMore} /></div>;
}
