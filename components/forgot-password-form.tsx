"use client";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ArrowRight, CheckCircle2, Lock, Mail } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { usePreferences } from "@/context/PreferencesContext";

export function ForgotPasswordForm({
  className,
  ...props
}: React.ComponentPropsWithoutRef<"div">) {
  const { t } = usePreferences();
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || data.message || "Could not send reset email");
      setSuccess(true);
    } catch (error: unknown) {
      setError(error instanceof Error ? error.message : "An error occurred");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={cn("auth-clean-layout", className)} {...props}>
      {success ? (
        <Card className="auth-clean-card">
          <CardHeader className="auth-clean-header">
            <div className="auth-clean-icon" aria-hidden="true">
              <CheckCircle2 size={28} />
            </div>
            <CardTitle className="auth-clean-title">{t("Check Your Email")}</CardTitle>
            <CardDescription className="auth-clean-description">
              {t("Password reset instructions sent")}
            </CardDescription>
          </CardHeader>
          <CardContent className="auth-clean-content">
            <p className="auth-clean-description">
              {t("If you registered using your email and password, you will receive a password reset email.")}
            </p>
            <div className="auth-clean-footer">
              <Link href="/auth/login" className="auth-clean-link">
                {t("Back to Login")}
                <ArrowRight size={14} />
              </Link>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card className="auth-clean-card">
          <CardHeader className="auth-clean-header">
            <div className="auth-clean-icon" aria-hidden="true">
              <Lock size={28} />
            </div>
            <CardTitle className="auth-clean-title">{t("Reset Your Password")}</CardTitle>
            <CardDescription className="auth-clean-description">
              {t("Enter your registered email and we'll send you a link to reset your password")}
            </CardDescription>
          </CardHeader>
          <CardContent className="auth-clean-content">
            <form onSubmit={handleForgotPassword} className="auth-clean-form">
              <div className="auth-clean-field">
                <Label htmlFor="email" className="auth-clean-label">
                  {t("Email Address")}
                </Label>
                <div className="auth-clean-input-wrapper">
                  <Mail size={18} className="auth-clean-input-icon" aria-hidden="true" />
                  <Input
                    id="email"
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
              {error && <p className="auth-clean-error" role="alert">{error}</p>}
              <Button
                type="submit"
                className="auth-clean-submit"
                disabled={isLoading}
              >
                {isLoading ? t("Sending…") : t("Send reset link")}
                <ArrowRight size={14} />
              </Button>
            </form>
            <div className="auth-clean-footer">
              {t("Already have an account?")}{" "}
              <Link href="/auth/login" className="auth-clean-link">
                {t("Login")}
              </Link>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}