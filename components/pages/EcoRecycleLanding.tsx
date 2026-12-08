"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle,
  Coins,
  Leaf,
  Recycle,
  ShoppingBag,
  Sparkles,
  Sprout,
  TrendingUp,
  UploadCloud,
  Users,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { usePreferences } from "@/context/PreferencesContext";

gsap.registerPlugin(ScrollTrigger);

function Counter({
  value,
  decimals = 0,
  suffix = "",
}: {
  value: number;
  decimals?: number;
  suffix?: string;
}) {
  const ref = useRef<HTMLElement>(null);
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      setDisplay(value);
      return;
    }

    let frame = 0;
    let started = false;
    const run = () => {
      const start = performance.now();
      const duration = 1500;
      const tick = (now: number) => {
        const progress = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - progress, 3);
        setDisplay(value * eased);
        if (progress < 1) frame = window.requestAnimationFrame(tick);
      };
      frame = window.requestAnimationFrame(tick);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && !started) {
          started = true;
          run();
          observer.disconnect();
        }
      },
      { threshold: 0.35 },
    );
    observer.observe(el);

    return () => {
      observer.disconnect();
      window.cancelAnimationFrame(frame);
    };
  }, [value]);

  const formatted =
    decimals > 0
      ? display.toFixed(decimals)
      : Math.round(display).toLocaleString("en-US");

  return <strong ref={ref as React.RefObject<HTMLElement>}>{formatted}{suffix}</strong>;
}

