"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
} from "lucide-react";
import { AuthShell } from "@/components/auth/AuthShell";
import { useAuthActions } from "@/context/AuthContext";
import { usePreferences } from "@/context/PreferencesContext";

export function LoginForm({
  className,
}: React.ComponentPropsWithoutRef<"div">) {
  const { t } = usePreferences();
  const { setAuthUser, refreshUser } = useAuthActions();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoading) return;
    setIsLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || data.message || "Login failed");
      }

      if (data.user) {
        setAuthUser({
          ...data.user,
          points: 0,
          user_metadata: { full_name: data.user.full_name },
        });
      }
      await refreshUser();
      router.replace("/");
      router.refresh();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthShell
      variant="login"
      className={className}
      badge={t("Member Sign In")}
      title={t("Welcome Back")}
      description={t("Enter your credentials to access your account")}
      icon={<ShieldCheck size={20} />}
      footer={
        <p className="auth-switch-row">
          <span>{t("Don't have an account?")}</span>{" "}
          <Link href="/auth/sign-up" className="auth-switch-link">
            {t("Sign up")}
            <ArrowRight size={14} />
          </Link>
        </p>
      }
    >
      <form onSubmit={handleLogin} className="auth-fields-form" noValidate>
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

        <div className="auth-field">
          <div className="auth-field-label-row">
            <label htmlFor="password" className="auth-field-label">
              {t("Password")}
            </label>
            <Link href="/auth/forgot-password" className="auth-forgot-link">
              {t("Forgot password?")}
            </Link>
          </div>
          <div className="auth-input-box">
            <Lock size={17} className="auth-input-icon" aria-hidden="true" />
            <input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              placeholder="••••••••"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={isLoading}
            />
            <button
              type="button"
              className="auth-eye-btn"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={t(showPassword ? "Hide password" : "Show password")}
              tabIndex={-1}
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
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
              <span>{t("Signing in…")}</span>
            </>
          ) : (
            <>
              <span>{t("Login")}</span>
              <ArrowRight size={16} />
            </>
          )}
        </button>
      </form>
    </AuthShell>
  );
}
