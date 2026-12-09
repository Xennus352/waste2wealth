"use client";
import { useEffect, useRef, useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { usePreferences } from "@/context/PreferencesContext";
import toast from "react-hot-toast";
export type AdminRecord = { id: string; [key: string]: unknown };
type Field = { key: string; label: string; type?: string; required?: boolean; options?: string[]; lookup?: string; readonly?: boolean };
export default function AdminRecordEditor({ resource, mode, record, onClose, onSaved }: { resource: string; mode: "create" | "update" | "delete" | "restore-record"; record?: AdminRecord; onClose: () => void; onSaved: () => void }) {
  const { t } = usePreferences();
  const [data, setData] = useState<Record<string, string | boolean>>(() => {
    const values: Record<string, string | boolean> = {};
    for (const [key, value] of Object.entries(record || {})) if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") values[key] = typeof value === "number" ? String(value) : value;
    values.tags = Array.isArray(record?.tags) ? record.tags.join(", ") : "";
    values.image_url = Array.isArray(record?.image_url) ? record.image_url.join("\n") : "";
    const profile = (record?.profile as Record<string, unknown>[] | undefined)?.[0];
    values.phone = String(profile?.phone || ""); values.bio = String(profile?.bio || "");
    values.key ||= "registration_enabled"; values.role ||= "user"; values.status ||= "pending"; values.quantity ||= "1"; values.value = typeof record?.value === "boolean" ? record.value : true;
    return values;
  });
  const [reason, setReason] = useState(""); const [busy, setBusy] = useState(false); const [error, setError] = useState("");
  const [image, setImage] = useState<{ fileName: string; fileData: string } | null>(null);
  const [lookups, setLookups] = useState<Record<string, AdminRecord[]>>({});
  const requestKey = useRef<string | null>(null);
  const editing = mode === "update";
  useEffect(() => {
    const abort = new AbortController();
    for (const lookup of ["users", "products", "posts"]) fetch(`/api/admin?resource=${lookup}&limit=100`, { signal: abort.signal }).then(res => res.ok ? res.json() : { items: [] }).then(result => setLookups(previous => ({ ...previous, [lookup]: result.items }))).catch(() => {});
    return () => abort.abort();
  }, []);
  let fields: Field[] = [];
  if (resource === "users") fields = [{ key: "full_name", label: "Display name", required: true }, { key: "email", label: "Email", type: "email", required: true }, ...(!editing ? [{ key: "password", label: "Password", type: "password", required: true }] : []), { key: "role", label: "Role", options: ["user", "admin"] }, { key: "phone", label: "Phone" }, { key: "bio", label: "Biography", type: "textarea" }];
  if (resource === "products") fields = [{ key: "title", label: "Product title", required: true }, { key: "description", label: "Description", type: "textarea", required: true }, { key: "ownerId", label: "Seller", lookup: "users", required: !editing, readonly: editing }, { key: "price", label: "Price (points)", type: "number", required: true }, { key: "quality", label: "Stock quantity", type: "number", required: true }, { key: "tags", label: "Tags" }, { key: "photo", label: "Image URL" }];
  if (resource === "posts") fields = [{ key: "description", label: "Description", type: "textarea", required: true }, { key: "user_id", label: "Author", lookup: "users", required: !editing, readonly: editing }, { key: "tags", label: "Tags" }, { key: "image_url", label: "Image URLs", type: "textarea" }];
  if (resource === "comments") fields = [{ key: "content", label: "Comment", type: "textarea", required: true }, { key: "post_id", label: "Post", lookup: "posts", required: !editing, readonly: editing }, { key: "user_id", label: "Author", lookup: "users", required: !editing, readonly: editing }];
  if (resource === "notifications") fields = [{ key: "user_id", label: "Member", lookup: "users", required: true }, { key: "title", label: "Title", required: true }, { key: "message", label: "Message", type: "textarea", required: true }, { key: "read", label: "Read", type: "checkbox" }];
  if (resource === "orders") fields = [...(!editing ? [{ key: "buyer_id", label: "Buyer", lookup: "users", required: true }, { key: "product_id", label: "Product", lookup: "products", required: true }, { key: "quantity", label: "Quantity", type: "number", required: true }] : [{ key: "status", label: "Status", options: ["pending", "confirmed", "canceled"] }]), { key: "buyerName", label: "Name" }, { key: "buyerEmail", label: "Email", type: "email" }, { key: "buyerPhone", label: "Phone" }, { key: "buyerAddress", label: "Address", type: "textarea" }];
  if (resource === "transactions") fields = editing ? [{ key: "reason", label: "Transaction note", type: "textarea", required: true }] : [{ key: "user_id", label: "Member", lookup: "users", required: true }, { key: "amount", label: "Point adjustment", type: "number", required: true }];
  if (resource === "settings") fields = [{ key: "key", label: "Setting", options: ["registration_enabled", "community_enabled", "marketplace_enabled", "quiz_eco-quiz_enabled", "quiz_waste-sorter_enabled", "quiz_recycle-match_enabled"] }, { key: "value", label: "Enabled", type: "checkbox" }];
  const verb = mode === "create" ? "Create record" : mode === "update" ? "Edit record" : mode === "delete" ? resource === "transactions" ? "Reverse adjustment" : "Delete record" : "Restore record";
  const submit = async (event: React.FormEvent) => {
    event.preventDefault(); if (busy) return;
    setBusy(true); setError("");
    try {
      requestKey.current ||= crypto.randomUUID();
      const values: Record<string, unknown> = {};
      for (const field of fields) values[field.key] = field.type === "number" ? Number(data[field.key]) : field.type === "checkbox" ? !!data[field.key] : String(data[field.key] || "");
      if (["products", "posts"].includes(resource)) { values.tags = String(data.tags || "").split(",").map(tag => tag.trim()).filter(Boolean); if (resource === "posts") values.image_url = String(data.image_url || "").split("\n").map(url => url.trim()).filter(Boolean); if (image) values.image = image; }
      const payload = resource === "transactions" && mode === "create" ? { action: "adjust-points", id: data.user_id, amount: Number(data.amount), reason } : { action: mode, resource, id: record?.id, data: values, reason };
      const res = await fetch("/api/admin", { method: "POST", headers: { "Content-Type": "application/json", "Idempotency-Key": requestKey.current }, body: JSON.stringify(payload) });
      const result = await res.json(); if (!res.ok) throw new Error(result.error || "Connection error. Please try again.");
      onSaved(); onClose(); toast.success(t("Changes saved."));
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Connection error. Please try again."); }
    finally { setBusy(false); }
  };
  return <Dialog open onOpenChange={open => { if (!open && !busy) onClose(); }}><DialogContent className="bg-card max-h-[90dvh] overflow-y-auto sm:max-w-xl"><DialogHeader><DialogTitle>{t(verb)} · {t(resource.charAt(0).toUpperCase() + resource.slice(1))}</DialogTitle><DialogDescription>{t(mode === "delete" ? "Content can be restored from deleted records. Pending orders are refunded before deletion." : "Changes are recorded in the audit history.")}</DialogDescription></DialogHeader><form className="app-form" onSubmit={submit}>
    {["create", "update"].includes(mode) && fields.map(field => <label key={field.key} htmlFor={`admin-field-${field.key}`}>{t(field.label)}{field.type === "checkbox" ? <input id={`admin-field-${field.key}`} className="admin-checkbox" type="checkbox" checked={!!data[field.key]} onChange={event => { setData(previous => ({ ...previous, [field.key]: event.target.checked })); requestKey.current = null; }} disabled={busy} /> : field.options ? <select id={`admin-field-${field.key}`} className="app-select" value={String(data[field.key] || field.options[0])} onChange={event => setData(previous => ({ ...previous, [field.key]: event.target.value }))} disabled={busy}>{field.options.map(option => <option key={option} value={option}>{t(option)}</option>)}</select> : field.type === "textarea" ? <textarea id={`admin-field-${field.key}`} rows={3} value={String(data[field.key] || "")} required={field.required} onChange={event => setData(previous => ({ ...previous, [field.key]: event.target.value }))} disabled={busy} /> : <><input id={`admin-field-${field.key}`} type={field.type || "text"} step={field.type === "number" ? "1" : undefined} list={field.lookup ? `admin-lookup-${field.key}` : undefined} value={String(data[field.key] || "")} required={field.required} readOnly={field.readonly} onChange={event => { setData(previous => ({ ...previous, [field.key]: event.target.value })); requestKey.current = null; }} disabled={busy} autoComplete={field.type === "password" ? "new-password" : "off"} />{field.lookup && <datalist id={`admin-lookup-${field.key}`}>{(lookups[field.lookup] || []).map(item => <option key={item.id} value={item.id}>{String(item.full_name || item.title || item.description || item.id).slice(0, 90)}</option>)}</datalist>}</>}</label>)}
    {["create", "update"].includes(mode) && ["products", "posts"].includes(resource) && <label>{t("Upload image")}<input type="file" accept="image/jpeg,image/png,image/webp,image/avif" disabled={busy} onChange={event => { const file = event.target.files?.[0]; if (!file) return; if (file.size > 2 * 1024 * 1024) { setError("Choose a photo under 2 MB."); return; } const reader = new FileReader(); reader.onload = () => setImage({ fileName: file.name, fileData: String(reader.result).split(",")[1] }); reader.readAsDataURL(file); }} />{image && <span className="form-note">{image.fileName}</span>}</label>}
    <label htmlFor="crud-audit-reason">{t("Reason")}<textarea id="crud-audit-reason" required minLength={5} maxLength={500} rows={2} value={reason} onChange={event => { setReason(event.target.value); requestKey.current = null; }} disabled={busy} /></label>{error && <p className="notice error" role="alert">{t(error)}</p>}<div className="form-actions"><button type="button" className="app-button secondary" disabled={busy} onClick={onClose}>{t("Cancel")}</button><button className="app-button" disabled={busy}>{t(busy ? "Saving…" : verb)}</button></div>
  </form></DialogContent></Dialog>;
}
