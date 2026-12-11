"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Sparkles, Trophy } from "lucide-react";
import Orb from "@/components/visual/Orb";
import { usePreferences } from "@/context/PreferencesContext";

export default function RewardCelebration({
  open,
  points,
  onClose,
}: {
  open: boolean;
  points: number;
  onClose: () => void;
}) {
  const { t, animations } = usePreferences();
  const [mounted, setMounted] = useState(false);
  const [display, setDisplay] = useState(0);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!open) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!animations || reduce) {
      setDisplay(points);
      return;
    }
    setDisplay(0);
    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / 950);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(points * eased));
      if (progress < 1) frame = window.requestAnimationFrame(tick);
    };
    frame = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frame);
  }, [open, points, animations]);

  useEffect(() => {
    if (!open) return;
    const timer = window.setTimeout(onClose, 5600);
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  if (!mounted) return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          className="reward-celebration"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.24 }}
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label={t("Game reward")}
        >
          <motion.div
            className="reward-celebration-card"
            initial={{ opacity: 0, y: 28, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 18, scale: 0.96 }}
            transition={{ type: "spring", stiffness: 230, damping: 22 }}
            onClick={(event) => event.stopPropagation()}
          >
            <div className="reward-celebration-orb" aria-hidden="true">
              <Orb
                colors={["#fbbf24", "#a3e635", "#34d399"]}
                hoverIntensity={1}
                trail={1}
                rotateOnHover
                followCursor
                hue={0}
                size={0.95}
                glow={1.1}
                bleed={1}
                wobble={1}
                highlight={1}
                speed={1}
                backgroundColor="#07140e"
                forceHoverState={false}
                clickPulse
                intro
                paused={!animations}
              />
            </div>
            <span className="reward-celebration-badge" aria-hidden="true">
              <Trophy size={26} />
              <Sparkles size={14} className="reward-celebration-spark" />
            </span>
            <p className="reward-celebration-kicker">{t("Level passed")}</p>
            <strong className="reward-celebration-points">
              +{display.toLocaleString()} <small>{t("points")}</small>
            </strong>
            <p className="reward-celebration-sub">{t("Added to your balance")}</p>
            <button type="button" className="app-button reward-celebration-close" onClick={onClose}>
              {t("Continue")}
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
