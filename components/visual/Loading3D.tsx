"use client";

import { useEffect, useRef, useState } from "react";
import { Recycle } from "lucide-react";
import { usePreferences } from "@/context/PreferencesContext";

const ModelViewer = "model-viewer" as unknown as React.ElementType;

function SpinningModel({
  src,
  poster,
  alt,
  orbit,
  className,
}: {
  src: string;
  poster: string;
  alt: string;
  orbit: string;
  className: string;
}) {
  const host = useRef<HTMLDivElement | null>(null);
  const [ready, setReady] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let active = true;
    import("@google/model-viewer")
      .then(() => { if (active) setReady(true); })
      .catch(() => { /* keep poster fallback */ });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    const el = host.current?.querySelector("model-viewer") as (HTMLElement & { loaded?: boolean }) | null;
    if (!el) return;
    const onLoad = () => setLoaded(true);
    el.addEventListener("load", onLoad);
    if (el.loaded) setLoaded(true);
    return () => el.removeEventListener("load", onLoad);
  }, []);

  return (
    <div ref={host} className={`loading-3d-model ${className} ${ready ? "is-ready" : ""} ${loaded ? "is-loaded" : ""}`}>
      <ModelViewer
        src={src}
        poster={poster}
        alt={alt}
        auto-rotate=""
        rotation-per-second="22deg"
        camera-controls=""
        interaction-prompt="none"
        shadow-intensity="1"
        shadow-softness="0.9"
        environment-image="neutral"
        exposure="1.2"
        camera-orbit={orbit}
        min-field-of-view="16deg"
        max-field-of-view="42deg"
        disable-zoom=""
        touch-action="none"
      />
      <img src={poster} alt="" className="loading-3d-poster" loading="lazy" />
    </div>
  );
}

export default function Loading3D({
  compact = false,
  label,
}: {
  compact?: boolean;
  label?: string;
}) {
  const { t } = usePreferences();
  return (
    <div className={`loading-3d ${compact ? "is-compact" : ""}`} role="status" aria-live="polite">
      <div className="loading-3d-stage" aria-hidden="true">
        <span className="loading-3d-ring loading-3d-ring-a" />
        <span className="loading-3d-ring loading-3d-ring-b" />
        <span className="loading-3d-halo" />
        {compact ? (
          <SpinningModel
            className="loading-3d-solo"
            src="/models/fairy-bottle.glb"
            poster="/models/fairy-bottle-poster.png"
            alt="Spinning recycled bottle"
            orbit="20deg 74deg 115%"
          />
        ) : (
          <>
            <SpinningModel
              className="loading-3d-bin"
              src="/models/recycle-bin.glb"
              poster="/models/recycle-bin-poster.png"
              alt="Spinning recycling bin"
              orbit="-16deg 76deg 105%"
            />
            <SpinningModel
              className="loading-3d-bottle"
              src="/models/fairy-bottle.glb"
              poster="/models/fairy-bottle-poster.png"
              alt="Spinning recycled bottle"
              orbit="24deg 74deg 125%"
            />
          </>
        )}
        <span className="loading-3d-spark loading-3d-spark-a"><Recycle size={12} /></span>
        <span className="loading-3d-spark loading-3d-spark-b" />
        <span className="loading-3d-spark loading-3d-spark-c" />
      </div>
      {!compact && (
        <div className="loading-3d-copy">
          <span className="loading-3d-title">{t("Turning waste into wealth")}</span>
          <span className="loading-3d-sub">{label || t("Loading…")}</span>
          <span className="loading-3d-track"><i /></span>
        </div>
      )}
    </div>
  );
}
