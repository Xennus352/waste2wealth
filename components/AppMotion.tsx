"use client";

import { useEffect, useRef } from "react";
import { MotionConfig } from "framer-motion";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { usePreferences } from "@/context/PreferencesContext";

gsap.registerPlugin(ScrollTrigger);

export default function AppMotion({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const { animations } = usePreferences();
  const containerRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const wipeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = containerRef.current;
    const bar = barRef.current;
    const wipe = wipeRef.current;
    if (!el) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (!animations || prefersReduced) {
      gsap.set(el, { opacity: 1, y: 0, scale: 1, filter: "none", clearProps: "all" });
      if (bar) gsap.set(bar, { opacity: 0, scaleX: 0 });
      if (wipe) gsap.set(wipe, { opacity: 0, yPercent: -130 });
      return;
    }

    const ctx = gsap.context(() => {
      if (bar) {
        gsap.fromTo(
          bar,
          { scaleX: 0, opacity: 1, transformOrigin: "left center" },
          { scaleX: 1, opacity: 0, duration: 0.7, ease: "power2.out" }
        );
      }

      if (wipe) {
        gsap.fromTo(
          wipe,
          { yPercent: -130, opacity: 0.85 },
          {
            yPercent: 130,
            opacity: 0,
            duration: 0.9,
            ease: "power2.inOut",
            clearProps: "transform,opacity",
          }
        );
      }

      gsap.fromTo(
        el,
        { opacity: 0, y: 26, scale: 0.99, filter: "blur(10px)" },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          filter: "blur(0px)",
          duration: 0.62,
          ease: "power3.out",
          clearProps: "transform,filter",
          onComplete: () => {
            ScrollTrigger.refresh();
          },
        }
      );

      // Animate any explicit scroll-reveal blocks on the current page
      const revealEls = el.querySelectorAll<HTMLElement>("[data-gsap='reveal']");
      revealEls.forEach((target) => {
        gsap.fromTo(
          target,
          { opacity: 0, y: 24 },
          {
            opacity: 1,
            y: 0,
            duration: 0.65,
            ease: "power3.out",
            clearProps: "transform",
            scrollTrigger: {
              trigger: target,
              start: "top 88%",
              once: true,
            },
          }
        );
      });
    }, containerRef);

    return () => ctx.revert();
  }, [path, animations]);

  return (
    <MotionConfig reducedMotion={animations ? "user" : "always"}>
      <div
        ref={barRef}
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 right-0 z-[60] h-[3px] opacity-0 bg-gradient-to-r from-emerald-400 via-lime-300 to-teal-300 shadow-[0_0_18px_rgba(52,211,153,0.9)]"
      />
      <div ref={wipeRef} aria-hidden="true" className="route-liquid" />
      <div ref={containerRef} key={path} className="app-page-transition">
        {children}
      </div>
    </MotionConfig>
  );
}
