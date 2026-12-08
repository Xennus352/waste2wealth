"use client";

import { AnimatePresence, motion } from "framer-motion";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Info,
  Sparkles,
  X,
} from "lucide-react";
import { subscribeIsland, type IslandPayload, type IslandTone } from "@/lib/island";
import { useAuth } from "@/context/AuthContext";

type QueueItem = IslandPayload & { id: string; tone: IslandTone; duration: number };

const PAGE_LABELS: Record<string, string> = {
  "/": "Community",
  "/market": "Marketplace",
  "/exchange-points": "Points",
  "/profile": "Profile",
  "/settings": "Settings",
  "/credits": "Credits",
};

const toneIcon = {
  success: CheckCircle2,
  info: Info,
  warning: AlertTriangle,
  error: AlertTriangle,
};

function pageLabel(pathname: string) {
  if (pathname.startsWith("/admin")) return "Admin workspace";
  if (pathname.startsWith("/post/")) return "Post";
  if (pathname.startsWith("/members/")) return "Member";
  if (pathname.startsWith("/auth/")) return "Account";
  return PAGE_LABELS[pathname] || "Waste to Wealth";
}

export default function DynamicIsland() {
  const pathname = usePathname();
  const user = useAuth();
  const [items, setItems] = useState<QueueItem[]>([]);
  const [hovered, setHovered] = useState(false);
  const timer = useRef<number | null>(null);
  const current = items[0];
  const points = user?.points ?? 0;
  const label = useMemo(() => pageLabel(pathname), [pathname]);

  useEffect(
    () =>
      subscribeIsland((payload) => {
        const item: QueueItem = {
          tone: "info",
          duration: 5000,
          ...payload,
          id: payload.id || `${Date.now()}`,
        };
        setItems((previous) => [...previous, item].slice(-4));
      }),
    [],
  );

  useEffect(() => {
    if (timer.current) window.clearTimeout(timer.current);
    if (!current) return;
    timer.current = window.setTimeout(() => {
      setItems((previous) => previous.slice(1));
    }, current.duration);
    return () => {
      if (timer.current) window.clearTimeout(timer.current);
    };
  }, [current]);

  const pending = Math.max(items.length - 1, 0);
  const currentTone = current?.tone || "info";
  const CurrentIcon = toneIcon[currentTone];

  const dismiss = () => {
    setItems((previous) => previous.slice(1));
  };

  // Render nothing when no notifications
  if (!current) return null;

  return (
    <AnimatePresence mode="popLayout">
      <motion.div
        key={current.id}
        className="dynamic-island"
        initial={{ opacity: 0, scale: 0.3, y: -30, rotate: -10 }}
        animate={{ opacity: 1, scale: 1, y: 0, rotate: 0 }}
        exit={{ opacity: 0, scale: 0.5, y: -20, rotate: 5 }}
        transition={{
          type: "spring",
          stiffness: 280,
          damping: 22,
          mass: 0.8,
        }}
        style={{ zIndex: 200 }}
      >
        <motion.div
          className={`island-shell tone-${currentTone}`}
          layout
          transition={{ type: "spring", stiffness: 420, damping: 34, mass: 0.7 }}
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
          role="status"
          aria-live="polite"
        >
          <div className="island-glow" aria-hidden="true" />

          {/* Water drop ripple effect on enter */}
          <motion.div
            className="island-ripple"
            initial={{ scale: 0, opacity: 0.6 }}
            animate={{ scale: 2.5, opacity: 0 }}
            transition={{ duration: 0.7, ease: "easeOut" }}
            aria-hidden="true"
          />

          <div className="island-notice">
            <span className={`island-icon is-${currentTone}`} aria-hidden="true">
              <CurrentIcon size={18} />
            </span>
            <div className="island-copy">
              <strong>{current.title}</strong>
              {current.message && <p>{current.message}</p>}
            </div>
            {pending > 0 && <span className="island-count">+{pending}</span>}
            <button
              type="button"
              className="island-dismiss"
              onClick={(event) => {
                event.stopPropagation();
                dismiss();
              }}
              aria-label="Dismiss notification"
            >
              <X size={14} />
            </button>
            <motion.span
              className="island-progress"
              initial={{ scaleX: 1 }}
              animate={{ scaleX: 0 }}
              transition={{ duration: current.duration / 1000, ease: "linear" }}
              aria-hidden="true"
            />
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}