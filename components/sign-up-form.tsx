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
import { ArrowRight, Leaf, Sparkles, Shield, Lock, Mail, User } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { usePreferences } from "@/context/PreferencesContext";
import Orb from "@/components/visual/Orb";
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
          <CardTitle className="auth-premium-title">{t("Sign up")}</CardTitle>
          <CardDescription className="auth-premium-description">{t("Create a new account")}</CardDescription>
        </CardHeader>
        <CardContent className="auth-premium-content">
          <form onSubmit={handleSignUp} className="auth-premium-form">
            <div className="flex flex-col gap-6">
              <div className="grid gap-2">
                <Label htmlFor="email">{t("Email")}</Label>
                <div className="auth-input-wrapper">
                  <Mail size={18} className="auth-input-icon" aria-hidden="true" />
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
              </div>
              <div className="grid gap-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password">{t("Password")}</Label>
                </div>
                <div className="auth-input-wrapper">
                  <Lock size={18} className="auth-input-icon" aria-hidden="true" />
                  <Input
                    id="password"
                    type="password"
                    required
                    minLength={8}
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
              </div>
              <div className="grid gap-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="repeat-password">{t("Repeat Password")}</Label>
                </div>
                <div className="auth-input-wrapper">
                  <Lock size={18} className="auth-input-icon" aria-hidden="true" />
                  <Input
                    id="repeat-password"
                    type="password"
                    required
                    minLength={8}
                    autoComplete="new-password"
                    value={repeatPassword}
                    onChange={(e) => setRepeatPassword(e.target.value)}
                  />
                </div>
              </div>
              {error && <p className="auth-premium-error" role="alert">{error}</p>}
              <Button type="submit" className="w-full auth-premium-submit" disabled={isLoading}>
                <Leaf size={16} />
                {isLoading ? t("Creating an account...") : t("Sign up")}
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
