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
import { ArrowRight, Shield, Lock, Mail } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { usePreferences } from "@/context/PreferencesContext";

export function SignUpForm({
  className,
  ...props
}: React.ComponentPropsWithoutRef<"div">) {
  const { t } = usePreferences();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [repeatPassword, setRepeatPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    if (password !== repeatPassword) {
      setError("Passwords do not match");
      setIsLoading(false);
      return;
    }

    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || data.message || "Sign up failed");

      router.push("/");
      router.refresh();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "An error occurred");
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
          <CardTitle className="auth-clean-title">{t("Create Account")}</CardTitle>
          <CardDescription className="auth-clean-description">
            {t("Join the community and start sharing your upcycling projects")}
          </CardDescription>
        </CardHeader>
        <CardContent className="auth-clean-content">
          <form onSubmit={handleSignUp} className="auth-clean-form">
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
              <Label htmlFor="password" className="auth-clean-label">
                {t("Password")}
              </Label>
              <div className="auth-clean-input-wrapper">
                <Lock size={18} className="auth-clean-input-icon" aria-hidden="true" />
                <Input
                  id="password"
                  type="password"
                  required
                  minLength={8}
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={isLoading}
                />
              </div>
            </div>
            <div className="auth-clean-field">
              <Label htmlFor="repeat-password" className="auth-clean-label">
                {t("Confirm Password")}
              </Label>
              <div className="auth-clean-input-wrapper">
                <Lock size={18} className="auth-clean-input-icon" aria-hidden="true" />
                <Input
                  id="repeat-password"
                  type="password"
                  required
                  minLength={8}
                  autoComplete="new-password"
                  value={repeatPassword}
                  onChange={(e) => setRepeatPassword(e.target.value)}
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
              {isLoading ? t("Creating account…") : t("Sign up")}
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
    </div>
  );
}