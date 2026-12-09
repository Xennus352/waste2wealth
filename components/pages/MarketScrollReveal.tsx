"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { usePreferences } from "@/context/PreferencesContext";

/**
 * Scroll-linked motion that works in both directions: an element entering from
 * below or leaving above gets the same eased shrink, lift and fade treatment.
 * Motion is driven by CSS variables so React never re-renders on scroll.
 */
export default function MarketScrollReveal({
  children,
  className = "",
  depth = 1,
  index = 0,
}: {
  children: ReactNode;
  className?: string;
  depth?: number;
  index?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { animations } = usePreferences();
  const [active, setActive] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!animations || reduce) return;

    let frame = 0;
    let inView = false;

    const apply = () => {
      frame = 0;
      const rect = element.getBoundingClientRect();
      const viewport = window.innerHeight || 1;
      const centre = rect.top + rect.height / 2;
      // Signed distance from the viewport centre: positive below, negative above.
      const distance = Math.max(-1.4, Math.min(1.4, (centre - viewport / 2) / viewport));
      const fade = Math.min(Math.abs(distance), 1);
      const scale = 1 - fade * 0.045 * depth;
      const opacity = 1 - fade * 0.22 * depth;
      const shift = distance * 14 * depth;
      element.style.setProperty("--market-scroll-scale", scale.toFixed(4));
      element.style.setProperty("--market-scroll-opacity", opacity.toFixed(3));
      element.style.setProperty("--market-scroll-shift", `${shift.toFixed(2)}px`);
      element.style.setProperty("--market-scroll-blur", `${(fade * 1.6 * depth).toFixed(2)}px`);
    };

    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(apply);
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        setActive(inView);
        if (inView) schedule();
      },
      { rootMargin: "160px" },
    );
    observer.observe(element);

    const onScroll = () => {
      if (inView || frame) schedule();
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    schedule();

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", schedule);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [animations, depth]);

  return (
    <div
      ref={ref}
      className={`market-scroll-item ${active ? "is-in-view" : ""} ${className}`}
      style={{ "--scroll-index": index } as React.CSSProperties}
    >
      {children}
    </div>
  );
}
