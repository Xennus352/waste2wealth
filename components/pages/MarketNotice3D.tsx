"use client";

import { useEffect, useRef, useState } from "react";

const ModelViewer = "model-viewer" as unknown as React.ElementType;

function Model({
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
      .catch(() => { /* poster fallback */ });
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
    <div ref={host} className={`market-3d-model ${className} ${ready ? "is-ready" : ""} ${loaded ? "is-loaded" : ""}`}>
      <ModelViewer
        src={src}
        poster={poster}
        alt={alt}
        camera-controls=""
        auto-rotate=""
        auto-rotate-delay="1200"
        rotation-per-second="9deg"
        interaction-prompt="none"
        shadow-intensity="1"
        shadow-softness="0.9"
        environment-image="neutral"
        exposure="1.2"
        camera-orbit={orbit}
        min-field-of-view="14deg"
        max-field-of-view="42deg"
        disable-zoom=""
        touch-action="pan-y"
      />
      <img src={poster} alt="" className="market-3d-poster" loading="lazy" />
    </div>
  );
}

export default function MarketNotice3D() {
  return (
    <div className="market-notice-3d" aria-hidden="true">
      <span className="market-notice-glow" />
      <Model
        className="market-3d-bin"
        src="/models/recycle-bin.glb"
        poster="/models/recycle-bin-poster.png"
        alt="3D recycling bin"
        orbit="-18deg 76deg 100%"
      />
      <Model
        className="market-3d-bottle"
        src="/models/fairy-bottle.glb"
        poster="/models/fairy-bottle-poster.png"
        alt="3D recycled glass bottle"
        orbit="24deg 74deg 120%"
      />
      <span className="market-notice-leaf market-notice-leaf-a" />
      <span className="market-notice-leaf market-notice-leaf-b" />
      <span className="market-notice-leaf market-notice-leaf-c" />
    </div>
  );
}
