"use client";

import { useEffect, useRef } from "react";
import { usePreferences } from "@/context/PreferencesContext";

type LiquidBlobProps = {
  className?: string;
};

const TAU = Math.PI * 2;

/**
 * A dependency-free liquid-metal canvas.
 *
 * The shape is a polar curve with a handful of moving sine waves. It is filled
 * with layered gradients and a clipped specular pass so it reads as a glossy
 * 3D droplet instead of a flat circle. Pointer movement gently pulls the
 * silhouette, and the whole thing pauses when it leaves the viewport.
 */
export default function LiquidBlob({ className }: LiquidBlobProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { animations } = usePreferences();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext("2d");
    if (!context) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const shouldAnimate = animations && !reduceMotion;
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

    let width = 1;
    let height = 1;
    let frame = 0;
    let visible = true;
    const started = performance.now();
    const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const nextWidth = Math.max(1, rect.width);
      const nextHeight = Math.max(1, rect.height);
      if (nextWidth === width && nextHeight === height) return;
      width = nextWidth;
      height = nextHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (!shouldAnimate) draw(performance.now());
    };

    const blobPath = (
      cx: number,
      cy: number,
      radius: number,
      time: number,
      phase: number,
      pullX: number,
      pullY: number,
    ) => {
      const points = 144;
      context.beginPath();
      for (let i = 0; i <= points; i += 1) {
        const angle = (i / points) * TAU;
        const wobble =
          Math.sin(angle * 3 + time * 0.72 + phase) * 0.5 +
          Math.sin(angle * 5 - time * 0.46 + phase * 1.7) * 0.27 +
          Math.sin(angle * 7 + time * 0.31 + phase * 2.2) * 0.13;
        const currentRadius = radius * (1 + wobble * 0.075);
        const x = cx + Math.cos(angle) * currentRadius + pullX * radius * 0.035;
        const y = cy + Math.sin(angle) * currentRadius * 0.98 + pullY * radius * 0.035;
        if (i === 0) context.moveTo(x, y);
        else context.lineTo(x, y);
      }
      context.closePath();
    };

    const draw = (now: number) => {
      const time = shouldAnimate ? (now - started) / 1000 : 0;
      context.clearRect(0, 0, width, height);

      const cx = width / 2 + pointer.x * width * 0.014;
      const cy = height / 2 + pointer.y * height * 0.014;
      const radius = Math.min(width, height) * 0.39;

      // Ambient liquid glow.
      const glow = context.createRadialGradient(cx, cy, radius * 0.18, cx, cy, radius * 1.45);
      glow.addColorStop(0, "rgba(52, 211, 153, 0.32)");
      glow.addColorStop(0.46, "rgba(16, 185, 129, 0.14)");
      glow.addColorStop(1, "rgba(16, 185, 129, 0)");
      context.fillStyle = glow;
      context.fillRect(0, 0, width, height);

      // A darker second silhouette gives the main blob depth.
      blobPath(cx - radius * 0.035, cy + radius * 0.045, radius * 1.035, time * 0.82, 1.3, -pointer.x, -pointer.y);
      context.fillStyle = "rgba(6, 78, 59, 0.26)";
      context.fill();

      // Main liquid body.
      blobPath(cx, cy, radius, time, 0, pointer.x, pointer.y);
      const body = context.createLinearGradient(
        cx - radius,
        cy - radius,
        cx + radius,
        cy + radius,
      );
      body.addColorStop(0, "#f7fffb");
      body.addColorStop(0.16, "#d9fbe9");
      body.addColorStop(0.34, "#a7f3d0");
      body.addColorStop(0.55, "#6ee7b7");
      body.addColorStop(0.78, "#34d399");
      body.addColorStop(1, "#0f9f6e");
      context.save();
      context.shadowColor = "rgba(52, 211, 153, 0.35)";
      context.shadowBlur = radius * 0.34;
      context.fillStyle = body;
      context.fill();
      context.restore();

      // Shading and specular highlights are clipped to the silhouette.
      context.save();
      blobPath(cx, cy, radius, time, 0, pointer.x, pointer.y);
      context.clip();

      const topLight = context.createRadialGradient(
        cx - radius * 0.38,
        cy - radius * 0.45,
        radius * 0.02,
        cx - radius * 0.38,
        cy - radius * 0.45,
        radius * 1.05,
      );
      topLight.addColorStop(0, "rgba(255, 255, 255, 0.92)");
      topLight.addColorStop(0.16, "rgba(236, 255, 245, 0.52)");
      topLight.addColorStop(0.46, "rgba(163, 230, 53, 0.1)");
      topLight.addColorStop(1, "rgba(255, 255, 255, 0)");
      context.fillStyle = topLight;
      context.fillRect(0, 0, width, height);

      const bottomShade = context.createRadialGradient(
        cx + radius * 0.18,
        cy + radius * 0.54,
        radius * 0.06,
        cx + radius * 0.18,
        cy + radius * 0.54,
        radius * 1.02,
      );
      bottomShade.addColorStop(0, "rgba(4, 60, 44, 0.42)");
      bottomShade.addColorStop(0.48, "rgba(4, 60, 44, 0.12)");
      bottomShade.addColorStop(1, "rgba(0, 0, 0, 0)");
      context.fillStyle = bottomShade;
      context.fillRect(0, 0, width, height);

      // Iridescent inner rim.
      const rim = context.createLinearGradient(
        cx - radius,
        cy + radius,
        cx + radius,
        cy - radius,
      );
      rim.addColorStop(0, "rgba(94, 234, 212, 0.72)");
      rim.addColorStop(0.3, "rgba(163, 230, 53, 0.18)");
      rim.addColorStop(0.62, "rgba(255, 255, 255, 0.54)");
      rim.addColorStop(1, "rgba(147, 197, 253, 0.62)");
      context.strokeStyle = rim;
      context.lineWidth = Math.max(1.4, radius * 0.012);
      blobPath(cx, cy, radius, time, 0, pointer.x, pointer.y);
      context.stroke();

      // Moving glass caustic across the top-left.
      context.save();
      context.translate(cx - radius * 0.34, cy - radius * 0.44);
      context.rotate(-0.52 + Math.sin(time * 0.24) * 0.05);
      const specular = context.createRadialGradient(0, 0, 0, 0, 0, radius * 0.4);
      specular.addColorStop(0, "rgba(255, 255, 255, 0.62)");
      specular.addColorStop(0.38, "rgba(255, 255, 255, 0.2)");
      specular.addColorStop(1, "rgba(255, 255, 255, 0)");
      context.fillStyle = specular;
      context.beginPath();
      context.ellipse(0, 0, radius * 0.31, radius * 0.12, 0, 0, TAU);
      context.fill();
      context.restore();

      // Soft liquid colour bloom near the bottom edge.
      context.globalCompositeOperation = "screen";
      const bloom = context.createRadialGradient(
        cx + radius * 0.24,
        cy + radius * 0.18,
        radius * 0.02,
        cx + radius * 0.24,
        cy + radius * 0.18,
        radius * 0.65,
      );
      bloom.addColorStop(0, "rgba(94, 234, 212, 0.2)");
      bloom.addColorStop(0.5, "rgba(163, 230, 53, 0.08)");
      bloom.addColorStop(1, "rgba(163, 230, 53, 0)");
      context.fillStyle = bloom;
      context.fillRect(0, 0, width, height);
      context.restore();

      // Crisp outer rim.
      blobPath(cx, cy, radius, time, 0, pointer.x, pointer.y);
      context.strokeStyle = "rgba(236, 255, 245, 0.42)";
      context.lineWidth = 1.1;
      context.stroke();

      // Satellites orbiting the droplet.
      const satellites = [
        { angle: time * 0.24, distance: 1.25, size: 0.034, phase: 0.4 },
        { angle: -time * 0.18 + 2.2, distance: 1.38, size: 0.021, phase: 1.8 },
        { angle: time * 0.31 + 4.2, distance: 1.14, size: 0.015, phase: 3.1 },
      ];
      context.save();
      context.globalCompositeOperation = "screen";
      for (const satellite of satellites) {
        const x = cx + Math.cos(satellite.angle + satellite.phase) * radius * satellite.distance;
        const y = cy + Math.sin(satellite.angle + satellite.phase) * radius * satellite.distance * 0.72;
        const size = radius * satellite.size;
        const drop = context.createRadialGradient(x - size * 0.35, y - size * 0.35, 0, x, y, size);
        drop.addColorStop(0, "rgba(236, 255, 245, 0.95)");
        drop.addColorStop(0.42, "rgba(110, 231, 183, 0.65)");
        drop.addColorStop(1, "rgba(5, 150, 105, 0)");
        context.fillStyle = drop;
        context.beginPath();
        context.arc(x, y, size, 0, TAU);
        context.fill();
      }
      context.restore();
    };

    const tick = (now: number) => {
      frame = window.requestAnimationFrame(tick);
      if (!visible || document.hidden) return;
      pointer.x += (pointer.targetX - pointer.x) * 0.045;
      pointer.y += (pointer.targetY - pointer.y) * 0.045;
      draw(now);
    };

    const onPointerMove = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nextX = (event.clientX - rect.left) / rect.width - 0.5;
      const nextY = (event.clientY - rect.top) / rect.height - 0.5;
      pointer.targetX = Math.max(-0.65, Math.min(0.65, nextX));
      pointer.targetY = Math.max(-0.65, Math.min(0.65, nextY));
    };

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);
    resize();

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true;
      },
      { rootMargin: "120px" },
    );
    intersectionObserver.observe(canvas);

    if (shouldAnimate) {
      frame = window.requestAnimationFrame(tick);
      if (finePointer) window.addEventListener("pointermove", onPointerMove, { passive: true });
    } else {
      draw(performance.now());
    }

    return () => {
      window.cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
    };
  }, [animations]);

  return <canvas ref={canvasRef} className={className} aria-hidden="true" />;
}
