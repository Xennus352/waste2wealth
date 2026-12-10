"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  BadgeCheck,
  Check,
  Clock3,
  Copy,
  ExternalLink,
  FileImage,
  LoaderCircle,
  Send,
  Sparkles,
  Upload,
} from "lucide-react";
import toast from "react-hot-toast";
import { usePreferences } from "@/context/PreferencesContext";
import { notifyIsland } from "@/lib/island";

type Package = { id: string; points: number; mmk: number; label: string; priceLabel: string };
type Recent = {
  id: string;
  points: number;
  mmk: number;
  status: string;
  created_at: string;
  rejection_reason?: string | null;
};
type LinkData = {
  linked: boolean;
  telegramUsername: string | null;
  botUsername: string | null;
  botUrl: string | null;
  url: string | null;
  rate: number;
  packages: Package[];
  paymentDetails: string | null;
  recent: Recent[];
};
type PaymentMethod = { label: string; value: string; copyValue: string };

const FEATURED = 500;
const STATUS_KEY: Record<string, string> = {
  pending: "Waiting for admin",
  approved: "Approved",
  rejected: "Rejected",
};

function parsePaymentMethods(raw: string | null): PaymentMethod[] {
  if (!raw) return [];
  return raw.split(/\r?\n/).map((line) => line.trim()).filter(Boolean).map((line) => {
    const match = line.match(/^(KBZ\s?Pay|KPay|Wave\s?Pay|WavePay)(?:\s*[:：–-]\s*|\s+)(.+)$/i);
    if (!match) return { label: "Payment account", value: line, copyValue: line };
    const details = match[2].trim();
    const number = details.match(/(?:\+?95|0)[\d\u1040-\u1049\s-]{5,}/)?.[0]?.trim();
    const account = number || details;
    return { label: match[1].replace(/\s+/g, " "), value: account, copyValue: account };
  });
}

