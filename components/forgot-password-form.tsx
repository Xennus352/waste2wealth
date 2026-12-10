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
import { ArrowRight, CheckCircle2, Leaf, Sparkles } from "lucide-react";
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
    <div className={cn("flex flex-col gap-6 auth-cute", className)} {...props}>
      {success ? (
        <Card className="auth-cute-card">
          <CardHeader className="auth-cute-header">
            <span className="auth-cute-badge" aria-hidden="true"><CheckCircle2 size={17} /></span>
            <CardTitle className="auth-cute-title">{t("Check Your Email")}</CardTitle>
            <CardDescription className="auth-cute-description">{t("Password reset instructions sent")}</CardDescription>
          </CardHeader>
          <CardContent className="auth-cute-content">
            <p className="auth-cute-description">
              {t("If you registered using your email and password, you will receive a password reset email.")}
            </p>
          </CardContent>
        </Card>
      ) : (
        <Card className="auth-cute-card">
          <CardHeader className="auth-cute-header">
            <span className="auth-cute-badge" aria-hidden="true"><Sparkles size={15} /></span>
            <CardTitle className="auth-cute-title">{t("Reset Your Password")}</CardTitle>
            <CardDescription className="auth-cute-description">{t("Type in your email and we'll send you a link to reset your password")}</CardDescription>
          </CardHeader>
          <CardContent className="auth-cute-content">
            <form onSubmit={handleForgotPassword} className="auth-cute-form">
              <div className="flex flex-col gap-6">
                <div className="grid gap-2">
                  <Label htmlFor="email">{t("Email")}</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="m@example.com"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
                {error && <p className="auth-cute-error" role="alert">{error}</p>}
                <Button type="submit" className="w-full auth-cute-submit" disabled={isLoading}>
                  <Leaf size={16} />
                  {isLoading ? t("Sending...") : t("Send reset email")}
                  <ArrowRight size={16} />
                </Button>
              </div>
              <div className="auth-cute-footer">
                {t("Already have an account?")}{" "}
                <Link
                  href="/auth/login"
                  className="auth-cute-link"
                >
                  {t("Login")}
                </Link>
              </div>
            </form>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