export default function EcoRecycleLanding() {
  const router = useRouter();
  const { t, animations } = usePreferences();
  const rootRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (!animations || prefersReduced) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".hero-badge, .hero-title, .hero-sub, .hero-actions, .hero-proof",
        { opacity: 0, y: 34, filter: "blur(10px)" },
        {
          opacity: 1,
          y: 0,
          filter: "blur(0px)",
          duration: 0.95,
          stagger: 0.09,
          ease: "power3.out",
          clearProps: "transform,filter",
        },
      );

      gsap.fromTo(
        ".hero-stage",
        { opacity: 0, scale: 0.9, y: 34 },
        {
          opacity: 1,
          scale: 1,
          y: 0,
          duration: 1.15,
          delay: 0.1,
          ease: "power3.out",
          clearProps: "transform",
        },
      );

      // The opening scene drifts apart as you scroll, like a camera push.
      gsap
        .timeline({
          scrollTrigger: {
            trigger: ".hero-scene",
            start: "top top",
            end: "bottom top",
            scrub: 0.8,
          },
        })
        .to(".hero-copy-inner", { y: -70, opacity: 0.18, ease: "none" }, 0)
        .to(".hero-stage", { y: 90, scale: 1.06, ease: "none" }, 0)
        .to(".hero-scroll", { opacity: 0, ease: "none" }, 0)
        .to(".hero-grid", { y: -50, ease: "none" }, 0);

      gsap.utils
        .toArray<HTMLElement>(".landing-section, .hero-marquee, .landing-footer")
        .forEach((section) => {
          gsap.fromTo(
            section,
            { opacity: 0, y: 44 },
            {
              opacity: 1,
              y: 0,
              duration: 0.85,
              ease: "power3.out",
              clearProps: "transform",
              scrollTrigger: {
                trigger: section,
                start: "top 90%",
                once: true,
              },
            },
          );
        });
    }, rootRef);

    return () => ctx.revert();
  }, [animations]);

  // Pointer parallax on the 3D stage.
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (reduce || !fine || !animations) return;

    gsap.set(stage, { transformPerspective: 1300 });
    const rotateY = gsap.quickTo(stage, "rotationY", { duration: 0.7, ease: "power3" });
    const rotateX = gsap.quickTo(stage, "rotationX", { duration: 0.7, ease: "power3" });

    const move = (event: PointerEvent) => {
      const x = event.clientX / window.innerWidth - 0.5;
      const y = event.clientY / window.innerHeight - 0.5;
      rotateY(x * 16);
      rotateX(-y * 10);
    };
    const leave = () => {
      rotateY(0);
      rotateX(0);
    };

    window.addEventListener("pointermove", move);
    window.addEventListener("pointerleave", leave);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerleave", leave);
    };
  }, [animations]);

  const features = [
    {
      icon: UploadCloud,
      title: t("Post Recycled Products"),
      desc: t(
        "Upload your recycled or reusable items in seconds and reach eco-conscious buyers.",
      ),
    },
    {
      icon: ShoppingBag,
      title: t("Buy Sustainable Goods"),
      desc: t(
        "Discover affordable recycled products that reduce waste and save resources.",
      ),
    },
    {
      icon: Users,
      title: t("Connect & Trade"),
      desc: t(
        "Chat, trade, and build a community that believes in sustainability.",
      ),
    },
  ];

  const stats = [
    { value: 12.5, decimals: 1, suffix: "K+", label: t("Active Members") },
    { value: 8.2, decimals: 1, suffix: "K+", label: t("Products Listed") },
    { value: 45, decimals: 0, suffix: "K+", label: t("Items Recycled") },
    { value: 98, decimals: 0, suffix: "%", label: t("Satisfaction Rate") },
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

  const materials = [
    t("Paper"),
    t("Plastic"),
    t("Wood"),
    t("Metal"),
    t("Glass"),
    t("Tire"),
    "Textile",
    "Electronics",
  ];

  return (
    <div ref={rootRef} className="landing pb-4">
      {/* ================= OPENING SCENE ================= */}
      <section className="hero-scene" aria-labelledby="hero-title">
        <div className="hero-grid" aria-hidden="true" />
        <div className="hero-copy">
          <div className="hero-copy-inner">
            <span className="hero-badge">
              <i aria-hidden="true" />
              {t("Circular economy, reimagined")}
            </span>

            <h1 className="hero-title" id="hero-title">
              {t("Turn waste into")}
              <br />
              <em>{t("wealth")}.</em>
            </h1>

            <p className="hero-sub">
              {t(
                "Waste to Wealth is a marketplace for recycled and upcycled products. Sell your reusable items, discover unique sustainable goods, and join a community building a circular economy.",
              )}
            </p>

            <div className="hero-actions">
              <button
                type="button"
                className="hero-primary"
                onClick={() => router.push("/auth/sign-up")}
              >
                {t("Start Selling")}
                <ArrowRight size={18} aria-hidden="true" />
              </button>
              <Link href="/market" className="hero-ghost">
                {t("Browse Marketplace")}
                <ArrowUpRight size={17} aria-hidden="true" />
              </Link>
            </div>

            <ul className="hero-proof">
              {[t("Free to join"), t("Secure payments"), t("Eco-verified sellers")].map(
                (item) => (
                  <li key={item}>
                    <CheckCircle size={15} aria-hidden="true" />
                    {item}
                  </li>
                ),
              )}
            </ul>
          </div>
        </div>

        {/* 3D glass stage */}
        <div className="hero-stage" ref={stageRef} aria-hidden="true">
          <div className="orb-wrap">
            <div className="orb">
              <span className="orb-ring r1" />
              <span className="orb-ring r2" />
              <span className="orb-ring r3" />
              <span className="orb-core">
                <img src="/logo-mark.png" alt="" width={160} height={160} loading="eager" />
              </span>
            </div>

            <span className="orb-chip chip-a">
              <span className="chip-icon">
                <Coins size={16} />
              </span>
              <span>
                <strong>12,500</strong>
                <small>{t("Points earned")}</small>
              </span>
            </span>

            <span className="orb-chip chip-b">
              <span className="chip-icon">
                <Leaf size={16} />
              </span>
              <span>
                <strong>45,000 kg</strong>
                <small>{t("CO₂ saved")}</small>
              </span>
            </span>

            <span className="orb-chip chip-c">
              <span className="chip-icon">
                <Sparkles size={16} />
              </span>
              <span>
                <strong>{t("Upcycled finds")}</strong>
                <small>{t("Fresh from the community")}</small>
              </span>
            </span>

            <span className="orb-product">
              <img src="/community/basket.webp" alt="" loading="eager" />
              <span>
                {t("Upcycled basket")}
                <b>+250 {t("points")}</b>
              </span>
            </span>
          </div>
        </div>

        <div className="hero-scroll" aria-hidden="true">
          <span>{t("Scroll to explore")}</span>
          <i />
        </div>
      </section>

      {/* ================= BURMESE QUOTE - LIQUID GLASS ================= */}
      <section className="landing-section" aria-label={t("Inspiration")}>
        <div className="quote-glass">
          <div className="quote-content">
            <div className="quote-mark" aria-hidden="true">
              <span className="quote-icon">„</span>
            </div>
            <blockquote className="quote-text">
              ပြန်လည်အသုံးချခြင်းဖြင့် ပိုမိုကောင်းမွန်သောအနာဂတ်ကို တည်ဆောက်ကြစို့
            </blockquote>
            <div className="quote-mark quote-mark-end" aria-hidden="true">
              <span className="quote-icon">“</span>
            </div>
            <div className="quote-meaning">
              <span className="meaning-label">{t("Meaning")}:</span>
              <span className="meaning-text">{"Build a better future through recycling"}</span>
            </div>
            <div className="quote-divider" aria-hidden="true">
              <span className="divider-line" />
              <Leaf size={14} className="divider-icon" />
              <span className="divider-line" />
            </div>
            <p className="quote-tagline">
              {t("Turn waste into")} <em>{t("wealth")}</em>.
            </p>
          </div>
          {/* Floating particles */}
          <div className="quote-particles" aria-hidden="true">
            {[...Array(8)].map((_, i) => (
              <span key={i} className="quote-particle" style={{ animationDelay: `${-i}s` }} />
            ))}
          </div>
        </div>
      </section>

      {/* ================= MATERIAL MARQUEE ================= */}
      <div className="hero-marquee" aria-hidden="true">
        <div className="marquee-track">
          {[0, 1].map((copy) => (
            <div className="marquee-group" key={copy}>
              {materials.map((material) => (
                <span key={`${copy}-${material}`}>
                  <i />
                  {material}
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* ================= STATS ================= */}
      <section className="landing-section" aria-label={t("Community")}>
        <div className="stats-glass">
          {stats.map((stat) => (
            <div className="stat-tile" key={stat.label}>
              <Counter value={stat.value} decimals={stat.decimals} suffix={stat.suffix} />
              <span>{stat.label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* ================= HOW IT WORKS ================= */}
      <section className="landing-section">
        <div className="landing-head center">
          <span className="landing-kicker">
            <Recycle size={14} aria-hidden="true" />
            {t("How it works")}
          </span>
          <h2 className="landing-title">{t("Three steps to start trading")}</h2>
          <p className="landing-sub">
            {t("Simple, secure, and built for the circular economy")}
          </p>
        </div>

        <div className="landing-grid">
          {features.map((feature, index) => (
            <article className="landing-tile" key={feature.title}>
              <span className="tile-number" aria-hidden="true">
                0{index + 1}
              </span>
              <span className="tile-icon">
                <feature.icon size={22} aria-hidden="true" />
              </span>
              <h3>{feature.title}</h3>
              <p>{feature.desc}</p>
            </article>
          ))}
        </div>
      </section>

      {/* ================= IMPACT ================= */}
      <section className="landing-section">
        <div className="impact-card">
          <div className="impact-frame">
            <img
              src="/community/lamp.webp"
              alt={t("Community members trading recycled goods")}
              loading="eager"
              decoding="async"
            />
            <div className="impact-badge">
              <Recycle size={18} aria-hidden="true" />
              <span>
                <strong>{t("Reduce · Reuse · Earn")}</strong>
                <small>{t("Join the circular economy")}</small>
              </span>
            </div>
          </div>

          <div>
            <span className="landing-kicker">
              <Leaf size={14} aria-hidden="true" />
              {t("Impact")}
            </span>
            <h2 className="landing-title">{t("Every post makes an impact")}</h2>
            <p className="landing-sub">
              {t(
                "By buying and selling recycled products, you reduce waste, save energy, and support a circular economy that benefits everyone.",
              )}
            </p>

            <ul className="impact-list">
              {impact.map((item) => (
                <li key={item.title}>
                  <span className="impact-icon">
                    <item.icon size={19} aria-hidden="true" />
                  </span>
                  <span>
                    <strong>{item.title}</strong>
                    <p>{item.desc}</p>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ================= CTA ================= */}
      <section className="landing-section">
        <div className="landing-cta">
          <span className="hero-badge">
            <Sprout size={14} aria-hidden="true" />
            {t("Ready to Start?")}
          </span>
          <h2>{t("Join thousands building a sustainable future")}</h2>
          <p>
            {t("Create your free account today and start turning waste into wealth.")}
          </p>
          <div className="hero-actions">
            <button
              type="button"
              className="hero-primary"
              onClick={() => router.push("/auth/sign-up")}
            >
              {t("Create Free Account")}
              <ArrowRight size={18} aria-hidden="true" />
            </button>
            <Link href="/market" className="hero-ghost">
              {t("Explore Marketplace")}
              <ArrowUpRight size={17} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* ================= FOOTER ================= */}
      <footer className="landing-footer">
        <div className="flex flex-col items-center justify-between gap-6 lg:flex-row">
          <div className="flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-2xl bg-brand-800 text-brand-100 shadow-lg">
              <img src="/logo-mark.png" alt="" width={30} height={30} className="h-7 w-7 object-contain" />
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

          <nav className="landing-footer-links flex items-center gap-2" aria-label={t("Community")}>
            {[
              { label: t("Marketplace"), href: "/market" },
              { label: t("Sign in"), href: "/auth/login" },
              { label: t("Sign up"), href: "/auth/sign-up" },
            ].map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="rounded-full px-3 py-1.5 text-[13px] font-medium text-ink-muted transition hover:text-accent"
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
