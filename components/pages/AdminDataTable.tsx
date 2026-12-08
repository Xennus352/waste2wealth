"use client";
import Link from "next/link";
import { MoreHorizontal, Pencil, Trash2, RotateCcw, Eye, EyeOff, Coins, UserRound, Ban, Check, X, ShieldCheck, ChevronLeft, ChevronRight } from "lucide-react";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";
import { usePreferences } from "@/context/PreferencesContext";
import type { AdminRecord } from "./AdminRecordEditor";
import type { AdminResource } from "@/lib/admin-navigation";
export type AdminRow = AdminRecord & {
  full_name?: string; email?: string; role?: string; title?: string; description?: string; content?: string; message?: string;
  key?: string; value?: boolean; user_id?: string; buyerName?: string; total_price?: number; amount?: number; quality?: number; price?: number;
  type?: string; action?: string; resource?: string; reason?: string; status?: string; hidden?: boolean; is_demo?: boolean; suspended?: boolean;
  deleted_at?: string; photo?: string; image_url?: string[]; created_at?: string; updated_at?: string; read?: boolean;
  profile?: { points: number; display_name: string; phone?: string; bio?: string }[];
  member?: { display_name: string }[]; product?: { title: string; photo?: string }[]; actor?: { full_name: string }[];
};
export function recordStatus(row: AdminRow, resource: AdminResource) {
  if (row.deleted_at) return "Deleted";
  if (row.suspended) return "Suspended";
  if (row.hidden) return "Hidden";
  if (resource === "users") return "Active";
  if (resource === "products") return row.quality === 0 ? "Out of stock" : "Published";
  if (resource === "posts" || resource === "comments") return "Published";
  if (resource === "notifications") return row.read ? "Read" : "Unread";
  if (resource === "settings") return row.value ? "Enabled" : "Disabled";
  return row.status || "completed";
}
export function StatusBadge({ value }: { value: string }) {
  const { t } = usePreferences();
  const tone = ["Active", "Published", "Enabled", "confirmed", "completed", "success"].includes(value) ? "positive" : ["pending", "Unread"].includes(value) ? "pending" : ["Suspended", "Deleted", "canceled", "reversed"].includes(value) ? "negative" : "neutral";
  return <span className={`ops-status ${tone}`}><i />{t(value)}</span>;
}
type Props = {
  resource: AdminResource; rows: AdminRow[]; compact?: boolean; busy?: boolean;
  onEdit?: (row: AdminRow) => void; onDelete?: (row: AdminRow) => void; onRestore?: (row: AdminRow) => void;
  onSpecial?: (row: AdminRow, action?: "adjust" | "suspend") => void; onOrder?: (row: AdminRow, action: "confirmed" | "canceled") => void;
  page?: number; pageSize?: number; totalPages?: number; totalItems?: number;
  onPageChange?: (page: number) => void; onPageSizeChange?: (pageSize: number) => void;
};
export default function AdminDataTable({
  resource, rows, compact, busy, onEdit, onDelete, onRestore, onSpecial, onOrder,
  page = 1, pageSize = 12, totalPages = 1, totalItems = 0,
  onPageChange, onPageSizeChange
}: Props) {
  const { t, language } = usePreferences();
  const date = (value?: string) => value ? new Intl.DateTimeFormat(language === "my" ? "my-MM" : "en-US", { month: "short", day: "numeric", year: "numeric" }).format(new Date(value)) : "—";
  const columns: Record<AdminResource, string[]> = {
    users: ["Member", "Role", "Points", "Joined", "Status"], products: ["Product", "Seller", "Price", "Stock", "Status"],
    posts: ["Post", "Author", "Created", "Status"], orders: ["Order", "Buyer", "Total", "Created", "Status"],
    transactions: ["Transaction", "Member", "Amount", "Created", "Status"], comments: ["Comment", "Author", "Created", "Status"],
    notifications: ["Notification", "Member", "Created", "Status"], settings: ["Setting", "Updated", "Status"], audit: ["Activity", "Administrator", "Date", "Reason"],
  };
  const headers = columns[resource];
  const cell = (label: string, value: React.ReactNode, className = "") => <td data-label={t(label)} className={className}>{value}</td>;

  const showPagination = totalPages > 1 && onPageChange && onPageSizeChange;
  const startItem = (page - 1) * pageSize + 1;
  const endItem = Math.min(page * pageSize, totalItems);

  return (
    <div className={`ops-table-wrap ${compact ? "compact" : ""}`}>
      <table className="ops-table">
        <thead>
          <tr>
            {headers.map(header => <th key={header} scope="col">{t(header)}</th>)}
            {resource !== "audit" && <th className="ops-actions-column" scope="col"><span className="sr-only">{t("Actions")}</span></th>}
          </tr>
        </thead>
        <tbody>
          {rows.map(row => {
            const name = row.full_name || row.member?.[0]?.display_name || row.buyerName || t("Member");
            const title = resource === "users" ? name : resource === "products" ? row.title : resource === "posts" ? row.description : resource === "orders" ? `#${row.id.slice(-7).toUpperCase()}` : resource === "comments" ? row.content : resource === "notifications" ? row.title : resource === "settings" ? t(row.key || "Setting") : resource === "audit" ? `${t(row.action || "Activity")} · ${t(row.resource || "Record")}` : t(row.type || "Transaction");
            const image = row.photo || row.image_url?.[0] || row.product?.[0]?.photo;
            const subtitle = resource === "users" ? row.email : resource === "orders" ? row.product?.[0]?.title : resource === "notifications" ? row.message : undefined;
            const status = <StatusBadge value={recordStatus(row, resource)} />;
            const primary = <td className="ops-primary-cell" data-label={t(headers[0])}><div className="ops-record-identity">{resource === "users" ? <span className="ops-member-avatar">{name.charAt(0)}</span> : image ? <img src={image} alt="" loading="lazy" /> : resource === "audit" ? <span className="ops-audit-icon"><ShieldCheck size={15} /></span> : null}<div><span className="ops-record-title" title={String(title || "")}>{title}</span>{subtitle && <span className="ops-record-subtitle">{subtitle}</span>}</div></div></td>;
            return <tr key={row.id}>
              {primary}
              {resource === "users" && <>{cell("Role", <span className="ops-role">{t(row.role === "admin" ? "Administrator" : "Member")}</span>)}{cell("Points", (row.profile?.[0]?.points || 0).toLocaleString(), "ops-numeric")}{cell("Joined", date(row.created_at), "ops-muted")}{cell("Status", status)}</>}
              {resource === "products" && <>{cell("Seller", name)}{cell("Price", <>{(row.price || 0).toLocaleString()} <small>{t("points")}</small></>, "ops-numeric")}{cell("Stock", row.quality ?? 0, "ops-numeric")}{cell("Status", status)}</>}
              {resource === "posts" && <>{cell("Author", name)}{cell("Created", date(row.created_at), "ops-muted")}{cell("Status", status)}</>}
              {resource === "orders" && <>{cell("Buyer", name)}{cell("Total", <>{(row.total_price || 0).toLocaleString()} <small>{t("points")}</small></>, "ops-numeric")}{cell("Created", date(row.created_at), "ops-muted")}{cell("Status", status)}</>}
              {resource === "transactions" && <>{cell("Member", name)}{cell("Amount", <>{["spend", "transfer", "admin_debit"].includes(row.type || "") ? "−" : "+"}{(row.amount || 0).toLocaleString()}</>, "ops-numeric")}{cell("Created", date(row.created_at), "ops-muted")}{cell("Status", status)}</>}
              {resource === "comments" && <>{cell("Author", name)}{cell("Created", date(row.created_at), "ops-muted")}{cell("Status", status)}</>}
              {resource === "notifications" && <>{cell("Member", name)}{cell("Created", date(row.created_at), "ops-muted")}{cell("Status", status)}</>}
              {resource === "settings" && <>{cell("Updated", date(row.updated_at || row.created_at), "ops-muted")}{cell("Status", status)}</>}
              {resource === "audit" && <>{cell("Administrator", row.actor?.[0]?.full_name || t("System"))}{cell("Date", date(row.created_at), "ops-muted")}{cell("Reason", <span className="ops-truncate" title={row.reason}>{row.reason}</span>, "ops-muted")}</>}
              {resource !== "audit" && <td className="ops-row-actions"><DropdownMenu><DropdownMenuTrigger asChild><button className="ops-menu-trigger" aria-label={`${t("Actions")} · ${String(title || "")}`}><MoreHorizontal size={19} /></button></DropdownMenuTrigger><DropdownMenuContent align="end" className="ops-action-menu">
                {row.deleted_at ? resource !== "transactions" && <DropdownMenuItem onSelect={() => onRestore?.(row)}><RotateCcw size={15} />{t("Restore record")}</DropdownMenuItem> : <>
                  <DropdownMenuItem onSelect={() => onEdit?.(row)}><Pencil size={15} />{t("Edit record")}</DropdownMenuItem>
                  {resource === "users" && <><DropdownMenuItem asChild><Link href={`/members/${row.id}`}><UserRound size={15} />{t("View profile")}</Link></DropdownMenuItem><DropdownMenuItem onSelect={() => onSpecial?.(row, "adjust")}><Coins size={15} />{t("Adjust points")}</DropdownMenuItem>{row.role !== "admin" && <DropdownMenuItem onSelect={() => onSpecial?.(row, "suspend")}><Ban size={15} />{t(row.suspended ? "Restore account" : "Suspend account")}</DropdownMenuItem>}</>}
                  {["products", "posts"].includes(resource) && <DropdownMenuItem onSelect={() => onSpecial?.(row)}>{row.hidden ? <Eye size={15} /> : <EyeOff size={15} />}{t(row.hidden ? "Restore content" : "Hide content")}</DropdownMenuItem>}
                  {resource === "orders" && row.status === "pending" && <><DropdownMenuItem disabled={busy} onSelect={() => onOrder?.(row, "confirmed")}><Check size={15} />{t("Confirm order")}</DropdownMenuItem><DropdownMenuItem disabled={busy} onSelect={() => onOrder?.(row, "canceled")}><X size={15} />{t("Cancel order")}</DropdownMenuItem></>}
                  <DropdownMenuSeparator /><DropdownMenuItem className="text-red-600 focus:text-red-700" onSelect={() => onDelete?.(row)}><Trash2 size={15} />{t(resource === "transactions" ? "Reverse adjustment" : "Delete record")}</DropdownMenuItem>
                </>}
              </DropdownMenuContent></DropdownMenu></td>}
            </tr>;
          })}
        </tbody>
      </table>
      {showPagination && (
        <div className="ops-table-pagination">
          <div className="ops-pagination-info">
            {totalItems > 0 ? `${t("Showing")} ${startItem}–${endItem} ${t("of")} ${totalItems} ${t("records")}` : t("No records found")}
          </div>
          <div className="ops-pagination-controls">
            <select
              value={pageSize}
              onChange={e => onPageSizeChange(Number(e.target.value))}
              className="ops-page-size-select"
              aria-label={t("Records per page")}
            >
              {[10, 12, 20, 25, 50, 100].map(size => (
                <option key={size} value={size}>{size} {t("per page")}</option>
              ))}
            </select>
            <button
              onClick={() => onPageChange(1)}
              disabled={page === 1}
              className="ops-page-btn"
              aria-label={t("First page")}
            ><ChevronLeft size={16} /><ChevronLeft size={16} /></button>
            <button
              onClick={() => onPageChange(page - 1)}
              disabled={page === 1}
              className="ops-page-btn"
              aria-label={t("Previous page")}
            ><ChevronLeft size={16} /></button>
            <span className="ops-page-indicator" aria-label={t("Current page")}>
              {page} / {totalPages}
            </span>
            <button
              onClick={() => onPageChange(page + 1)}
              disabled={page === totalPages}
              className="ops-page-btn"
              aria-label={t("Next page")}
            ><ChevronRight size={16} /></button>
            <button
              onClick={() => onPageChange(totalPages)}
              disabled={page === totalPages}
              className="ops-page-btn"
              aria-label={t("Last page")}
            ><ChevronRight size={16} /><ChevronRight size={16} /></button>
          </div>
        </div>
      )}
    </div>
  );
}
