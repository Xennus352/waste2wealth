"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Leaf,
  Recycle,
  ShieldCheck,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { ThemeSwitcher } from "@/components/theme-switcher";
import { usePreferences } from "@/context/PreferencesContext";
import { cn } from "@/lib/utils";

type AuthVariant = "login" | "signup" | "forgot";

const SHOWCASE_COPY: Record<
  AuthVariant,
  {
    eyebrow: string;
    headline: string;
    subtext: string;
    photo: string;
    photoTitle: string;
    photoTag: string;
    metricValue: string;
    metricLabel: string;
    secondaryPhoto: string;
    secondaryTitle: string;
    secondaryPoints: string;
  }
> = {
  login: {
    eyebrow: "Circular Community",
    headline: "Turn everyday waste into lasting value.",
    subtext:
      "Share your upcycling builds, earn eco points, and trade sustainable creations with makers across the community.",
    photo: "/community/lamp.webp",
    photoTitle: "Upcycled Glass Bottle Lamp",
    photoTag: "Glass · DIY Build",
    metricValue: "2.4t+",
    metricLabel: "Waste diverted together",
    secondaryPhoto: "/community/planter.webp",
    secondaryTitle: "Self-Watering Bottle Planter",
    secondaryPoints: "+120 pts earned",
  },
  signup: {
    eyebrow: "Start Creating Today",
    headline: "Join thousands turning discards into craft.",
    subtext:
      "Create your free Waste2Wealth account to publish guides, collect eco rewards, and explore the green marketplace.",
    photo: "/community/basket.webp",
    photoTitle: "Woven Paper Storage Basket",
    photoTag: "Paper · Featured Craft",
    metricValue: "100%",
    metricLabel: "Free community access",
    secondaryPhoto: "/community/tote.webp",
    secondaryTitle: "Upcycled Denim & Fabric Tote",
    secondaryPoints: "+150 pts earned",
  },
  forgot: {
    eyebrow: "Account Security",
    headline: "Get back to your creative studio safely.",
    subtext:
      "We use encrypted one-time reset links that expire automatically in 30 minutes so your account stays protected.",
    photo: "/community/vase.webp",
    photoTitle: "Painted Glass Terrarium Vase",
    photoTag: "Glass · Zero Waste",
    metricValue: "30 min",
    metricLabel: "Encrypted reset link window",
    secondaryPhoto: "/community/bookshelf.webp",
    secondaryTitle: "Reclaimed Crate Bookshelf",
    secondaryPoints: "Verified maker",
  },
};

