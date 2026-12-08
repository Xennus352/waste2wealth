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

    if (!animations || prefersReduced) {
      gsap.set(el, { opacity: 1, y: 0, scale: 1, clearProps: "all" });
      if (bar) gsap.set(bar, { opacity: 0, scaleX: 0 });
      return;
    }

    const ctx = gsap.context(() => {
      if (bar) {
        gsap.fromTo(
          bar,
          { scaleX: 0, opacity: 1, transformOrigin: "left center" },
          {
            scaleX: 1,
            opacity: 0,
            duration: 0.55,
            ease: "power2.out",
          }
        );
      }

      gsap.fromTo(
        el,
        { opacity: 0, y: 18, scale: 0.992 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.42,
          ease: "power3.out",
          clearProps: "transform",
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
        className="pointer-events-none fixed top-0 left-0 right-0 z-50 h-[2.5px] opacity-0 bg-gradient-to-r from-emerald-400 via-green-500 to-teal-400"
      />
      <div ref={containerRef} key={path} className="app-page-transition">
        {children}
      </div>
    </MotionConfig>
  );
}
