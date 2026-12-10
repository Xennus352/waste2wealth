"use client";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import TransferPoints from "@/components/pages/TransferPoints";
import TransitionHistory from "@/components/pages/TransitionHistory";
import BuyPoints from "@/components/pages/BuyPoints";
import { useAuth } from "@/context/AuthContext";
import { usePreferences } from "@/context/PreferencesContext";
import { ArrowLeftRight, ArrowUpRight, Check, Coins, Copy, History, Wallet } from "lucide-react";
import Link from "next/link";
import toast from "react-hot-toast";

const tabs = [
  { id: "transfer", label: "Transfer", icon: ArrowLeftRight },
  { id: "history", label: "History", icon: History },
  { id: "buy", label: "Buy points", icon: Coins },
];

function slugifyMember(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, ".")
    .replace(/^\.+|\.+$/g, "")
    .slice(0, 24);
}

function memberIdentityNumber(id: string): number {
  let hash = 0;
  for (const character of id) hash = (hash * 31 + character.charCodeAt(0)) >>> 0;
  return 1000 + (hash % 9000);
}

const steps = [
  { title: "Share your user ID", body: "Other members can use your ID to send you points." },
  { title: "Send points to a member", body: "Enter their member ID and the amount, then confirm." },
  { title: "Redeem in the marketplace", body: "Use your points to order products from the community." },
];

export default function PointsPage() {
  const user = useAuth();
  const { t } = usePreferences();
  const [active, setActive] = useState("transfer");
  const [copied, setCopied] = useState(false);

  const memberName = user?.full_name?.trim() || user?.email?.split("@")[0]?.trim() || "";
  const username = slugifyMember(user?.email?.split("@")[0] || memberName) || "member";
  const identityNumber = user ? memberIdentityNumber(user.id) : null;
  const nameSlug = slugifyMember(memberName) || username;
  const combinationName = user && identityNumber
    ? `${nameSlug}.${username}.${identityNumber}`.replace(/\.{2,}/g, ".")
    : "";
  const memberDisplayName = memberName || t("Member");

  const copyId = async () => {
    if (!user) return;
    try {
      await navigator.clipboard.writeText(user.id);
      setCopied(true);
      toast.success(t("User ID copied"));
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.error(t("Connection error. Please try again."));
    }
  };

  return <div className="page-container points-page">
    <div className="points-shell">
      <div className="page-heading points-heading">
        <div>
          <div className="eyebrow"><ArrowLeftRight size={15} />{t("Exchange points")}</div>
          <h1>{t("Put your points to good use.")}</h1>
          <p>{t("Send points to another member, browse your activity, or get recycling help.")}</p>
        </div>
        <Link href="/market" className="app-button secondary points-market-button">{t("Browse marketplace")}<ArrowUpRight /></Link>
      </div>

      <section className="points-summary" aria-label={t("Available balance")}>
        <div>
          <p className="points-summary-label"><Wallet size={15} />{t("Available balance")}</p>
          <p className="points-summary-value">{(user?.points || 0).toLocaleString()}<small>{t("points")}</small></p>
        </div>
        <div className="points-summary-id member-identity-card">
          <span>{t("Your member name")}</span>
          <strong className="member-identity-name">{memberDisplayName}</strong>
          <div className="member-identity-combo" aria-label={t("Member combination name")}>
            <span>{user ? `@${username}` : "—"}</span>
            <span>{user ? `#${identityNumber}` : "—"}</span>
            <strong>{combinationName || "—"}</strong>
          </div>
          <div className="points-id-line member-identity-actions">
            <button type="button" className="points-copy" onClick={copyId} disabled={!user} aria-label={t("Copy member ID")} title={t("Copy member ID")}>
              {copied ? <Check size={15} /> : <Copy size={15} />}
            </button>
          </div>
        </div>
      </section>

      <div className="panel points-workspace">
        <div className="points-tabs" role="tablist" aria-label={t("Exchange points")}>
          {tabs.map(({ id, label, icon: Icon }) => <button key={id} id={`tab-${id}`} role="tab" aria-selected={active === id} aria-controls="points-panel" onClick={() => setActive(id)}><Icon />{t(label)}</button>)}
        </div>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={active}
            id="points-panel"
            role="tabpanel"
            aria-labelledby={`tab-${active}`}
            className="points-panel-body"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          >
            {active === "transfer" && <TransferPoints />}
            {active === "history" && <TransitionHistory />}
            {active === "buy" && <BuyPoints />}
          </motion.div>
        </AnimatePresence>
      </div>

      <section className="points-help">
        <h2>{t("How it works")}</h2>
        <ol>
          {steps.map((step, index) => <li key={step.title}>
            <span className="points-help-index" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
            <h3>{t(step.title)}</h3>
            <p>{t(step.body)}</p>
          </li>)}
        </ol>
      </section>
    </div>
  </div>;
}
