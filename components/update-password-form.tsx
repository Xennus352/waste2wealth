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
import { ArrowRight, Lock } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { usePreferences } from "@/context/PreferencesContext";

export function UpdatePasswordForm({
  className,
  ...props
}: React.ComponentPropsWithoutRef<"div">) {
  const { t } = usePreferences();
  const [currentPassword, setCurrentPassword] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      const token = new URLSearchParams(window.location.search).get("token");
      const endpoint = token ? "/api/auth/reset-password" : "/api/auth/update-password";
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(token ? { token, password } : { password, currentPassword }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || data.message || "Could not update password");
      router.push("/auth/login");
      router.refresh();
    } catch (error: unknown) {
      setError(error instanceof Error ? error.message : "An error occurred");
    } finally {
      setIsLoading(false);
    }
  };

  const hasToken = new URLSearchParams(window.location.search).has("token");

  return (
    <div className={cn("auth-clean-layout", className)} {...props}>
      <Card className="auth-clean-card">
        <CardHeader className="auth-clean-header">
          <div className="auth-clean-icon" aria-hidden="true">
            <Lock size={28} />
          </div>
          <CardTitle className="auth-clean-title">
            {hasToken ? t("Reset Your Password") : t("Update Password")}
          </CardTitle>
          <CardDescription className="auth-clean-description">
            {hasToken
              ? t("Enter your new password below")
              : t("Enter your current password and a new password")}
          </CardDescription>
        </CardHeader>
        <CardContent className="auth-clean-content">
          <form onSubmit={handleSubmit} className="auth-clean-form">
            {!hasToken && (
              <div className="auth-clean-field">
                <Label htmlFor="current-password" className="auth-clean-label">
                  {t("Current Password")}
                </Label>
                <div className="auth-clean-input-wrapper">
                  <Lock size={18} className="auth-clean-input-icon" aria-hidden="true" />
                  <Input
                    id="current-password"
                    type="password"
                    autoComplete="current-password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    disabled={isLoading}
                    placeholder={t("Enter current password")}
                  />
                </div>
              </div>
            )}
            <div className="auth-clean-field">
              <Label htmlFor="password" className="auth-clean-label">
                {t("New Password")}
              </Label>
              <div className="auth-clean-input-wrapper">
                <Lock size={18} className="auth-clean-input-icon" aria-hidden="true" />
                <Input
                  id="password"
                  type="password"
                  placeholder={t("Enter new password")}
                  required
                  minLength={8}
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
              {isLoading ? t("Saving…") : hasToken ? t("Reset Password") : t("Save Changes")}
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