"use client";

import { useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  KeyRound,
  Loader2,
  Mail,
  RotateCcw,
} from "lucide-react";
import { AuthShell } from "@/components/auth/AuthShell";
import { usePreferences } from "@/context/PreferencesContext";

export function ForgotPasswordForm({
  className,
}: React.ComponentPropsWithoutRef<"div">) {
  const { t } = usePreferences();
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoading) return;
    setIsLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(
          data.error || data.message || "Could not send reset email"
        );
      }
      setSuccess(true);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthShell
      variant="forgot"
      className={className}
      badge={t(success ? "Reset Sent" : "Account Recovery")}
      title={t(success ? "Check Your Email" : "Reset Your Password")}
      description={
        success
          ? t("Password reset instructions sent")
          : t(
              "Enter your registered email and we'll send you a link to reset your password"
            )
      }
      icon={success ? <CheckCircle2 size={20} /> : <KeyRound size={20} />}
      footer={
        <p className="auth-switch-row">
          <Link href="/auth/login" className="auth-switch-link">
            <ArrowLeft size={14} />
            {t("Back to Login")}
          </Link>
        </p>
      }
    >
      {success ? (
        <div className="auth-success-panel">
          <div className="auth-success-icon-wrap" aria-hidden="true">
            <CheckCircle2 size={30} />
          </div>
          <p className="auth-success-copy">
            {t(
              "If you registered using your email and password, you will receive a password reset email."
            )}
          </p>
          <div className="auth-success-meta">
            <span>{email}</span>
          </div>
          <div className="auth-success-actions">
            <Link href="/auth/login" className="auth-submit-btn">
              <span>{t("Back to Login")}</span>
              <ArrowRight size={16} />
            </Link>
            <button
              type="button"
              className="auth-secondary-btn"
              onClick={() => {
                setSuccess(false);
                setError(null);
              }}
            >
              <RotateCcw size={15} />
              <span>{t("Try another email")}</span>
            </button>
          </div>
        </div>
      ) : (
        <form
          onSubmit={handleForgotPassword}
          className="auth-fields-form"
          noValidate
        >
          <div className="auth-field">
            <label htmlFor="email" className="auth-field-label">
              {t("Email Address")}
            </label>
            <div className="auth-input-box">
              <Mail size={17} className="auth-input-icon" aria-hidden="true" />
              <input
                id="email"
                name="email"
                type="email"
                placeholder="you@example.com"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={isLoading}
              />
            </div>
          </div>

          {error && (
            <div className="auth-alert auth-alert-error" role="alert">
              <AlertCircle size={16} aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            className="auth-submit-btn"
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <Loader2 size={17} className="animate-spin" />
                <span>{t("Sending…")}</span>
              </>
            ) : (
              <>
                <span>{t("Send reset link")}</span>
                <ArrowRight size={16} />
              </>
            )}
          </button>
        </form>
      )}
    </AuthShell>
  );
}
