"use client";
import { useState } from "react";
import { CheckCircle2, Eye, EyeOff, KeyRound } from "lucide-react";
import { usePreferences } from "@/context/PreferencesContext";
export default function UpdatePasswordPanel() {
  const { t } = usePreferences();
  const [current, setCurrent] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const submit = async (event: React.FormEvent) => {
    event.preventDefault(); if (busy) return;
    setError(""); setSuccess(false);
    if (password !== confirm) { setError("Passwords do not match."); return; }
    if (password === current) { setError("Choose a different password."); return; }
    if (password.length < 8 || new TextEncoder().encode(password).length > 72) { setError("Use at least 8 characters and no more than 72 bytes."); return; }
    setBusy(true);
    try {
      const res = await fetch("/api/auth/update-password", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ currentPassword: current, password }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not update password");
      setCurrent(""); setPassword(""); setConfirm(""); setSuccess(true);
      window.dispatchEvent(new Event("w2w:refresh-user"));
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Connection error. Please try again."); }
    finally { setBusy(false); }
  };
  return <section className="panel" id="password"><div className="setting-head"><KeyRound /><div><h2>{t("Update password")}</h2><p>{t("Use your current password to choose a new one.")}</p></div></div><form className="app-form password-form" onSubmit={submit}>
    <label htmlFor="settings-current-password">{t("Current password")}<input id="settings-current-password" type={show ? "text" : "password"} required autoComplete="current-password" value={current} onChange={event => setCurrent(event.target.value)} disabled={busy} /></label>
    <div className="password-pair"><label htmlFor="settings-new-password">{t("New password")}<input id="settings-new-password" type={show ? "text" : "password"} required minLength={8} autoComplete="new-password" value={password} onChange={event => setPassword(event.target.value)} disabled={busy} /></label><label htmlFor="settings-confirm-password">{t("Confirm new password")}<input id="settings-confirm-password" type={show ? "text" : "password"} required minLength={8} autoComplete="new-password" value={confirm} onChange={event => setConfirm(event.target.value)} disabled={busy} /></label></div>
    <div className="flex flex-wrap justify-between gap-4 items-center"><button type="button" className="password-visibility" onClick={() => setShow(value => !value)} aria-pressed={show}>{show ? <EyeOff size={16} /> : <Eye size={16} />}{t(show ? "Hide passwords" : "Show passwords")}</button><button className="app-button" disabled={busy}>{t(busy ? "Saving…" : "Update password")}</button></div>
    <p className="form-note">{t("Other sessions will be signed out after your password changes.")}</p>{error && <p className="notice error" role="alert">{t(error)}</p>}{success && <p className="notice flex items-center gap-2" role="status"><CheckCircle2 size={18} />{t("Password updated successfully.")}</p>}
  </form></section>;
}
