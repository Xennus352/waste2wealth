"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

const REVEAL_SELECTOR = [
  ".page-heading",
  ".panel",
  ".card",
  ".social-post",
  ".product-card",
  ".ops-metric",
  ".ops-surface",
  ".profile-summary",
  ".points-summary",
  ".buy-form-section",
  ".credit-list > li",
].join(",");

const TILT_SELECTOR = [
  ".product-card",
  ".ops-metric",
  ".gsap-feature-card",
  ".buy-pack",
  ".landing-tile",
].join(",");

/**
 * One global motion layer:
 *  - soft scroll reveals for content blocks
 *  - pointer-tracked 3D tilt + light glare for cards
 *
 * Everything is skipped for reduced-motion users and coarse pointers.
 */
export default function LiquidMotion() {
  const pathname = usePathname();

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;

    const root = document.getElementById("main-content");
    if (!root) return;

    const revealEls = Array.from(root.querySelectorAll<HTMLElement>(REVEAL_SELECTOR)).filter(
      (el) => !el.dataset.noReveal && !el.closest(".is-ai"),
    );

    revealEls.forEach((el) => el.classList.add("liquid-reveal"));

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target as HTMLElement;
          window.requestAnimationFrame(() => el.classList.add("is-inview"));
          io.unobserve(el);
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.06 },
    );
    revealEls.forEach((el) => io.observe(el));

    // Make above-the-fold content visible immediately instead of waiting.
    window.requestAnimationFrame(() => {
      revealEls.forEach((el) => {
        if (el.getBoundingClientRect().top < window.innerHeight * 0.92) {
          el.classList.add("is-inview");
          io.unobserve(el);
        }
      });
    });

    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (!finePointer) {
      return () => {
        io.disconnect();
        revealEls.forEach((el) => el.classList.remove("liquid-reveal", "is-inview"));
      };
    }

    const cleanups: Array<() => void> = [];

    root.querySelectorAll<HTMLElement>(TILT_SELECTOR).forEach((el) => {
      if (el.dataset.tilt === "off") return;

      if (getComputedStyle(el).position === "static") el.style.position = "relative";
      el.classList.add("liquid-tilt");

      let glare = el.querySelector<HTMLElement>(":scope > .liquid-glare");
      if (!glare) {
        glare = document.createElement("span");
        glare.className = "liquid-glare";
        glare.setAttribute("aria-hidden", "true");
        el.appendChild(glare);
      }

      let frame = 0;
      let latest: PointerEvent | null = null;

      const apply = () => {
        frame = 0;
        if (!latest) return;
        const rect = el.getBoundingClientRect();
        const px = (latest.clientX - rect.left) / rect.width - 0.5;
        const py = (latest.clientY - rect.top) / rect.height - 0.5;
        el.style.setProperty("--tilt-x", `${(px + 0.5) * 100}%`);
        el.style.setProperty("--tilt-y", `${(py + 0.5) * 100}%`);
        el.style.transform = `perspective(1100px) rotateX(${(-py * 4.2).toFixed(2)}deg) rotateY(${(
          px * 5.4
        ).toFixed(2)}deg) translate3d(0, -3px, 0)`;
      };

      const move = (event: PointerEvent) => {
        latest = event;
        if (!frame) frame = window.requestAnimationFrame(apply);
      };

      const enter = () => el.classList.add("is-tilting");
      const leave = () => {
        latest = null;
        if (frame) window.cancelAnimationFrame(frame);
        frame = 0;
        el.classList.remove("is-tilting");
        el.style.transform = "";
      };

      el.addEventListener("pointerenter", enter);
      el.addEventListener("pointermove", move);
      el.addEventListener("pointerleave", leave);

      cleanups.push(() => {
        if (frame) window.cancelAnimationFrame(frame);
        el.removeEventListener("pointerenter", enter);
        el.removeEventListener("pointermove", move);
        el.removeEventListener("pointerleave", leave);
        el.classList.remove("liquid-tilt", "is-tilting");
        el.style.transform = "";
        glare?.remove();
      });
    });

    return () => {
      io.disconnect();
      cleanups.forEach((fn) => fn());
      revealEls.forEach((el) => el.classList.remove("liquid-reveal", "is-inview"));
    };
  }, [pathname]);

  return null;
}
