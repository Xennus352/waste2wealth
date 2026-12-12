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

  useEffect(() => {
    const el = containerRef.current;
    const bar = barRef.current;
    if (!el) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const compact =
      typeof window !== "undefined" &&
      window.matchMedia("(max-width: 767px), (pointer: coarse)").matches;

    if (!animations || prefersReduced) {
      gsap.set(el, { opacity: 1, y: 0, clearProps: "all" });
      if (bar) gsap.set(bar, { opacity: 0, scaleX: 0 });
      return;
    }

    const ctx = gsap.context(() => {
      if (!compact && bar) {
        gsap.fromTo(
          bar,
          { scaleX: 0, opacity: 1, transformOrigin: "left center" },
          { scaleX: 1, opacity: 0, duration: 0.48, ease: "power2.out" }
        );
      }

      const revealEls = el.querySelectorAll<HTMLElement>("[data-gsap='reveal']");

      gsap.fromTo(
        el,
        { opacity: 0, y: compact ? 8 : 12 },
        {
          opacity: 1,
          y: 0,
          duration: compact ? 0.24 : 0.36,
          ease: "power3.out",
          force3D: true,
          clearProps: "transform",
          onComplete: () => {
            if (revealEls.length > 0) {
              ScrollTrigger.refresh();
            }
          },
        }
      );

      revealEls.forEach((target) => {
        gsap.fromTo(
          target,
          { opacity: 0, y: 18 },
          {
            opacity: 1,
            y: 0,
            duration: 0.52,
            ease: "power3.out",
            force3D: true,
            clearProps: "transform",
            scrollTrigger: {
              trigger: target,
              start: "top 90%",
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
        className="pointer-events-none fixed top-0 left-0 right-0 z-[60] h-[3px] opacity-0 bg-gradient-to-r from-emerald-400 via-lime-300 to-teal-300 shadow-[0_0_14px_rgba(52,211,153,0.75)]"
      />
      <div ref={containerRef} key={path} className="app-page-transition">
        {children}
      </div>
    </MotionConfig>
  );
}
