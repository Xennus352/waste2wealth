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
import { ArrowRight, Leaf, Shield, Lock, Mail } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { usePreferences } from "@/context/PreferencesContext";

export function LoginForm({
  className,
  ...props
}: React.ComponentPropsWithoutRef<"div">) {
  const { t } = usePreferences();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || data.message || "Login failed");

      router.push("/");
      router.refresh();
    } catch (error: unknown) {
      setError(error instanceof Error ? error.message : "An error occurred");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={cn("auth-clean-layout", className)} {...props}>
      <Card className="auth-clean-card">
        <CardHeader className="auth-clean-header">
          <div className="auth-clean-icon" aria-hidden="true">
            <Shield size={28} />
          </div>
          <CardTitle className="auth-clean-title">{t("Welcome Back")}</CardTitle>
          <CardDescription className="auth-clean-description">
            {t("Enter your credentials to access your account")}
          </CardDescription>
        </CardHeader>
        <CardContent className="auth-clean-content">
          <form onSubmit={handleLogin} className="auth-clean-form">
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
            <div className="auth-clean-field">
              <div className="auth-clean-label-row">
                <Label htmlFor="password" className="auth-clean-label">
                  {t("Password")}
                </Label>
                <Link
                  href="/auth/forgot-password"
                  className="auth-clean-forgot-link"
                >
                  {t("Forgot password?")}
                </Link>
              </div>
              <div className="auth-clean-input-wrapper">
                <Lock size={18} className="auth-clean-input-icon" aria-hidden="true" />
                <Input
                  id="password"
                  type="password"
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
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
              {isLoading ? t("Signing in…") : t("Login")}
              <ArrowRight size={14} />
            </Button>
          </form>
          <div className="auth-clean-footer">
            {t("Don't have an account?")}{" "}
            <Link href="/auth/sign-up" className="auth-clean-link">
              {t("Sign up")}
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}