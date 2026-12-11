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
import LiquidBlob from "@/components/visual/LiquidBlob";
import ThreeDBinViewer from "@/components/ThreeDBinViewer";
import ThreeDBottleViewer from "@/components/ThreeDBottleViewer";
import EcoPuzzleBox from "@/components/pages/EcoPuzzleBox";

gsap.registerPlugin(ScrollTrigger);

// Mobile browsers resize the viewport as the address bar hides; ignoring that
// resize stops the hero scroll animation from jumping and flickering.
ScrollTrigger.config({ ignoreMobileResize: true });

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
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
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

  return (
    <strong ref={ref as React.RefObject<HTMLElement>}>
      {formatted}
      {suffix}
    </strong>
  );
}

export default function EcoRecycleLanding() {
  const router = useRouter();
  const { t, language, animations } = usePreferences();
  const rootRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const serviceRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (!animations || prefersReduced) return;

    const isPhone = window.matchMedia("(max-width: 767px), (pointer: coarse)").matches;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".hero-badge, .hero-title, .hero-sub, .hero-actions, .hero-proof",
        { opacity: 0, y: isPhone ? 12 : 34, filter: isPhone ? "none" : "blur(10px)" },
        {
          opacity: 1,
          y: 0,
          filter: isPhone ? "none" : "blur(0px)",
          duration: 0.95,
          stagger: 0.09,
          ease: "power3.out",
          clearProps: "transform,filter",
        },
      );

      gsap.fromTo(
        ".hero-stage",
        isPhone ? { opacity: 0 } : { opacity: 0, scale: 0.9, y: 34 },
        isPhone
          ? { opacity: 1, duration: 0.55, delay: 0.05, ease: "power2.out" }
          : {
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
      // Phones keep the hero still: a scrubbed fade under a collapsing
      // address bar reads as the text shaking and blinking.
      if (!isPhone) {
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
          .to(".hero-collage", { y: 46, scale: 1.04, ease: "none" }, 0)
          .to(".hero-fluid", { y: -52, ease: "none" }, 0)
          .to(".hero-grid", { y: -50, ease: "none" }, 0);
      }

      // Scroll progress for the full landing-page story.
      gsap.to(".landing-scroll-progress span", {
        scaleX: 1,
        ease: "none",
        scrollTrigger: {
          trigger: root,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.35,
        },
      });

      gsap.utils
        .toArray<HTMLElement>(
          ".landing-section, .hero-marquee, .landing-footer",
        )
        .forEach((section) => {
          gsap.fromTo(
            section,
            { opacity: 0, y: isPhone ? 18 : 52, scale: isPhone ? 1 : 0.985 },
            {
              opacity: 1,
              y: 0,
              scale: 1,
              duration: isPhone ? 0.62 : 0.95,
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

      // Layered choreography inside each chapter: kicker → title → copy.
      gsap.utils.toArray<HTMLElement>(".landing-section").forEach((section) => {
        const trigger = { trigger: section, start: "top 82%", once: true };
        const kicker = section.querySelectorAll<HTMLElement>(
          ".landing-kicker, .philosophy-kicker, .cta-kicker",
        );
        const title = section.querySelectorAll<HTMLElement>(
          ".landing-title, .philosophy-quote, .landing-cta h2",
        );
        const copy = section.querySelectorAll<HTMLElement>(
          ".landing-sub, .philosophy-meaning, .landing-cta p",
        );

        if (kicker.length) {
          gsap.fromTo(
            kicker,
            { opacity: 0, y: 18, scale: 0.94 },
            {
              opacity: 1,
              y: 0,
              scale: 1,
              duration: 0.65,
              ease: "back.out(1.7)",
              clearProps: "transform",
              scrollTrigger: trigger,
            },
          );
        }

        if (title.length) {
          gsap.fromTo(
            title,
            { opacity: 0, y: 34, rotationX: 5, filter: "blur(7px)" },
            {
              opacity: 1,
              y: 0,
              rotationX: 0,
              filter: "blur(0px)",
              duration: 1,
              delay: 0.07,
              ease: "power4.out",
              clearProps: "transform,filter",
              scrollTrigger: trigger,
            },
          );
        }

        if (copy.length) {
          gsap.fromTo(
            copy,
            { opacity: 0, y: 24 },
            {
              opacity: 1,
              y: 0,
              duration: 0.8,
              delay: 0.14,
              ease: "power3.out",
              clearProps: "transform",
              scrollTrigger: trigger,
            },
          );
        }
      });

      // Stats settle in like glass tiles finding their place.
      gsap.utils.toArray<HTMLElement>(".stat-tile").forEach((tile, index) => {
        gsap.fromTo(
          tile,
          { opacity: 0, y: 34, scale: 0.94, rotationX: 5 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            rotationX: 0,
            duration: 0.85,
            delay: (index % 4) * 0.06,
            ease: "power3.out",
            clearProps: "transform",
            scrollTrigger: { trigger: tile, start: "top 88%", once: true },
          },
        );
      });

      // Three-step cards converge from opposite sides; center 3D scene rises in.
      gsap.utils.toArray<HTMLElement>(".service-column").forEach((column, index) => {
        const cards = column.querySelectorAll<HTMLElement>(".service-card");
        if (!cards.length) return;
        gsap.fromTo(
          cards,
          {
            opacity: 0,
            x: index === 0 ? -46 : 46,
            y: 36,
            rotationY: index === 0 ? -5 : 5,
          },
          {
            opacity: 1,
            x: 0,
            y: 0,
            rotationY: 0,
            duration: 0.9,
            stagger: 0.12,
            ease: "power3.out",
            clearProps: "transform",
            scrollTrigger: {
              trigger: ".circular-services",
              start: "top 72%",
              once: true,
            },
          },
        );
      });

      gsap.fromTo(
        ".services-center",
        { opacity: 0, y: 52, scale: 0.88 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 1.05,
          delay: 0.08,
          ease: "power4.out",
          clearProps: "transform",
          scrollTrigger: {
            trigger: ".circular-services",
            start: "top 72%",
            once: true,
          },
        },
      );

      // Painted impact accents bloom in while content slides forward.
      const impactCard = root.querySelector<HTMLElement>(".impact-card");
      if (impactCard) {
        const impactTrigger = {
          trigger: impactCard,
          start: "top 78%",
          once: true,
        };
        const brush = impactCard.querySelectorAll<SVGElement>(
          ".impact-brush-svg path, .impact-brush-svg circle",
        );
        if (brush.length) {
          gsap.fromTo(
            brush,
            { opacity: 0, scale: 0.72, transformOrigin: "center" },
            {
              opacity: 1,
              scale: 1,
              duration: 1.1,
              stagger: 0.045,
              ease: "power3.out",
              clearProps: "transform,opacity",
              scrollTrigger: impactTrigger,
            },
          );
        }
      }

      gsap.fromTo(
        ".impact-visual, .impact-copy",
        { opacity: 0, y: 34 },
        {
          opacity: 1,
          y: 0,
          duration: 0.9,
          stagger: 0.12,
          ease: "power3.out",
          clearProps: "transform",
          scrollTrigger: { trigger: ".impact-card", start: "top 76%", once: true },
        },
      );

      // Footer links ripple in after the closing chapter.
      gsap.fromTo(
        ".landing-footer-links a",
        { opacity: 0, y: 16 },
        {
          opacity: 1,
          y: 0,
          duration: 0.55,
          stagger: 0.04,
          ease: "power2.out",
          clearProps: "transform",
          scrollTrigger: { trigger: ".landing-footer", start: "top 92%", once: true },
        },
      );

      // Draw the philosophy line-work as the chapter scrolls in.
      gsap.utils.toArray<SVGGeometryElement>(".philo-draw").forEach((path) => {
        const length = path.getTotalLength();
        if (!length) return;
        gsap.set(path, { strokeDasharray: length, strokeDashoffset: length });
        gsap.to(path, {
          strokeDashoffset: 0,
          duration: 2.1,
          ease: "power2.inOut",
          scrollTrigger: {
            trigger: ".philosophy-section",
            start: "top 80%",
            once: true,
          },
        });
      });

      gsap.to(".philosophy-svg", {
        yPercent: 4,
        ease: "none",
        scrollTrigger: {
          trigger: ".philosophy-section",
          start: "top bottom",
          end: "bottom top",
          scrub: 0.6,
        },
      });

      // Draw the closing CTA linework as it scrolls in.
      gsap.utils.toArray<SVGGeometryElement>(".cta-draw").forEach((path) => {
        const length = path.getTotalLength();
        if (!length) return;
        gsap.set(path, { strokeDasharray: length, strokeDashoffset: length });
        gsap.to(path, {
          strokeDashoffset: 0,
          duration: 2.1,
          ease: "power2.inOut",
          scrollTrigger: {
            trigger: ".landing-cta",
            start: "top 82%",
            once: true,
          },
        });
      });

      ScrollTrigger.refresh();
    }, rootRef);

    return () => ctx.revert();
  }, [animations]);

  // Pointer parallax on the 3D stage.
  useEffect(() => {
    const stage = stageRef.current;
    const service = serviceRef.current;
    if (!stage && !service) return;
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const fine = window.matchMedia(
      "(hover: hover) and (pointer: fine)",
    ).matches;
    if (reduce || !fine || !animations) return;

    if (stage) gsap.set(stage, { transformPerspective: 1300 });
    if (service) gsap.set(service, { transformPerspective: 1100 });
    const rotateY = stage
      ? gsap.quickTo(stage, "rotationY", { duration: 0.7, ease: "power3" })
      : null;
    const rotateX = stage
      ? gsap.quickTo(stage, "rotationX", { duration: 0.7, ease: "power3" })
      : null;
    const serviceY = service
      ? gsap.quickTo(service, "rotationY", { duration: 0.85, ease: "power3" })
      : null;
    const serviceX = service
      ? gsap.quickTo(service, "rotationX", { duration: 0.85, ease: "power3" })
      : null;

    // Coalesce pointer moves to one update per animation frame; GSAP then
    // interpolates. Without this, every raw pointermove runs spring work.
    let frame = 0;
    let pending: PointerEvent | null = null;

    const applyMove = (event: PointerEvent) => {
      const x = event.clientX / window.innerWidth - 0.5;
      const y = event.clientY / window.innerHeight - 0.5;
      rotateY?.(x * 16);
      rotateX?.(-y * 10);
      serviceY?.(x * 10);
      serviceX?.(-y * 7);
    };

    const move = (event: PointerEvent) => {
      pending = event;
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        if (pending) applyMove(pending);
        pending = null;
      });
    };

    const leave = () => {
      if (frame) window.cancelAnimationFrame(frame);
      frame = 0;
      pending = null;
      rotateY?.(0);
      rotateX?.(0);
      serviceY?.(0);
      serviceX?.(0);
    };

    window.addEventListener("pointermove", move);
    window.addEventListener("pointerleave", leave);
    return () => {
      if (frame) window.cancelAnimationFrame(frame);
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

  const serviceCards = [
    ...features,
    {
      icon: Coins,
      title: impact[2].title,
      desc: impact[2].desc,
    },
  ];

  return (
    <div ref={rootRef} className="landing pb-4">
      {animations && (
        <div className="landing-scroll-progress" aria-hidden="true">
          <span />
        </div>
      )}
      {/* ================= OPENING SCENE ================= */}
      <section className="hero-scene" aria-labelledby="hero-title">
        <div className="hero-collage" aria-hidden="true">
          <img src="/community/planter-2.webp" alt="" loading="eager" />
          <img src="/community/basket-2.webp" alt="" loading="eager" />
          <img src="/community/lamp-2.webp" alt="" loading="eager" />
        </div>
        <span className="hero-fluid fluid-a" aria-hidden="true" />
        <span className="hero-fluid fluid-b" aria-hidden="true" />
        <div className="hero-grid" aria-hidden="true" />
        <div className="hero-copy">
          <div className="hero-copy-inner">
            <span className="hero-badge">
              <i aria-hidden="true" />
              {t("Circular economy, reimagined")}
            </span>

            <h1 className="hero-title" id="hero-title">
              {language === "my" ? (
                <span className="hero-title-my">
                  ပြန်လည်အသုံးချ <em>ပိုမိုတန်ဖိုးရ</em>
                </span>
              ) : (
                <>
                  {t("Turn waste into")}
                  <br />
                  <em>{t("wealth")}.</em>
                </>
              )}
            </h1>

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
              {[
                t("Free to join"),
                t("Secure payments"),
                t("Eco-verified sellers"),
              ].map((item) => (
                <li key={item}>
                  <CheckCircle size={15} aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* 3D glass stage */}
        <div className="hero-stage" ref={stageRef} aria-hidden="true">
          <div className="orb-wrap">
            <div className="orb">
              <span className="orb-halo" />
              <span className="orb-ring r1" />
              <span className="orb-ring r2" />
              <span className="orb-ring r3" />
              <div className="liquid-orb">
                <LiquidBlob className="liquid-blob-canvas" />
                <span className="liquid-orb-mark">
                  <img
                    src="/logo-mark.png"
                    alt=""
                    width={160}
                    height={160}
                    loading="eager"
                  />
                </span>
              </div>
              <span className="liquid-droplet droplet-a" />
              <span className="liquid-droplet droplet-b" />
              <span className="liquid-droplet droplet-c" />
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

      {/* ================= PHILOSOPHY ================= */}
      <section
        className="landing-section philosophy-section"
        aria-labelledby="philosophy-title"
      >
        <div className="philosophy-shell">
          <span className="philosophy-glow" aria-hidden="true" />
          <svg
            className="philosophy-svg"
            viewBox="0 0 1200 620"
            fill="none"
            preserveAspectRatio="xMidYMid slice"
            aria-hidden="true"
          >
            <defs>
              <linearGradient
                id="philo-stroke"
                x1="120"
                y1="70"
                x2="1080"
                y2="560"
                gradientUnits="userSpaceOnUse"
              >
                <stop stopColor="#c59a44" />
                <stop offset="0.5" stopColor="#ecd8a6" />
                <stop offset="1" stopColor="#2b8f66" />
              </linearGradient>
              <linearGradient
                id="philo-leaf"
                x1="120"
                y1="420"
                x2="260"
                y2="560"
                gradientUnits="userSpaceOnUse"
              >
                <stop stopColor="#1f8a61" />
                <stop offset="1" stopColor="#bfa05c" />
              </linearGradient>
            </defs>
            <rect
              className="philo-draw"
              x="24"
              y="24"
              width="1152"
              height="572"
              rx="44"
              stroke="url(#philo-stroke)"
              strokeOpacity="0.45"
            />
            <rect
              x="42"
              y="42"
              width="1116"
              height="536"
              rx="32"
              stroke="url(#philo-stroke)"
              strokeOpacity="0.16"
            />
            <circle
              className="philosophy-orbit"
              cx="600"
              cy="310"
              r="236"
              stroke="url(#philo-stroke)"
              strokeOpacity="0.4"
              strokeDasharray="2 13"
            />
            <path
              className="philo-draw"
              d="M108 492c58-52 76-128 52-198"
              stroke="url(#philo-leaf)"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeOpacity="0.65"
            />
            <path
              d="M160 330c-30-2-56-22-64-50 30 0 56 20 64 50Z"
              fill="url(#philo-leaf)"
              fillOpacity="0.5"
            />
            <path
              d="M158 380c-28 8-58-2-74-26 28-12 58-2 74 26Z"
              fill="url(#philo-leaf)"
              fillOpacity="0.38"
            />
            <path
              d="M156 278c-20-18-26-46-16-70 22 14 30 40 16 70Z"
              fill="url(#philo-leaf)"
              fillOpacity="0.32"
            />
            <path
              className="philo-draw"
              d="M1092 128c-58 52-76 128-52 198"
              stroke="url(#philo-leaf)"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeOpacity="0.55"
            />
            <path
              d="M1040 290c30 2 56 22 64 50-30 0-56-20-64-50Z"
              fill="url(#philo-leaf)"
              fillOpacity="0.4"
            />
            <path
              d="M1042 240c28-8 58 2 74 26-28 12-58 2-74-26Z"
              fill="url(#philo-leaf)"
              fillOpacity="0.3"
            />
            <circle cx="600" cy="74" r="2.5" fill="#c59a44" fillOpacity="0.8" />
            <circle
              cx="600"
              cy="546"
              r="2.5"
              fill="#2b8f66"
              fillOpacity="0.6"
            />
          </svg>

          <div className="philosophy-content">
            <div className="philosophy-kicker">
              <span className="philosophy-kicker-line" aria-hidden="true" />
              <span className="philosophy-kicker-text">
                01 · {t("Our Philosophy")}
              </span>
              <span className="philosophy-kicker-line" aria-hidden="true" />
            </div>

            <blockquote
              className="philosophy-quote"
              lang={language}
              id="philosophy-title"
            >
              {language !== "my" && (
                <>
                  <span className="philosophy-line">A better future,</span>
                  <span className="philosophy-line">
                    <span className="philosophy-highlight">built by recycling.</span>
                  </span>
                </>
              )}
              {language === "my" && (
                <>
              <span className="philosophy-line">
                ပြန်လည်အသုံးချခြင်းဖြင့် ပိုမိုကောင်းမွန်သော
              </span>
              <span className="philosophy-line">
                <span className="philosophy-highlight">
                  အနာဂတ်ကို
                  <svg
                    className="philosophy-underline"
                    viewBox="0 0 260 18"
                    fill="none"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                  >
                    <path
                      className="philo-draw"
                      d="M4 13C64 4 152 3 256 11"
                      stroke="url(#philo-stroke)"
                      strokeWidth="3"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>{" "}
                တည်ဆောက်ကြစို့။
              </span>
                </>
              )}
            </blockquote>

            <p className="philosophy-meaning">
              {t("A better future, built by recycling.")}
            </p>
          </div>

          <span
            className="philosophy-mark philosophy-mark-open"
            aria-hidden="true"
          >
            “
          </span>
          <span
            className="philosophy-mark philosophy-mark-close"
            aria-hidden="true"
          >
            ”
          </span>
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
              <Counter
                value={stat.value}
                decimals={stat.decimals}
                suffix={stat.suffix}
              />
              <span>{stat.label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* ================= HOW IT WORKS ================= */}
      <section
        className="landing-section circular-services"
        aria-labelledby="services-title"
      >
        <span
          className="services-aurora services-aurora-a"
          aria-hidden="true"
        />
        <span
          className="services-aurora services-aurora-b"
          aria-hidden="true"
        />
        <div className="landing-head center">
          <span className="landing-kicker">
            <Recycle size={14} aria-hidden="true" />
            {t("How it works")}
          </span>
          <h2 className="landing-title" id="services-title">
            {t("Three steps to start trading")}
          </h2>
          <p className="landing-sub">
            {t("Simple, secure, and built for the circular economy")}
          </p>
        </div>

        <div className="services-stage">
          <div className="service-column">
            {serviceCards.slice(0, 2).map((card, index) => (
              <article className="service-card" key={card.title}>
                <span className="service-icon">
                  <card.icon size={20} aria-hidden="true" />
                </span>
                <div className="service-copy">
                  <span className="service-index" aria-hidden="true">
                    0{index + 1}
                  </span>
                  <h3>{card.title}</h3>
                  <p>{card.desc}</p>
                </div>
              </article>
            ))}
          </div>

          <div className="services-center" ref={serviceRef} aria-hidden="true">
            <span className="services-halo" />
            <div className="services-orbit">
              <span className="services-ring ring-a" />
              <span className="services-ring ring-b" />
              <span className="services-ring ring-c" />
              <span className="services-product services-product-3d">
                <ThreeDBinViewer />
              </span>
              <span className="services-dot dot-a" />
              <span className="services-dot dot-b" />
              <span className="services-dot dot-c" />
            </div>
            <span className="services-float-card services-float-top">
              <Recycle size={15} />
              <span>
                <strong>45,000 kg</strong>
                <small>{t("CO₂ saved")}</small>
              </span>
            </span>
            <span className="services-float-card services-float-bottom">
              <Sparkles size={15} />
              <span>
                <strong>{t("Upcycled finds")}</strong>
                <small>{t("Fresh from the community")}</small>
              </span>
            </span>
          </div>

          <div className="service-column">
            {serviceCards.slice(2).map((card, index) => (
              <article className="service-card" key={card.title}>
                <span className="service-icon">
                  <card.icon size={20} aria-hidden="true" />
                </span>
                <div className="service-copy">
                  <span className="service-index" aria-hidden="true">
                    0{index + 3}
                  </span>
                  <h3>{card.title}</h3>
                  <p>{card.desc}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ================= IMPACT ================= */}
      <section className="landing-section">
        <div className="impact-card">
          <svg
            className="impact-brush-svg"
            viewBox="0 0 1200 680"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="impact-brush-green" x1="0" y1="0" x2="330" y2="100" gradientUnits="userSpaceOnUse">
                <stop stopColor="#1f8a61" stopOpacity="0.34" />
                <stop offset="0.55" stopColor="#7fb89b" stopOpacity="0.2" />
                <stop offset="1" stopColor="#1f8a61" stopOpacity="0" />
              </linearGradient>
              <linearGradient id="impact-brush-gold" x1="1200" y1="80" x2="850" y2="120" gradientUnits="userSpaceOnUse">
                <stop stopColor="#c49a45" stopOpacity="0.3" />
                <stop offset="1" stopColor="#ecd8a6" stopOpacity="0" />
              </linearGradient>
              <linearGradient id="impact-brush-mint" x1="0" y1="560" x2="330" y2="680" gradientUnits="userSpaceOnUse">
                <stop stopColor="#34d399" stopOpacity="0.25" />
                <stop offset="1" stopColor="#dcf4e6" stopOpacity="0" />
              </linearGradient>
              <linearGradient id="impact-brush-coral" x1="1200" y1="560" x2="900" y2="680" gradientUnits="userSpaceOnUse">
                <stop stopColor="#d99a6c" stopOpacity="0.22" />
                <stop offset="1" stopColor="#f8efdf" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path d="M-24 132C92 34 204 104 330 46c66-30 118-22 172 12-50 24-116 28-188 12C154 32 52 50-24 132Z" fill="url(#impact-brush-green)" />
            <path d="M1184 116C1080 42 974 90 850 36c-54-24-106-12-150 18 44 24 104 30 174 16 68-14 154 4 210 46Z" fill="url(#impact-brush-gold)" />
            <path d="M12 600c82-70 178-38 260-88-42 54-112 76-198 78-30 1-51-4-62 10Z" fill="url(#impact-brush-mint)" />
            <circle cx="365" cy="566" r="10" fill="#34d399" opacity="0.18" />
            <circle cx="405" cy="596" r="5" fill="#c49a45" opacity="0.22" />
            <circle cx="334" cy="604" r="4" fill="#1f8a61" opacity="0.18" />
            <path d="M1168 588c-64-50-158-22-238-76 60-16 120-4 174 32 28 18 43 34 64 44Z" fill="url(#impact-brush-coral)" />
            <circle cx="890" cy="540" r="6" fill="#c49a45" opacity="0.2" />
            <path d="M600 26C592 42 592 54 600 68c8-14 8-26 0-42Zm0 18c-12-2-22 4-28 14 12 4 22-2 28-14Zm0 0c12-2 22 4 28 14-12 4-22-2-28-14Z" fill="#2b8f66" opacity="0.16" />
            <path d="M600 632c8-16 8-28 0-44-8 14-8 26 0 44Zm0-18c12 2 22-4 28-14-12-4-22 2-28 14Zm0 0c-12 2-22-4-28-14 12-4 22 2 28 14Z" fill="#c49a45" opacity="0.14" />
          </svg>
          <div className="impact-visual">
            <div className="impact-frame">
              <ThreeDBottleViewer />
              <div className="impact-badge">
                <Recycle size={18} aria-hidden="true" />
                <span>
                  <strong>{t("Reduce · Reuse · Earn")}</strong>
                  <small>{t("Join the circular economy")}</small>
                </span>
              </div>
            </div>
            <span className="impact-float impact-float-a" aria-hidden="true">
              <img src="/community/vase.webp" alt="" loading="lazy" />
            </span>
            <span className="impact-float impact-float-b" aria-hidden="true">
              <img src="/community/planter.webp" alt="" loading="lazy" />
            </span>
          </div>

          <div className="impact-copy">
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
          <svg
            className="cta-svg"
            viewBox="0 0 1200 560"
            fill="none"
            preserveAspectRatio="xMidYMid slice"
            aria-hidden="true"
          >
            <defs>
              <linearGradient
                id="cta-stroke"
                x1="60"
                y1="40"
                x2="1140"
                y2="520"
                gradientUnits="userSpaceOnUse"
              >
                <stop stopColor="#c59a44" />
                <stop offset="0.5" stopColor="#ecd8a6" />
                <stop offset="1" stopColor="#2b8f66" />
              </linearGradient>
              <linearGradient
                id="cta-leaf"
                x1="120"
                y1="120"
                x2="240"
                y2="240"
                gradientUnits="userSpaceOnUse"
              >
                <stop stopColor="#1f8a61" />
                <stop offset="1" stopColor="#bfa05c" />
              </linearGradient>
            </defs>
            {/* concentric ripples gathering at the bottom-left corner */}
            <path className="cta-draw" d="M0 430A70 70 0 0 1 70 560" stroke="url(#cta-stroke)" strokeOpacity="0.5" strokeLinecap="round" />
            <path className="cta-draw" d="M0 360A140 140 0 0 1 140 560" stroke="url(#cta-stroke)" strokeOpacity="0.4" strokeLinecap="round" />
            <path className="cta-draw" d="M0 270A230 230 0 0 1 230 560" stroke="url(#cta-stroke)" strokeOpacity="0.3" strokeLinecap="round" />
            <path className="cta-draw" d="M0 170A330 330 0 0 1 330 560" stroke="url(#cta-stroke)" strokeOpacity="0.22" strokeLinecap="round" />
            {/* open quarter fan mirrored at the top-right corner */}
            <path className="cta-draw" d="M1200 190A70 70 0 0 1 1130 120" stroke="url(#cta-stroke)" strokeOpacity="0.5" strokeLinecap="round" />
            <path className="cta-draw" d="M1200 260A140 140 0 0 1 1060 120" stroke="url(#cta-stroke)" strokeOpacity="0.4" strokeLinecap="round" />
            <path className="cta-draw" d="M1200 350A230 230 0 0 1 970 120" stroke="url(#cta-stroke)" strokeOpacity="0.3" strokeLinecap="round" />
            <path className="cta-draw" d="M1200 450A330 330 0 0 1 870 120" stroke="url(#cta-stroke)" strokeOpacity="0.22" strokeLinecap="round" />
            {/* scattered diamond ticks, not leaves or quotes */}
            <path d="M600 30l7 10-7 10-7-10z" stroke="url(#cta-stroke)" strokeOpacity="0.5" />
            <path d="M600 530l7 10-7 10-7-10z" stroke="url(#cta-stroke)" strokeOpacity="0.35" />
            <path d="M164 288l5 8-5 8-5-8z" stroke="url(#cta-stroke)" strokeOpacity="0.45" />
            <path d="M1036 252l5 8-5 8-5-8z" stroke="url(#cta-stroke)" strokeOpacity="0.45" />
            <path d="M240 96l5 8-5 8-5-8z" stroke="url(#cta-stroke)" strokeOpacity="0.4" />
            <path d="M960 452l5 8-5 8-5-8z" stroke="url(#cta-stroke)" strokeOpacity="0.4" />
            {/* a single soft sprig, tilted away from the philosophy section */}
            <path
              className="cta-draw"
              d="M1126 478c-40 8-62-12-66-44 34-10 58 8 66 44Z"
              stroke="url(#cta-leaf)"
              strokeWidth="1.5"
              strokeOpacity="0.5"
              fill="url(#cta-leaf)"
              fillOpacity="0.18"
            />
            <path
              className="cta-draw"
              d="M1122 492c18 22 18 44 4 60-16-14-22-34-4-60Z"
              stroke="url(#cta-leaf)"
              strokeWidth="1.5"
              strokeOpacity="0.4"
              fill="url(#cta-leaf)"
              fillOpacity="0.14"
            />
          </svg>
          <div className="cta-content">
            <span className="cta-kicker">
              <span className="cta-kicker-line" aria-hidden="true" />
              <Sprout size={14} aria-hidden="true" />
              <span className="cta-kicker-text">{t("Ready to Start?")}</span>
              <span className="cta-kicker-line" aria-hidden="true" />
            </span>
            <h2>{t("Join thousands building a sustainable future")}</h2>
            <p>
              {t(
                "Create your free account today and start turning waste into wealth.",
              )}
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
        </div>
      </section>

      {/* ================= FOOTER ================= */}
      <footer className="landing-footer">
        <div className="flex flex-col items-center justify-between gap-6 lg:flex-row">
          <div className="flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-2xl bg-brand-800 text-brand-100 shadow-lg">
              <img
                src="/logo-mark.png"
                alt=""
                width={30}
                height={30}
                className="h-7 w-7 object-contain"
              />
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
            © {new Date().getFullYear()} Waste to Wealth.{" "}
            {t("All rights reserved.")}
          </p>

          <nav
            className="landing-footer-links flex items-center gap-2"
            aria-label={t("Community")}
          >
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

      <EcoPuzzleBox />
    </div>
  );
}
