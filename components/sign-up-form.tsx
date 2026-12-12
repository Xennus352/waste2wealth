"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  UserPlus,
  UserRound,
} from "lucide-react";
import { AuthShell } from "@/components/auth/AuthShell";
import { useAuthActions } from "@/context/AuthContext";
import { usePreferences } from "@/context/PreferencesContext";

function evaluatePassword(pw: string) {
  let score = 0;
  if (pw.length >= 8) score += 1;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score += 1;
  if (/\d/.test(pw)) score += 1;
  if (/[^A-Za-z0-9]/.test(pw) || pw.length >= 12) score += 1;

  const labels = ["", "Weak", "Fair", "Good", "Strong"] as const;
  return { score, label: labels[score] };
}

export function SignUpForm({
  className,
}: React.ComponentPropsWithoutRef<"div">) {
  const { t } = usePreferences();
  const { setAuthUser, refreshUser } = useAuthActions();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [repeatPassword, setRepeatPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const strength = useMemo(() => evaluatePassword(password), [password]);
  const passwordsMatch =
    repeatPassword.length > 0 && password === repeatPassword;

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoading) return;
    setError(null);

    if (password.length < 8) {
      setError(t("Password must be at least 8 characters."));
      return;
    }

    if (password !== repeatPassword) {
      setError(t("Passwords do not match"));
      return;
    }

    setIsLoading(true);
    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({
          fullName: fullName.trim(),
          email: email.trim(),
          password,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || data.message || "Sign up failed");
      }

      if (data.user) {
        setAuthUser({
          ...data.user,
          points: 100,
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
      variant="signup"
      className={className}
      badge={t("Free Account")}
      title={t("Create Account")}
      description={t(
        "Join the community and start sharing your upcycling projects"
      )}
      icon={<UserPlus size={20} />}
      footer={
        <p className="auth-switch-row">
          <span>{t("Already have an account?")}</span>{" "}
          <Link href="/auth/login" className="auth-switch-link">
            {t("Login")}
            <ArrowRight size={14} />
          </Link>
        </p>
      }
    >
      <form onSubmit={handleSignUp} className="auth-fields-form" noValidate>
        <div className="auth-field">
          <label htmlFor="full-name" className="auth-field-label">
            {t("Full Name")}
          </label>
          <div className="auth-input-box">
            <UserRound
              size={17}
              className="auth-input-icon"
              aria-hidden="true"
            />
            <input
              id="full-name"
              name="fullName"
              type="text"
              placeholder={t("Your display name")}
              autoComplete="name"
              maxLength={120}
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              disabled={isLoading}
            />
          </div>
        </div>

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
          <label htmlFor="password" className="auth-field-label">
            {t("Password")}
          </label>
          <div className="auth-input-box">
            <Lock size={17} className="auth-input-icon" aria-hidden="true" />
            <input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              placeholder={t("At least 8 characters")}
              required
              minLength={8}
              autoComplete="new-password"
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
          {password.length > 0 && (
            <div className="auth-strength" aria-live="polite">
              <div className="auth-strength-bars">
                {[1, 2, 3, 4].map((level) => (
                  <span
                    key={level}
                    className={`auth-strength-bar${
                      strength.score >= level
                        ? ` is-level-${strength.score}`
                        : ""
                    }`}
                  />
                ))}
              </div>
              <span className="auth-strength-label">{t(strength.label)}</span>
            </div>
          )}
        </div>

        <div className="auth-field">
          <div className="auth-field-label-row">
            <label htmlFor="repeat-password" className="auth-field-label">
              {t("Confirm Password")}
            </label>
            {passwordsMatch && (
              <span className="auth-match-pill">
                <Check size={12} />
                {t("Matches")}
              </span>
            )}
          </div>
          <div className="auth-input-box">
            <Lock size={17} className="auth-input-icon" aria-hidden="true" />
            <input
              id="repeat-password"
              name="repeatPassword"
              type={showConfirm ? "text" : "password"}
              placeholder={t("Re-enter your password")}
              required
              minLength={8}
              autoComplete="new-password"
              value={repeatPassword}
              onChange={(e) => setRepeatPassword(e.target.value)}
              disabled={isLoading}
            />
            <button
              type="button"
              className="auth-eye-btn"
              onClick={() => setShowConfirm((prev) => !prev)}
              aria-label={t(showConfirm ? "Hide password" : "Show password")}
              tabIndex={-1}
            >
              {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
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
              <span>{t("Creating account…")}</span>
            </>
          ) : (
            <>
              <span>{t("Sign up")}</span>
              <ArrowRight size={16} />
            </>
          )}
        </button>
      </form>
    </AuthShell>
  );
}
