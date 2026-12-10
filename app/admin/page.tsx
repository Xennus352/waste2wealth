"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, ClipboardList, FileText, Layers3, Package, Plus, RefreshCw, Search, Settings2, ShieldCheck, ShoppingBag, Users, ChevronLeft, ChevronRight } from "lucide-react";
import AdminRecordEditor from "@/components/pages/AdminRecordEditor";
import AdminGamesPanel from "@/components/pages/AdminGamesPanel";
import AdminDataTable, { type AdminRow, StatusBadge } from "@/components/pages/AdminDataTable";
import AdminLoading from "@/components/pages/AdminLoading";
import { adminHref, adminSections, type AdminResource, type AdminSection } from "@/lib/admin-navigation";
import { usePreferences } from "@/context/PreferencesContext";
import { usePagination } from "@/lib/hooks/use-pagination";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import toast from "react-hot-toast";

type Overview = { counts: Record<string, number>; demo: Record<string, number>; pendingOrders: number; materials: { name: string; count: number }[]; features: Record<string, boolean>; recentActivity: { id: string; action: string; resource: string; actor: string; created_at: string }[] };
type Editor = { resource: AdminResource; mode: "create" | "update" | "delete" | "restore-record"; record?: AdminRow };
const descriptions: Record<AdminSection, string> = {
  overview: "Your community and marketplace at a glance.", users: "Manage member profiles, access, and point balances.", products: "Manage listings, prices, stock, and product photos.", orders: "Review purchases and manage order fulfillment.", transactions: "Review point activity and make audited adjustments.", posts: "Manage community stories, projects, and photos.", comments: "Review conversations across your community.", notifications: "Notifications are created automatically from orders, transactions, comments, shares, likes, and rewards.", settings: "Control registration, community posting, and checkout.", audit: "A complete history of administrative changes.",
};
export default function AdminPage() {
  const pathname = usePathname();
  const view = (adminSections.find(item => item.id === pathname.split("/")[2])?.id || "overview") as AdminSection;
  const overviewPage = view === "overview";
  const resource: AdminResource = overviewPage ? "orders" : view;
  const { t, language } = usePreferences();
  const [editor, setEditor] = useState<Editor | null>(null);
  const [archived, setArchived] = useState(false);
  const [query, setQuery] = useState("");
  const [search, setSearch] = useState("");
  const [source, setSource] = useState("all");
  const [filter, setFilter] = useState("all");
  const [overviewVersion, setOverviewVersion] = useState(0);
  const [overview, setOverview] = useState<Overview | null>(null);
  const [overviewError, setOverviewError] = useState(false);
  const [selection, setSelection] = useState<{ resource: AdminResource; row: AdminRow; action: "adjust" | "suspend" } | null>(null);
  const [reason, setReason] = useState("");
  const [amount, setAmount] = useState("");
  const [busy, setBusy] = useState(false);
  const [modalError, setModalError] = useState("");
  const key = useRef<string | null>(null);
  const params = new URLSearchParams({ resource, q: search, source, state: filter, demo: source === "demo" ? "1" : "0", archived: archived ? "1" : "0" });
  const { items: records, loading, error, page, pageSize, totalPages, totalItems, hasMore, setPage, setPageSize, reload } = usePagination<AdminRow>(`/api/admin?${params}`, overviewPage ? 5 : 20);
  useEffect(() => { const timeout = setTimeout(() => setSearch(query.trim()), 250); return () => clearTimeout(timeout); }, [query]);
  useEffect(() => {
    const abort = new AbortController();
    fetch("/api/admin?resource=overview", { signal: abort.signal }).then(res => { if (!res.ok) throw new Error(); return res.json(); }).then(data => { setOverview(data); setOverviewError(false); }).catch(() => { if (!abort.signal.aborted) setOverviewError(true); });
    return () => abort.abort();
  }, [overviewVersion]);
  const refresh = () => { reload(); setOverviewVersion(value => value + 1); };
  const openEditor = async (row: AdminRow, mode: "update" | "delete" | "restore-record", target: AdminResource = resource) => {
    if (mode !== "update") { setEditor({ resource: target, mode, record: row }); return; }
    try { const res = await fetch(`/api/admin?resource=${target}&id=${encodeURIComponent(row.id)}&archived=1`); const data = await res.json(); if (!res.ok || !data.items?.[0]) throw new Error(); setEditor({ resource: target, mode, record: data.items[0] }); }
    catch { toast.error(t("Connection error. Please try again.")); }
  };
  const select = (row: AdminRow, action: "adjust" | "suspend" = "adjust") => { setSelection({ resource, row, action }); setReason(""); setAmount(""); setModalError(""); key.current = null; };
  const act = async (event: React.FormEvent) => {
    event.preventDefault(); if (!selection || busy) return;
    setBusy(true); setModalError("");
    const { row, action, resource: target } = selection;
    try {
      key.current ||= crypto.randomUUID();
      const body = target === "users" ? action === "suspend" ? { action: "suspend-member", id: row.id, suspended: !row.suspended, reason } : { action: "adjust-points", id: row.id, amount: Number(amount), reason } : { action: "moderate", resource: target, id: row.id, hidden: !row.hidden, reason };
      const res = await fetch("/api/admin", { method: "POST", headers: { "Content-Type": "application/json", "Idempotency-Key": key.current }, body: JSON.stringify(body) });
      const data = await res.json(); if (!res.ok) throw new Error(data.error);
      key.current = null; setSelection(null); refresh(); window.dispatchEvent(new Event("w2w:refresh-user")); toast.success(t("Changes saved."));
    } catch (cause) { setModalError(cause instanceof Error ? cause.message : "Connection error. Please try again."); }
    finally { setBusy(false); }
  };
  const orderAction = async (row: AdminRow, action: "confirmed" | "canceled") => {
    if (busy) return; setBusy(true);
    try { const res = await fetch(`/api/order-confirm/${row.id}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action }) }); const data = await res.json(); if (!res.ok) throw new Error(data.error); refresh(); toast.success(t("Changes saved.")); }
    catch (cause) { toast.error(cause instanceof Error ? cause.message : t("Connection error. Please try again.")); }
    finally { setBusy(false); }
  };
  const table = (compact = false) => <AdminDataTable resource={resource} rows={records} compact={compact} busy={busy} onEdit={row => openEditor(row, "update")} onDelete={row => openEditor(row, "delete")} onRestore={row => openEditor(row, "restore-record")} onSpecial={select} onOrder={orderAction} page={page} pageSize={pageSize} totalPages={totalPages} totalItems={totalItems} onPageChange={setPage} onPageSizeChange={setPageSize} />;
  const title = adminSections.find(item => item.id === view)?.label || "Overview";
  const filters = resource === "users" ? ["all", "active", "suspended"] : ["products", "posts"].includes(resource) ? ["all", "active", "hidden"] : resource === "orders" ? ["all", "pending", "confirmed", "canceled"] : ["all"];
  const createLabels: Partial<Record<AdminResource, string>> = { users: "Add member", products: "Add product", posts: "Create post", orders: "Create order", transactions: "Adjust points", comments: "Add comment", settings: "Add setting" };
  const stats = [
    { id: "users", label: "Total members", icon: Users, value: overview?.counts.users, hint: "Registered accounts" },
    { id: "products", label: "Product listings", icon: ShoppingBag, value: overview?.counts.products, hint: "In your marketplace" },
    { id: "orders", label: "Pending orders", icon: Package, value: overview?.pendingOrders, hint: "Awaiting confirmation" },
    { id: "posts", label: "Community posts", icon: FileText, value: overview?.counts.posts, hint: "Shared by members" },
  ];
  return <div className="ops-dashboard">
    <div className="ops-page-heading"><div><div className="ops-workspace-label"><span className="ops-workspace-mark"><Layers3 size={12} /></span>Waste2Wealth <span>/</span> {t("Workspace")}</div><h1>{t(overviewPage ? "Workspace overview" : title)}</h1><p>{t(descriptions[view])}</p></div><div className="ops-heading-actions"><button className="ops-refresh" onClick={refresh} aria-label={t("Refresh data")} title={t("Refresh data")}><RefreshCw size={16} /></button>{view !== "audit" && view !== "notifications" && <button className="app-button" onClick={() => setEditor({ resource: overviewPage ? "products" : resource, mode: "create" })}><Plus size={16} />{t(overviewPage ? "Add product" : createLabels[resource] || "Create record")}</button>}</div></div>
    {overviewError && <div className="notice error mb-6" role="alert">{t("Connection error. Please try again.")}</div>}
    {overviewPage ? <>
      <div className="ops-metrics">{stats.map(({ id, label, icon: Icon, value, hint }) => <Link key={id} href={adminHref(id)} className="ops-metric"><div><span>{t(label)}</span><Icon size={18} /></div><strong>{value?.toLocaleString() ?? "—"}</strong><small>{t(hint)}<ArrowUpRight size={13} /></small></Link>)}</div>
      <div className="ops-overview-grid"><section className="ops-surface ops-orders-panel"><div className="ops-panel-heading"><div><h2>{t("Latest orders")}</h2><p>{t("Recent purchases across your marketplace.")}</p></div><Link href="/admin/orders">{t("View all")}<ArrowRight size={14} /></Link></div>{records.length > 0 && table(true)}{loading && !records.length && <AdminLoading />}{error && <button className="ops-panel-state" onClick={reload}>{t("Try again")}</button>}{!loading && !error && !records.length && <p className="ops-panel-state">{t("No orders yet")}</p>}<div className="ops-panel-footer"><ShieldCheck size={14} />{t("Orders and point movements are recorded automatically.")}</div></section>
      <section className="ops-surface ops-materials-panel"><div className="ops-panel-heading"><div><h2>{t("Marketplace materials")}</h2><p>{t("Published inventory by material.")}</p></div><ShoppingBag size={18} /></div><div className="ops-materials">{overview?.materials.length ? overview.materials.slice(0, 7).map(material => <div className="ops-material" key={material.name}><div><span>{t(material.name)}</span><strong>{material.count}</strong></div><div className="ops-progress" role="meter" aria-label={t(material.name)} aria-valuemin={0} aria-valuemax={Math.max(...overview.materials.map(item => item.count))} aria-valuenow={material.count}><i style={{ width: `${material.count / Math.max(...overview.materials.map(item => item.count)) * 100}%` }} /></div></div>) : <p className="ops-panel-state">{t(overview ? "No products found" : "Loading…")}</p>}</div><Link className="ops-card-link" href="/admin/products">{t("Manage products")}<ArrowRight size={14} /></Link></section>
      <section className="ops-surface ops-activity-panel"><div className="ops-panel-heading"><div><h2>{t("Recent activity")}</h2><p>{t("Changes made in your workspace.")}</p></div><Link href="/admin/audit">{t("View audit history")}<ArrowRight size={14} /></Link></div><div className="ops-activity-list">{overview?.recentActivity.length ? overview.recentActivity.map(activity => <div key={activity.id} className="ops-activity-row"><span className="ops-activity-icon"><ClipboardList size={15} /></span><div><strong>{t(activity.action)} <span>· {t(activity.resource)}</span></strong><p>{activity.actor === "System" ? t("System") : activity.actor}</p></div><time dateTime={activity.created_at}>{new Intl.DateTimeFormat(language === "my" ? "my-MM" : "en-US", { month: "short", day: "numeric" }).format(new Date(activity.created_at))}</time></div>) : <p className="ops-panel-state">{t(overview ? "No records found" : "Loading…")}</p>}</div></section>
      <section className="ops-surface ops-health-panel"><div className="ops-panel-heading"><div><h2>{t("App controls")}</h2><p>{t("Features available to your members.")}</p></div><Settings2 size={18} /></div><div className="ops-feature-list">{["registration_enabled", "community_enabled", "marketplace_enabled"].map(feature => <div key={feature}><span>{t(feature)}</span>{overview ? <StatusBadge value={overview.features[feature] ? "Enabled" : "Disabled"} /> : <span>—</span>}</div>)}</div><Link className="ops-card-link" href="/admin/settings">{t("Manage app settings")}<ArrowRight size={14} /></Link></section></div>
    </> : <section className="ops-surface ops-records-panel"><div className="ops-records-toolbar"><div className="ops-record-filters" aria-label={t("Filter records")}>{filters.map(value => <button key={value} onClick={() => setFilter(value)} aria-pressed={filter === value}>{t(value === "all" ? "All records" : value.charAt(0).toUpperCase() + value.slice(1))}{value === "all" && overview?.counts[resource] !== undefined && <span>{overview.counts[resource]}</span>}</button>)}</div><div className="ops-table-controls"><label className="ops-search"><Search size={16} /><input value={query} onChange={event => setQuery(event.target.value)} placeholder={t("Search records")} aria-label={t("Search records")} /></label>{resource !== "audit" && <select className="ops-source-select" value={source} onChange={event => setSource(event.target.value)} aria-label={t("Record source")}><option value="all">{t("All accounts")}</option><option value="real">{t("Real accounts")}</option><option value="demo">{t("Preview accounts")}</option></select>}</div></div>{loading && !records.length ? <AdminLoading /> : records.length > 0 && table()}{!loading && !error && !records.length && <div className="ops-empty"><Search size={28} /><h2>{t("No records found")}</h2><p>{t("Try a different search or filter.")}</p></div>}<div className="ops-records-footer"><span>{records.length} {t("records loaded")}</span>{resource !== "audit" && <label><input type="checkbox" checked={archived} onChange={event => setArchived(event.target.checked)} />{t("Include deleted records")}</label>}</div></section>}
    {view === "settings" && <div className="admin-games-slot"><AdminGamesPanel onSaved={refresh} /></div>}
    <div className="ops-bottom-note"><Check size={13} />{t("All changes are saved securely and recorded in your audit history.")}</div>
    {editor && <AdminRecordEditor key={`${editor.resource}-${editor.mode}-${editor.record?.id || "new"}`} resource={editor.resource} mode={editor.mode} record={editor.record} onClose={() => setEditor(null)} onSaved={refresh} />}
    <Dialog open={!!selection} onOpenChange={open => { if (!open && !busy) setSelection(null); }}><DialogContent className="bg-card"><DialogHeader><DialogTitle>{t(selection?.resource === "users" ? selection.action === "suspend" ? selection.row.suspended ? "Restore account" : "Suspend account" : "Adjust points" : selection?.row.hidden ? "Restore content" : "Hide content")}</DialogTitle><DialogDescription>{t("Changes are recorded in the audit history.")}</DialogDescription></DialogHeader><form className="app-form" onSubmit={act}>{selection?.resource === "users" && selection.action === "adjust" && <label htmlFor="adjustment-amount">{t("Point adjustment")}<input id="adjustment-amount" type="number" step="1" min="-100000" max="100000" required value={amount} onChange={event => { setAmount(event.target.value); key.current = null; }} disabled={busy} /><span className="form-note">{t("Use a negative amount to deduct points.")}</span></label>}<label htmlFor="admin-reason">{t("Reason")}<textarea id="admin-reason" required minLength={5} maxLength={500} rows={3} value={reason} onChange={event => { setReason(event.target.value); key.current = null; }} disabled={busy} /></label>{modalError && <p className="notice error" role="alert">{t(modalError)}</p>}<div className="form-actions"><button type="button" className="app-button secondary" disabled={busy} onClick={() => setSelection(null)}>{t("Cancel")}</button><button className="app-button" disabled={busy}>{t(busy ? "Saving…" : "Save changes")}</button></div></form></DialogContent></Dialog>
  </div>;
}