export default function BuyPoints() {
  const { t, language } = usePreferences();
  const [data, setData] = useState<LinkData | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [pointsText, setPointsText] = useState("500");
  const [receipt, setReceipt] = useState<File | null>(null);
  const [copied, setCopied] = useState<string | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);

  const refresh = useCallback(async (method: "GET" | "POST" = "GET") => {
    const res = await fetch("/api/telegram/link", { method, cache: "no-store" });
    const json = await res.json().catch(() => null);
    if (!res.ok || !json) {
      throw new Error(
        res.status === 429
          ? "The app is busy right now. Please try again in a moment."
          : json?.error || "Could not load payment details.",
      );
    }
    setData(json);
    setLoadError(null);
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    let lastError: Error | null = null;
    // A single failed call used to hide the rate, the payment numbers and the
    // submit button. Retry quietly before telling the member it is broken.
    for (let attempt = 0; attempt < 3; attempt += 1) {
      try {
        await refresh(attempt === 0 ? "POST" : "GET");
        setLoading(false);
        return;
      } catch (error) {
        lastError = error as Error;
        if (attempt < 2) {
          await new Promise((resolve) => window.setTimeout(resolve, attempt === 0 ? 1_200 : 3_500));
        }
      }
    }
    setLoadError(lastError?.message || "Could not load payment details.");
    setLoading(false);
  }, [refresh]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    if (!data?.recent.some((row) => row.status === "pending")) return;
    const timer = window.setInterval(() => { if (document.hidden) return; void refresh().catch(() => undefined); }, 60_000);
    return () => window.clearInterval(timer);
  }, [data?.recent, refresh]);

  const points = /^\d+$/.test(pointsText) ? Number(pointsText) : 0;
  const totalMmk = useMemo(() => points > 0 && data ? points * data.rate : 0, [points, data]);
  const methods = useMemo(() => parsePaymentMethods(data?.paymentDetails || null), [data?.paymentDetails]);

  const choosePackage = (amount: number) => setPointsText(String(amount));

  const copyPayment = async (method: PaymentMethod) => {
    try {
      await navigator.clipboard.writeText(method.copyValue);
      setCopied(method.copyValue);
      toast.success(t("Copied"));
      window.setTimeout(() => setCopied(null), 1600);
    } catch {
      toast.error(t("Could not copy. Select and copy the number."));
    }
  };

  const submitReceipt = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!Number.isSafeInteger(points) || points < 1 || points > 100_000) {
      toast.error(t("Enter a whole point amount from 1 to 100,000."));
      return;
    }
    if (!receipt) {
      toast.error(t("Choose a receipt image first."));
      return;
    }
    const form = new FormData();
    form.set("points", String(points));
    form.set("receipt", receipt);
    setSubmitting(true);
    try {
      const res = await fetch("/api/telegram/purchase", { method: "POST", body: form });
      const json = await res.json();
      if (!res.ok) throw new Error(json?.error || "Could not submit your receipt.");
      setReceipt(null);
      if (fileInput.current) fileInput.current.value = "";
      toast.success(t("Receipt sent. Your points will be added after admin approval."));
      notifyIsland({
        title: t("Receipt sent for review"),
        message: t("Your points will be added automatically after the admin approves your payment."),
        tone: "success",
      });
      await refresh().catch(() => undefined);
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="buy">
      <header className="buy-intro">
        <div>
          <span className="buy-kicker"><Sparkles size={15} aria-hidden="true" />{t("Buy points")}</span>
          <h2>{t("Choose an amount and send your receipt")}</h2>
          <p>{t("Choose a popular amount or enter your own. Pay using KBZPay or Wave Pay, then upload your receipt for admin review.")}</p>
        </div>
        {data && <span className="buy-rate">{data.rate.toLocaleString("en-US")} <small>MMK = 1 {t("point")}</small></span>}
      </header>

      <div className="buy-account-state">
        <span className={`buy-state${data?.linked ? " is-on" : ""}`}>
          {data?.linked ? <BadgeCheck size={16} aria-hidden="true" /> : <Clock3 size={16} aria-hidden="true" />}
          {data?.linked
            ? `${t("Telegram connected")}${data.telegramUsername ? ` · @${data.telegramUsername}` : ""}`
            : t("You can submit your receipt here without connecting Telegram")}
        </span>
        {(data?.url || data?.botUrl) && (
          <a
            className={data.linked ? "buy-textbtn" : "connect-telegram-button"}
            href={data.url || data.botUrl || undefined}
            target="_blank"
            rel="noopener noreferrer"
          >
            {!data.linked && <span className="connect-telegram-icon" aria-hidden="true"><Send size={15} /></span>}
            <span>{data.linked ? t("Open bot") : t("Connect Telegram")}</span>
            <ExternalLink size={14} aria-hidden="true" />
          </a>
        )}
      </div>

      {!data && loadError && (
        <div className="buy-load-error" role="alert">
          <div>
            <strong>{t("Payment details did not load.")}</strong>
            <p>{t("This is usually a temporary connection problem. Your points and account are safe.")}</p>
          </div>
          <button type="button" className="app-button" onClick={() => void load()} disabled={loading}>
            {loading ? t("Retrying…") : t("Try again")}
          </button>
        </div>
      )}

      <form className="buy-form" onSubmit={submitReceipt}>
        <div className="buy-form-section">
          <div className="buy-section-heading">
            <span className="buy-step">1</span>
            <div><h3>{t("Choose points")}</h3><p>{t("Select a popular amount or enter a custom amount.")}</p></div>
          </div>
          <div className="buy-packs">
            {(data?.packages || []).map((pkg) => (
              <button
                key={pkg.id}
                type="button"
                className={`buy-pack${pkg.points === FEATURED ? " is-featured" : ""}${points === pkg.points ? " is-selected" : ""}`}
                onClick={() => choosePackage(pkg.points)}
                aria-pressed={points === pkg.points}
              >
                {pkg.points === FEATURED && <span className="buy-pack-badge">{t("Most popular")}</span>}
                <strong>{pkg.points.toLocaleString("en-US")}</strong>
                <span className="buy-pack-unit">{t("points")}</span>
                <span className="buy-pack-price">{pkg.priceLabel}</span>
              </button>
            ))}
            {loading && !data && [0, 1, 2, 3].map((i) => <div key={i} className="buy-pack is-loading" />)}
          </div>
          <label className="buy-amount-field">
            <span>{t("Or enter your amount")}</span>
            <div><input inputMode="numeric" type="number" min="1" max="100000" step="1" value={pointsText} onChange={(e) => setPointsText(e.target.value)} aria-label={t("Points amount")} /><span>{t("points")}</span></div>
          </label>
          <div className="buy-total" aria-live="polite"><span>{t("You will pay")}</span><strong>{totalMmk.toLocaleString("en-US")} MMK</strong></div>
        </div>

        <div className="buy-form-section">
          <div className="buy-section-heading">
            <span className="buy-step">2</span>
            <div><h3>{t("Pay to an account")}</h3><p>{t("Copy the KBZPay or Wave Pay number, then complete your transfer.")}</p></div>
          </div>
          {methods.length ? (
            <div className="buy-payment-methods">
              {methods.map((method) => (
                <div className="buy-payment-method" key={`${method.label}-${method.value}`}>
                  <div><span>{t(method.label)}</span><code>{method.value}</code></div>
                  <button type="button" onClick={() => void copyPayment(method)} aria-label={`${t("Copy")} ${method.label}`}>
                    {copied === method.copyValue ? <Check size={17} /> : <><Copy size={16} /><span>{t("Copy")}</span></>}
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="buy-payment-missing">
              {loading
                ? t("Loading payment details…")
                : data
                  ? t("Payment numbers are not set yet. Please contact the admin in Telegram.")
                  : t("Payment numbers did not load. Tap Try again.")}
            </div>
          )}
        </div>

        <div className="buy-form-section">
          <div className="buy-section-heading">
            <span className="buy-step">3</span>
            <div><h3>{t("Upload your receipt")}</h3><p>{t("Your receipt is sent to the admin in Telegram and is not saved in the app database.")}</p></div>
          </div>
          <label className={`buy-upload${receipt ? " has-file" : ""}`}>
            <input ref={fileInput} type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => setReceipt(e.target.files?.[0] || null)} />
            {receipt ? <FileImage size={21} aria-hidden="true" /> : <Upload size={21} aria-hidden="true" />}
            <span><strong>{receipt?.name || t("Choose receipt image")}</strong><small>{receipt ? `${(receipt.size / 1024 / 1024).toFixed(2)} MB` : t("JPG, PNG or WebP · up to 5 MB")}</small></span>
          </label>
          <button className="app-button buy-submit" type="submit" disabled={submitting || !data || !methods.length || !Number.isSafeInteger(points) || points < 1 || points > 100000 || !receipt}>
            {submitting ? <LoaderCircle className="buy-spin" size={17} aria-hidden="true" /> : <Upload size={17} aria-hidden="true" />}
            {submitting ? t("Sending receipt…") : t("Submit for approval")}
          </button>
          <p className="buy-submit-note">{t("Your points will be added automatically after the admin approves your payment.")}</p>
        </div>
      </form>

      {data && data.recent.length > 0 && (
        <div className="buy-recent">
          <h3>{t("Your recent requests")}</h3>
          <ul>
            {data.recent.map((row) => (
              <li key={row.id}>
                <span className={`buy-status is-${row.status}`}>{t(STATUS_KEY[row.status] || row.status)}</span>
                <strong>+{row.points.toLocaleString("en-US")} {t("points")}</strong>
                <small>{row.mmk.toLocaleString("en-US")} MMK</small>
                <time dateTime={row.created_at}>{new Intl.DateTimeFormat(language === "my" ? "my-MM" : "en-US", { dateStyle: "medium" }).format(new Date(row.created_at))}</time>
                {row.status === "rejected" && row.rejection_reason && <p className="buy-rejection-reason">{t("Admin reason")}: {row.rejection_reason}</p>}
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
