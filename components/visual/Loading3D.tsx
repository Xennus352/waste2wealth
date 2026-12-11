"use client";

import { usePreferences } from "@/context/PreferencesContext";
import Orb from "@/components/visual/Orb";

const ORB_COLORS = ["#5eead4", "#a3e635", "#10b981"];

export default function Loading3D({
  compact = false,
  label,
}: {
  compact?: boolean;
  label?: string;
}) {
  const { t, animations } = usePreferences();

  if (compact) {
    return (
      <div className="loading-3d loading-orb is-compact" role="status" aria-live="polite">
        <span className="loading-orb-mini" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
      </div>
    );
  }

  return (
    <div className="loading-3d loading-orb" role="status" aria-live="polite">
      <div className="loading-orb-stage">
        <span className="loading-orb-shine" aria-hidden="true" />
        <Orb
          colors={ORB_COLORS}
          hoverIntensity={1}
          trail={1}
          rotateOnHover
          followCursor
          hue={0}
          size={1}
          glow={1.05}
          bleed={1}
          wobble={1}
          highlight={1}
          tiltX={0}
          tiltY={0}
          speed={1}
          backgroundColor="#04120c"
          forceHoverState={false}
          clickPulse
          intro
          paused={!animations}
        />
        <span className="loading-orb-mark" aria-hidden="true">
          <img src="/logo-mark.png" alt="" width={72} height={72} />
        </span>
      </div>
      <div className="loading-orb-copy">
        <strong>{t("Turning waste into wealth")}</strong>
        <span>{label || t("Loading…")}</span>
      </div>
      <span className="loading-orb-track" aria-hidden="true">
        <i />
      </span>
      <span className="sr-only">{t("Turning waste into wealth")}</span>
    </div>
  );
}