export function AuthShell({
  variant,
  badge,
  title,
  description,
  icon,
  children,
  footer,
  className,
}: {
  variant: AuthVariant;
  badge: string;
  title: string;
  description: string;
  icon: ReactNode;
  children: ReactNode;
  footer: ReactNode;
  className?: string;
}) {
  const { t, language, setLanguage, animations } = usePreferences();
  const showcase = SHOWCASE_COPY[variant];

  return (
    <div className={cn("auth-studio", className)}>
      {/* Left: Atmospheric Brand & Visual Showcase */}
      <aside className="auth-showcase" aria-hidden="false">
        <div className="auth-showcase-bg" aria-hidden="true">
          <span className="auth-showcase-orb auth-showcase-orb-1" />
          <span className="auth-showcase-orb auth-showcase-orb-2" />
          <span className="auth-showcase-grid" />
        </div>

        <div className="auth-showcase-inner">
          <div className="auth-showcase-top">
            <Link href="/" className="auth-brand">
              <span className="auth-brand-mark">
                <img src="/logo-mark.png" alt="" width={28} height={28} />
              </span>
              <span className="auth-brand-text">
                <strong>
                  Waste<span>2</span>Wealth
                </strong>
                <small lang="my">စွန့်ပစ်ပစ္စည်းမှ ဝင်ငွေဆီသို့</small>
              </span>
            </Link>

            <span className="auth-showcase-pill">
              <Sparkles size={13} />
              {t(showcase.eyebrow)}
            </span>
          </div>

          <motion.div
            className="auth-showcase-hero"
            initial={animations ? { opacity: 0, y: 18 } : false}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          >
            <h2>{t(showcase.headline)}</h2>
            <p>{t(showcase.subtext)}</p>
          </motion.div>

          {/* Realistic 3D Glassmorphic Showcase Cards */}
          <motion.div
            className="auth-showcase-visual"
            initial={animations ? { opacity: 0, y: 24, scale: 0.98 } : false}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.65, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="auth-feature-card">
              <div className="auth-feature-media">
                <img
                  src={showcase.photo}
                  alt={showcase.photoTitle}
                  loading="eager"
                />
                <span className="auth-feature-tag">
                  <Recycle size={12} />
                  {t(showcase.photoTag)}
                </span>
              </div>
              <div className="auth-feature-body">
                <strong>{t(showcase.photoTitle)}</strong>
                <div className="auth-feature-meta">
                  <span className="auth-feature-dot" />
                  <span>{t("Community Spotlight")}</span>
                </div>
              </div>
            </div>

            <div className="auth-float-stat">
              <span className="auth-float-stat-icon">
                <TrendingUp size={16} />
              </span>
              <div>
                <strong>{showcase.metricValue}</strong>
                <span>{t(showcase.metricLabel)}</span>
              </div>
            </div>

            <div className="auth-float-mini">
              <img
                src={showcase.secondaryPhoto}
                alt={showcase.secondaryTitle}
                loading="eager"
              />
              <div>
                <strong>{t(showcase.secondaryTitle)}</strong>
                <span>
                  <Leaf size={11} />
                  {t(showcase.secondaryPoints)}
                </span>
              </div>
            </div>
          </motion.div>

          <div className="auth-showcase-bottom">
            <div className="auth-trust-badges">
              <span>
                <ShieldCheck size={14} />
                {t("End-to-end encrypted")}
              </span>
              <span>
                <Leaf size={14} />
                {t("Eco-verified community")}
              </span>
            </div>
          </div>
        </div>
      </aside>

      {/* Right: Full-Height Interactive Form Workspace */}
      <section className="auth-workspace">
        <header className="auth-workspace-bar">
          <Link href="/" className="auth-back-link">
            <ArrowLeft size={16} />
            <span>{t("Back to home")}</span>
          </Link>

          <div className="auth-workspace-controls">
            <button
              type="button"
              className="auth-lang-btn"
              onClick={() => setLanguage(language === "en" ? "my" : "en")}
              aria-label={t("Language")}
            >
              {language === "en" ? "EN" : "မြန်မာ"}
            </button>
            <ThemeSwitcher />
          </div>
        </header>

        <div className="auth-workspace-center">
          <motion.div
            className="auth-form-container"
            initial={animations ? { opacity: 0, y: 16 } : false}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          >
            {/* Mobile Brand Header */}
            <Link href="/" className="auth-mobile-brand">
              <span className="auth-brand-mark">
                <img src="/logo-mark.png" alt="" width={24} height={24} />
              </span>
              <strong>
                Waste<span>2</span>Wealth
              </strong>
            </Link>

            <div className="auth-form-head">
              <div className="auth-form-badge-row">
                <span className="auth-form-icon" aria-hidden="true">
                  {icon}
                </span>
                <span className="auth-form-pill">{badge}</span>
              </div>
              <h1 className="auth-form-title">{title}</h1>
              <p className="auth-form-subtitle">{description}</p>
            </div>

            <div className="auth-form-body">{children}</div>

            <div className="auth-form-footer">{footer}</div>
          </motion.div>
        </div>

        <footer className="auth-workspace-foot">
          <span>© {new Date().getFullYear()} Waste2Wealth</span>
          <span>·</span>
          <span>{t("Sustainable upcycling community")}</span>
        </footer>
      </section>
    </div>
  );
}
