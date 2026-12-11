"use client";

import { useEffect, useRef, useState } from "react";

const ModelViewer = "model-viewer" as unknown as React.ElementType;

export default function ThreeDBottleViewer() {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const [ready, setReady] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [posterOnly, setPosterOnly] = useState(true);

  useEffect(() => {
    const query = window.matchMedia("(min-width: 768px) and (hover: hover) and (pointer: fine)");
    const sync = () => setPosterOnly(!query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    if (posterOnly) return;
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
  }, [posterOnly]);

  useEffect(() => {
    if (posterOnly || !ready) return;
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
  }, [posterOnly, ready]);

  if (posterOnly) {
    return (
      <div className={`three-d-bottle is-poster-only`} ref={hostRef}>
        <img
          src="/models/fairy-bottle-poster.png"
          alt=""
          className="three-d-bottle-poster"
          loading="lazy"
          decoding="async"
        />
      </div>
    );
  }

  return (
    <div
      className={`three-d-bottle${ready ? " is-ready" : ""}${
        loaded ? " is-loaded" : ""
      }`}
      ref={hostRef}
    >
      <ModelViewer
        src="/models/fairy-bottle.glb"
        poster="/models/fairy-bottle-poster.png"
        alt="3D fairy-light bottle filled with colorful lights and beads, wrapped in peach rope"
        camera-controls=""
        auto-rotate=""
        auto-rotate-delay="1200"
        rotation-per-second="6deg"
        interaction-prompt="none"
        shadow-intensity="0.9"
        shadow-softness="0.95"
        environment-image="neutral"
        exposure="0.86"
        camera-orbit="-12deg 78deg 84%"
        field-of-view="24deg"
        disable-zoom=""
        touch-action="pan-y"
      />
      <img
        src="/models/fairy-bottle-poster.png"
        alt=""
        className="three-d-bottle-poster"
        loading="lazy"
      />
    </div>
  );
}
