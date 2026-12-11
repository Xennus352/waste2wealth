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
import { ArrowRight, Leaf, Sparkles, Shield, Lock } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { usePreferences } from "@/context/PreferencesContext";
import Orb from "@/components/visual/Orb";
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

  return (
    <div className={cn("flex flex-col gap-6 auth-premium", className)} {...props}>
      <div className="auth-orb-wrapper" aria-hidden="true">
        <Orb
          colors={["#0b8f5f", "#34d399", "#064e3b"]}
          hoverIntensity={0.8}
          trail={0.6}
          rotateOnHover
          followCursor
          hue={0}
          size={1.2}
          glow={1.5}
          bleed={0.8}
          wobble={0.5}
          highlight={0.8}
          tiltX={0}
          tiltY={0}
          speed={0.7}
          backgroundColor="transparent"
          forceHoverState={false}
          clickPulse
          intro
          className="auth-orb"
        />
      </div>
      <Card className="auth-premium-card">
        <CardHeader className="auth-premium-header">
          <div className="auth-premium-icon" aria-hidden="true">
            <Shield size={28} />
          </div>
          <span className="auth-premium-badge" aria-hidden="true"><Sparkles size={16} /></span>
          <CardTitle className="auth-premium-title">{t("Reset Your Password")}</CardTitle>
          <CardDescription className="auth-premium-description">{t("Please enter your new password below.")}</CardDescription>
        </CardHeader>
        <CardContent className="auth-premium-content">
          <form onSubmit={handleSubmit} className="auth-premium-form">
            <div className="flex flex-col gap-6">
              <div className="grid gap-2">
                <Label htmlFor="current-password">{t("Current password (leave blank when using a reset link)")}</Label>
                <div className="auth-input-wrapper">
                  <Lock size={18} className="auth-input-icon" aria-hidden="true" />
                  <Input id="current-password" type="password" autoComplete="current-password" value={currentPassword} onChange={e => setCurrentPassword(e.target.value)} />
                </div>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="password">{t("New password")}</Label>
                <div className="auth-input-wrapper">
                  <Lock size={18} className="auth-input-icon" aria-hidden="true" />
                  <Input
                    id="password"
                    type="password"
                    placeholder={t("New password")}
                    required
                    minLength={8}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
              </div>
              {error && <p className="auth-premium-error" role="alert">{error}</p>}
              <Button type="submit" className="w-full auth-premium-submit" disabled={isLoading}>
                <Leaf size={16} />
                {isLoading ? t("Saving...") : t("Save new password")}
                <ArrowRight size={16} />
              </Button>
            </div>
            <div className="auth-premium-footer">
              {t("Already have an account?")}{" "}
              <Link href="/auth/login" className="auth-premium-link">
                {t("Login")}
              </Link>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
