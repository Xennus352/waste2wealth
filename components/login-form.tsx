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
import { ArrowRight, Leaf, Sparkles } from "lucide-react";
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
    <div className={cn("flex flex-col gap-6 auth-cute", className)} {...props}>
      <Card className="auth-cute-card">
        <CardHeader className="auth-cute-header">
          <span className="auth-logo" aria-hidden="true">
            <img src="/logo-mark.png" alt="" width={40} height={40} />
          </span>
          <span className="auth-cute-badge" aria-hidden="true"><Sparkles size={15} /></span>
          <CardTitle className="auth-cute-title">{t("Login")}</CardTitle>
          <CardDescription className="auth-cute-description">{t("Enter your email below to login to your account")}</CardDescription>
        </CardHeader>
        <CardContent className="auth-cute-content">
          <form onSubmit={handleLogin} className="auth-cute-form">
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
              <div className="grid gap-2">
                <div className="flex items-center">
                  <Label htmlFor="password">{t("Password")}</Label>
                  <Link
                    href="/auth/forgot-password"
                    className="ml-auto inline-block text-sm underline-offset-4 hover:underline"
                  >
                    {t("Forgot your password?")}
                  </Link>
                </div>
                <Input
                  id="password"
                  type="password"
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
              {error && <p className="auth-cute-error" role="alert">{error}</p>}
              <Button type="submit" className="w-full auth-cute-submit" disabled={isLoading}>
                <Leaf size={16} />
                {isLoading ? t("Logging in...") : t("Login")}
                <ArrowRight size={16} />
              </Button>
            </div>
            <div className="auth-cute-footer">
              {t("Don't have an account?")}{" "}
              <Link
                href="/auth/sign-up"
                className="auth-cute-link"
              >
                {t("Sign up")}
              </Link>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
