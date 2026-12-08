"use client";
import { useAuth } from "@/context/AuthContext";
import { usePreferences } from "@/context/PreferencesContext";
import { ArrowUpRight, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { transferPoints } from "@/app/actions/transfer";
import { notifyIsland } from "@/lib/island";

export default function TransferPoints() {
  const [userId, setUserId] = useState("");
  const [amount, setAmount] = useState("");
  const [message, setMessage] = useState("");
  const [failed, setFailed] = useState(false);
  const [loading, setLoading] = useState(false);
  const user = useAuth();
  const { t } = usePreferences();
  const handleTransfer = async (event: React.FormEvent) => {
    event.preventDefault();
    if (loading) return;
    if (!user || !userId.trim() || !Number.isSafeInteger(Number(amount)) || Number(amount) <= 0) { setFailed(true); setMessage(t("Please enter a recipient and a valid amount.")); return; }
    setMessage(""); setLoading(true);
    try {
      const res = await transferPoints({ senderId: user.id, receiverId: userId.trim(), amount: Number(amount) });
      setFailed(!res.success);
      setMessage(res.success ? t("Points sent successfully.") : t(res.message));
      if (res.success) { setUserId(""); setAmount(""); window.dispatchEvent(new Event("w2w:refresh-user")); notifyIsland({ title: t("Points sent successfully."), message: `${Number(amount).toLocaleString()} ${t("points")}`, tone: "success" }); }
    } catch { setFailed(true); setMessage(t("Connection error. Please try again.")); }
    finally { setLoading(false); }
  };
  return <><h2>{t("Send points")}</h2><div className="mb-6" /><form className="app-form" onSubmit={handleTransfer}><label htmlFor="recipient">{t("Recipient user ID")}<input id="recipient" required value={userId} onChange={e => setUserId(e.target.value)} placeholder={t("Enter the recipient’s user ID")} autoComplete="off" /></label><label htmlFor="transfer-amount">{t("Amount")}<input id="transfer-amount" type="number" required min="1" step="1" max={user?.points || 0} value={amount} onChange={e => setAmount(e.target.value)} placeholder="0" /></label><p className="form-note">{t("Available")}: <strong>{(user?.points || 0).toLocaleString()} {t("points")}</strong></p><button type="submit" className="app-button" disabled={loading || !user}>{t(loading ? "Processing…" : "Send points")}<ArrowUpRight /></button>{message && <div className={`notice ${failed ? "error" : ""}`} role="status">{message}</div>}<p className="form-note flex gap-2 items-start"><ShieldCheck size={16} className="shrink-0 mt-0.5" />{t("Check the recipient before sending. Point transfers cannot be undone.")}</p></form></>;
}
