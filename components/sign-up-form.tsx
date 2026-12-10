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
    <div className={cn("flex flex-col gap-6 auth-cute", className)} {...props}>
      <Card className="auth-cute-card">
        <CardHeader className="auth-cute-header">
          <span className="auth-cute-badge" aria-hidden="true"><Sparkles size={15} /></span>
          <CardTitle className="auth-cute-title">{t("Sign up")}</CardTitle>
          <CardDescription className="auth-cute-description">{t("Create a new account")}</CardDescription>
        </CardHeader>
        <CardContent className="auth-cute-content">
          <form onSubmit={handleSignUp} className="auth-cute-form">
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
                </div>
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
              <div className="grid gap-2">
                <div className="flex items-center">
                  <Label htmlFor="repeat-password">{t("Repeat Password")}</Label>
                </div>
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
              {error && <p className="auth-cute-error" role="alert">{error}</p>}
              <Button type="submit" className="w-full auth-cute-submit" disabled={isLoading}>
                <Leaf size={16} />
                {isLoading ? t("Creating an account...") : t("Sign up")}
                <ArrowRight size={16} />
              </Button>
            </div>
            <div className="auth-cute-footer">
              {t("Already have an account?")}{" "}
              <Link href="/auth/login" className="auth-cute-link">
                {t("Login")}
              </Link>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
