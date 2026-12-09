"use client";

import { useEffect, useRef, useState } from "react";

const ModelViewer = "model-viewer" as unknown as React.ElementType;

export default function ThreeDBinViewer() {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const [ready, setReady] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let active = true;

    import("@google/model-viewer")
      .then(() => {
        if (active) setReady(true);
      })
      .catch(() => {
        /* keep the poster fallback */
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const el = hostRef.current?.querySelector("model-viewer") as
      | (HTMLElement & { loaded?: boolean })
      | null;
    if (!el) return;

    let timer: number | undefined;
    let tries = 0;

    const onLoad = () => setLoaded(true);
    const check = () => {
      if (el.loaded) {
        setLoaded(true);
        return;
      }
      if (++tries > 90) return;
      timer = window.setTimeout(check, 250);
    };

    el.addEventListener("load", onLoad);
    check();

    return () => {
      window.clearTimeout(timer);
      el.removeEventListener("load", onLoad);
    };
  }, []);

  return (
    <div
      className={`three-d-bin${ready ? " is-ready" : ""}${
        loaded ? " is-loaded" : ""
      }`}
      ref={hostRef}
    >
      <ModelViewer
        src="/models/recycle-bin.glb"
        poster="/models/recycle-bin-poster.png"
        alt="3D recycling bin filled with glass bottles, a can and crumpled paper"
        camera-controls=""
        auto-rotate=""
        auto-rotate-delay="1600"
        rotation-per-second="7deg"
        interaction-prompt="none"
        shadow-intensity="1"
        shadow-softness="0.9"
        environment-image="neutral"
        exposure="1.15"
        camera-orbit="-14deg 76deg 92%"
        min-field-of-view="16deg"
        max-field-of-view="44deg"
        disable-zoom=""
        touch-action="pan-y"
      />
      <img
        src="/models/recycle-bin-poster.png"
        alt=""
        className="three-d-bin-poster"
        loading="lazy"
      />
    </div>
  );
}
