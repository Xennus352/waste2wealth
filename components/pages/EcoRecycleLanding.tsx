"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  ArrowRight,
  CheckCircle,
  Leaf,
  Recycle,
  ShoppingBag,
  Sprout,
  TrendingUp,
  UploadCloud,
  Users,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { usePreferences } from "@/context/PreferencesContext";

gsap.registerPlugin(ScrollTrigger);

export default function EcoRecycleLanding() {
  const router = useRouter();
  const { t, animations } = usePreferences();
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (!animations || prefersReduced) {
      return;
    }

    const ctx = gsap.context(() => {
      // Hero staggered entrance
      gsap.fromTo(
        ".gsap-hero-item",
        { opacity: 0, y: 24 },
        {
          opacity: 1,
          y: 0,
          duration: 0.7,
          stagger: 0.08,
          ease: "power3.out",
          clearProps: "transform",
        },
      );

      gsap.fromTo(
        ".gsap-hero-visual",
        { opacity: 0, y: 28, scale: 0.97 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.85,
          delay: 0.15,
          ease: "power3.out",
          clearProps: "transform",
        },
      );

      // Gentle continuous float on hero badges
      gsap.to(".gsap-float-slow", {
        y: -8,
        duration: 3,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      });

      gsap.to(".gsap-float-alt", {
        y: -6,
        duration: 2.6,
        delay: 0.5,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      });

      // Stats bar scroll reveal
      gsap.fromTo(
        ".gsap-stat",
        { opacity: 0, y: 18 },
        {
          opacity: 1,
          y: 0,
          duration: 0.55,
          stagger: 0.08,
          ease: "power2.out",
          clearProps: "transform",
          scrollTrigger: {
            trigger: ".gsap-stats-section",
            start: "top 88%",
            once: true,
          },
        },
      );

      // How it works heading + cards
      gsap.fromTo(
        ".gsap-how-heading",
        { opacity: 0, y: 22 },
        {
          opacity: 1,
          y: 0,
          duration: 0.6,
          ease: "power3.out",
          clearProps: "transform",
          scrollTrigger: {
            trigger: ".gsap-how-heading",
            start: "top 88%",
            once: true,
          },
        },
      );

      gsap.fromTo(
        ".gsap-feature-card",
        { opacity: 0, y: 26 },
        {
          opacity: 1,
          y: 0,
          duration: 0.65,
          stagger: 0.1,
          ease: "power3.out",
          clearProps: "transform",
          scrollTrigger: {
            trigger: ".gsap-feature-grid",
            start: "top 86%",
            once: true,
          },
        },
      );

      // Impact section
      gsap.fromTo(
        ".gsap-impact-visual",
        { opacity: 0, x: -28 },
        {
          opacity: 1,
          x: 0,
          duration: 0.7,
          ease: "power3.out",
          clearProps: "transform",
          scrollTrigger: {
            trigger: ".gsap-impact-section",
            start: "top 85%",
            once: true,
          },
        },
      );

      gsap.fromTo(
        ".gsap-impact-content",
        { opacity: 0, x: 28 },
        {
          opacity: 1,
          x: 0,
          duration: 0.7,
          delay: 0.08,
          ease: "power3.out",
          clearProps: "transform",
          scrollTrigger: {
            trigger: ".gsap-impact-section",
            start: "top 85%",
            once: true,
          },
        },
      );

      // CTA banner
      gsap.fromTo(
        ".gsap-cta-card",
        { opacity: 0, y: 24, scale: 0.98 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.7,
          ease: "power3.out",
          clearProps: "transform",
          scrollTrigger: {
            trigger: ".gsap-cta-card",
            start: "top 88%",
            once: true,
          },
        },
      );
    }, rootRef);

    return () => ctx.revert();
  }, [animations]);

  const features = [
    {
      icon: UploadCloud,
      title: t("Post Recycled Products"),
      desc: t(
        "Upload your recycled or reusable items in seconds and reach eco-conscious buyers."
      ),
    },
    {
      icon: ShoppingBag,
      title: t("Buy Sustainable Goods"),
      desc: t(
        "Discover affordable recycled products that reduce waste and save resources."
      ),
    },
    {
      icon: Users,
      title: t("Connect & Trade"),
      desc: t(
        "Chat, trade, and build a community that believes in sustainability."
      ),
    },
  ];

  const stats = [
    { value: "12.5K+", label: t("Active Members") },
    { value: "8.2K+", label: t("Products Listed") },
    { value: "45K+", label: t("Items Recycled") },
    { value: "98%", label: t("Satisfaction Rate") },
  ];

  const impact = [
    {
      icon: Leaf,
      title: t("Reduce Waste"),
      desc: t("Keep usable items out of landfills"),
    },
    {
      icon: Recycle,
      title: t("Save Energy"),
      desc: t("Recycling uses less energy than new production"),
    },
    {
      icon: TrendingUp,
      title: t("Earn Income"),
      desc: t("Turn unwanted items into extra cash"),
    },
  ];

  return (
    <div ref={rootRef} className="pb-4">
      {/* ================= HERO ================= */}
      <section className="relative overflow-hidden rounded-[26px] bg-brand-900 text-brand-50 shadow-[0_30px_70px_-40px_rgba(5,37,24,0.9)]">
        <div
          className="absolute inset-0"
          aria-hidden="true"
          style={{
            background:
              "radial-gradient(130% 120% at 0% 0%, #14532d 0%, #0a3820 42%, #052518 100%)",
          }}
        />
        <div className="absolute inset-0 opacity-[0.06]" aria-hidden="true">
          <svg width="100%" height="100%">
            <defs>
              <pattern id="hero-grid" width="56" height="56" patternUnits="userSpaceOnUse">
                <path d="M 56 0 L 0 0 0 56" fill="none" stroke="#c6e7c5" strokeWidth="1" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#hero-grid)" />
          </svg>
        </div>
        <div
          className="absolute -right-24 -top-24 h-[420px] w-[420px] rounded-full opacity-30 blur-3xl"
          style={{ background: "radial-gradient(circle, #3f9e55 0%, transparent 70%)" }}
          aria-hidden="true"
        />

        <div className="relative px-5 py-12 sm:px-9 sm:py-14 lg:px-14 lg:py-20">
          <div className="grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
            {/* Copy */}
            <div>
              <span className="gsap-hero-item inline-flex items-center gap-2 rounded-full border border-brand-300/30 bg-brand-50/10 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-brand-200">
                <Sprout className="h-4 w-4" aria-hidden="true" />
                {t("Waste to Wealth")}
              </span>

              <h1 className="gsap-hero-item mt-6 text-brand-50">
                {t("Turn waste into")}{" "}
                <span className="text-brand-300">{t("wealth")}</span>
              </h1>

              <p className="gsap-hero-item mt-4 text-lg font-medium text-brand-200">
                {t("Give your items a second life")}
              </p>

              <p className="gsap-hero-item mt-4 max-w-xl text-[15px] leading-relaxed text-brand-100/85">
                {t(
                  "Waste to Wealth is a marketplace for recycled and upcycled products. Sell your reusable items, discover unique sustainable goods, and join a community building a circular economy."
                )}
              </p>

              <div className="gsap-hero-item mt-8 flex flex-col gap-3 sm:flex-row">
                <button
                  onClick={() => router.push("/auth/sign-up")}
                  className="btn btn-lg group bg-brand-50 text-brand-900 hover:bg-white"
                >
                  {t("Start Selling")}
                  <ArrowRight
                    className="h-5 w-5 transition-transform group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </button>
                <Link
                  href="/market"
                  className="btn btn-lg border border-brand-200/40 bg-transparent text-brand-50 hover:bg-brand-50/10"
                >
                  {t("Browse Marketplace")}
                </Link>
              </div>

              <ul className="gsap-hero-item mt-9 flex flex-wrap gap-x-6 gap-y-3 text-sm text-brand-100/80">
                {[t("Free to join"), t("Secure payments"), t("Eco-verified sellers")].map(
                  (item) => (
                    <li key={item} className="flex items-center gap-2">
                      <CheckCircle className="h-[18px] w-[18px] text-brand-300" aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  )
                )}
              </ul>
            </div>

            {/* Visual */}
            <div className="gsap-hero-visual relative mx-auto w-full max-w-[460px] lg:max-w-none">
              <div className="relative aspect-[4/5] overflow-hidden rounded-[22px] border border-brand-200/20 bg-brand-800">
                <img
                  src="/community/basket.webp"
                  alt={t("Recycled furniture and upcycled products showcase")}
                  className="h-full w-full object-cover"
                  loading="eager"
                  decoding="async"
                />
                <div
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background:
                      "linear-gradient(180deg, rgba(5,37,24,0) 45%, rgba(5,37,24,0.55) 100%)",
                  }}
                  aria-hidden="true"
                />
              </div>

              <div className="gsap-float-slow absolute -left-3 top-6 flex items-center gap-3 rounded-2xl border border-line bg-surface px-3.5 py-3 shadow-xl sm:-left-6">
                <span className="grid h-10 w-10 place-items-center rounded-full bg-accent-light text-accent">
                  <Users className="h-5 w-5" aria-hidden="true" />
                </span>
                <span>
                  <strong className="block text-sm font-bold text-ink">12,500+</strong>
                  <small className="block text-xs text-ink-subtle">
                    {t("Active members")}
                  </small>
                </span>
              </div>

              <div className="gsap-float-alt absolute -right-3 bottom-6 flex items-center gap-3 rounded-2xl border border-line bg-surface px-3.5 py-3 shadow-xl sm:-right-6">
                <span className="grid h-10 w-10 place-items-center rounded-full bg-brand-100 text-brand-700">
                  <Recycle className="h-5 w-5" aria-hidden="true" />
                </span>
                <span>
                  <strong className="block text-sm font-bold text-ink">45,000+</strong>
                  <small className="block text-xs text-ink-subtle">
                    {t("Items recycled")}
                  </small>
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= STATS ================= */}
      <section className="gsap-stats-section mt-4 rounded-[22px] border border-line bg-surface">
        <div className="grid grid-cols-2 divide-line sm:grid-cols-4 sm:divide-x">
          {stats.map((stat, i) => (
            <div
              key={stat.label}
              className={`gsap-stat px-4 py-6 text-center ${
                i < 2 ? "border-b border-line sm:border-b-0" : ""
              } ${i % 2 === 0 ? "border-r border-line sm:border-r-0" : ""}`}
            >
              <p className="text-2xl font-bold tabular-nums text-accent sm:text-3xl">
                {stat.value}
              </p>
              <p className="mt-1 text-[13px] font-medium text-ink-muted">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ================= HOW IT WORKS ================= */}
      <section className="py-14 sm:py-16 lg:py-20">
        <div className="gsap-how-heading mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full bg-accent-light px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-accent">
            <Recycle className="h-4 w-4" aria-hidden="true" />
            {t("How it works")}
          </span>
          <h2 className="mt-4">{t("Three steps to start trading")}</h2>
          <p className="mt-3 text-[15px] text-ink-muted">
            {t("Simple, secure, and built for the circular economy")}
          </p>
        </div>

        <div className="gsap-feature-grid mt-10 grid gap-5 md:grid-cols-3">
          {features.map((feature, i) => (
            <article
              key={feature.title}
              className="gsap-feature-card group relative overflow-hidden rounded-[20px] border border-line bg-surface p-6 shadow-sm hover:-translate-y-1 hover:border-brand-300 hover:shadow-lg sm:p-7"
            >
              <span
                className="pointer-events-none absolute right-5 top-4 text-5xl font-bold text-accent/15 transition-colors group-hover:text-accent/25"
                aria-hidden="true"
              >
                0{i + 1}
              </span>
              <span className="relative grid h-12 w-12 place-items-center rounded-2xl bg-accent-light text-accent">
                <feature.icon className="h-6 w-6" aria-hidden="true" />
              </span>
              <h3 className="relative mt-5 text-lg font-semibold text-ink">
                {feature.title}
              </h3>
              <p className="relative mt-2 text-sm leading-relaxed text-ink-muted">
                {feature.desc}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* ================= IMPACT ================= */}
      <section className="gsap-impact-section rounded-[26px] border border-line bg-surface px-5 py-12 sm:px-9 sm:py-14 lg:px-14">
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <div className="gsap-impact-visual relative mx-auto w-full max-w-md lg:mx-0">
            <div className="aspect-square overflow-hidden rounded-[22px] bg-surface-alt">
              <img
                src="/community/lamp.webp"
                alt={t("Community members trading recycled goods")}
                className="h-full w-full object-cover"
                loading="eager"
                decoding="async"
              />
            </div>
            <div className="absolute -bottom-5 left-4 flex items-center gap-3 rounded-2xl bg-brand-800 px-4 py-3 text-brand-50 shadow-xl sm:left-6">
              <Recycle className="h-5 w-5 text-brand-300" aria-hidden="true" />
              <span>
                <strong className="block text-sm font-semibold">
                  {t("Reduce · Reuse · Earn")}
                </strong>
                <small className="block text-xs text-brand-200">
                  {t("Join the circular economy")}
                </small>
              </span>
            </div>
          </div>

          <div className="gsap-impact-content">
            <span className="inline-flex items-center gap-2 rounded-full bg-accent-light px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-accent">
              <Leaf className="h-4 w-4" aria-hidden="true" />
              {t("Impact")}
            </span>
            <h2 className="mt-4">{t("Every post makes an impact")}</h2>
            <p className="mt-3 text-[15px] leading-relaxed text-ink-muted">
              {t(
                "By buying and selling recycled products, you reduce waste, save energy, and support a circular economy that benefits everyone."
              )}
            </p>

            <ul className="mt-7 space-y-3">
              {impact.map((item) => (
                <li
                  key={item.title}
                  className="flex items-start gap-4 rounded-2xl border border-line bg-surface-alt p-4"
                >
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-700 text-brand-50">
                    <item.icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span>
                    <strong className="block text-sm font-semibold text-ink">
                      {item.title}
                    </strong>
                    <span className="mt-0.5 block text-[13px] leading-relaxed text-ink-muted">
                      {item.desc}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ================= CTA ================= */}
      <section className="py-14 sm:py-16 lg:py-20">
        <div
          className="gsap-cta-card relative overflow-hidden rounded-[26px] px-6 py-12 text-center sm:px-10 sm:py-14"
          style={{
            background:
              "radial-gradient(120% 140% at 50% 0%, #14532d 0%, #0a3820 55%, #052518 100%)",
          }}
        >
          <div className="absolute inset-0 opacity-[0.08]" aria-hidden="true">
            <svg width="100%" height="100%">
              <defs>
                <pattern id="cta-dots" width="34" height="34" patternUnits="userSpaceOnUse">
                  <circle cx="17" cy="17" r="1.4" fill="#c6e7c5" />
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#cta-dots)" />
            </svg>
          </div>

          <div className="relative mx-auto max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-brand-300/30 bg-brand-50/10 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-brand-200">
              <Leaf className="h-4 w-4" aria-hidden="true" />
              {t("Ready to Start?")}
            </span>
            <h2 className="mt-4 text-brand-50">
              {t("Join thousands building a sustainable future")}
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-brand-200">
              {t(
                "Create your free account today and start turning waste into wealth."
              )}
            </p>
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <button
                onClick={() => router.push("/auth/sign-up")}
                className="btn btn-lg group bg-brand-50 text-brand-900 hover:bg-white"
              >
                {t("Create Free Account")}
                <ArrowRight
                  className="h-5 w-5 transition-transform group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </button>
              <Link
                href="/market"
                className="btn btn-lg border border-brand-200/40 bg-transparent text-brand-50 hover:bg-brand-50/10"
              >
                {t("Explore Marketplace")}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ================= FOOTER ================= */}
      <footer className="rounded-[22px] border border-line bg-surface px-5 py-8 sm:px-8">
        <div className="flex flex-col items-center justify-between gap-6 lg:flex-row">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-800 text-brand-100">
              <Leaf className="h-5 w-5" aria-hidden="true" />
            </span>
            <span>
              <strong className="block text-sm font-semibold text-ink">
                {t("Waste to Wealth")}
              </strong>
              <small className="block text-xs text-ink-subtle">
                {t("Turning Waste Into Wealth")}
              </small>
            </span>
          </div>

          <p className="text-center text-[13px] text-ink-subtle lg:text-left">
            © {new Date().getFullYear()} Waste to Wealth. {t("All rights reserved.")}
          </p>

          <nav className="flex items-center gap-2" aria-label={t("Community")}>
            {[
              { label: t("Marketplace"), href: "/market" },
              { label: t("Sign in"), href: "/auth/login" },
              { label: t("Sign up"), href: "/auth/sign-up" },
            ].map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="rounded-full px-3 py-1.5 text-[13px] font-medium text-ink-muted transition hover:bg-surface hover:text-accent"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
      </footer>
    </div>
  );
}
