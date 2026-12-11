"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import Link from "next/link";
import {
  Coins,
  Gamepad2,
  ImagePlus,
  Leaf,
  ShoppingBag,
  Sparkles,
} from "lucide-react";
import { usePreferences } from "@/context/PreferencesContext";

const ACTIONS = [
  { href: "/games", label: "Play & earn", icon: Gamepad2 },
  { href: "/market", label: "Marketplace", icon: ShoppingBag },
  { href: "/community/create", label: "Create post", icon: ImagePlus },
  { href: "/exchange-points", label: "Points", icon: Coins },
];

export default function EcoPuzzleBox() {
  const { t } = usePreferences();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.sessionStorage.getItem("w2w:eco-box-opened")) return;
    const timer = window.setTimeout(() => {
      setOpen(true);
      window.sessionStorage.setItem("w2w:eco-box-opened", "1");
    }, 2600);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("pointerdown", onPointer);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("pointerdown", onPointer);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={rootRef} className={`eco-puzzle${open ? " is-open" : ""}`}>
      <div className="eco-puzzle-menu" id="eco-puzzle-menu" aria-hidden={!open}>
        {ACTIONS.map(({ href, label, icon: Icon }, index) => (
          <Link
            key={href}
            href={href}
            className="eco-puzzle-action"
            style={{ "--i": index } as CSSProperties}
            tabIndex={open ? 0 : -1}
            onClick={() => setOpen(false)}
          >
            <span className="eco-puzzle-action-icon">
              <Icon size={15} />
            </span>
            {t(label)}
          </Link>
        ))}
      </div>

      <button
        type="button"
        className="eco-puzzle-toggle"
        aria-expanded={open}
        aria-controls="eco-puzzle-menu"
        aria-label={t(open ? "Close eco box" : "Open eco box")}
        onClick={() => setOpen((value) => !value)}
      >
        <span className="eco-puzzle-glow" aria-hidden="true" />
        <span className="eco-puzzle-box" aria-hidden="true">
          <span className="eco-puzzle-side eco-puzzle-side-l" />
          <span className="eco-puzzle-side eco-puzzle-side-r" />
          <span className="eco-puzzle-body">
            <Leaf size={18} />
          </span>
          <span className="eco-puzzle-lid">
            <i />
            <b />
          </span>
          <span className="eco-puzzle-spark eco-puzzle-spark-a" />
          <span className="eco-puzzle-spark eco-puzzle-spark-b" />
          <span className="eco-puzzle-spark eco-puzzle-spark-c" />
        </span>
        <span className="eco-puzzle-label">
          <Sparkles size={11} />
          {t("Eco box")}
        </span>
      </button>
    </div>
  );
}
