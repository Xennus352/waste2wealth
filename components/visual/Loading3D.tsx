"use client";

import { useId } from "react";
import { usePreferences } from "@/context/PreferencesContext";

export default function Loading3D({
  compact = false,
  label,
}: {
  compact?: boolean;
  label?: string;
}) {
  const { t, animations } = usePreferences();
  const uid = useId().replace(/:/g, "");

  if (compact) {
    return (
      <div
        className={`w2w-loader-compact${!animations ? " is-static" : ""}`}
        role="status"
        aria-live="polite"
      >
        <div className="w2w-loader-mini-scene" aria-hidden="true">
          <span className="w2w-loader-mini-ring" />
          <span className="w2w-loader-mini-orb">
            <span className="w2w-loader-mini-gloss" />
            <span className="w2w-loader-mini-sprout" />
          </span>
          <span className="w2w-loader-mini-shadow" />
        </div>
        <span className="sr-only">{label || t("Loading…")}</span>
      </div>
    );
  }

  return (
    <div
      className={`w2w-loader-viewport${!animations ? " is-static" : ""}`}
      role="status"
      aria-live="polite"
    >
      <div className="w2w-loader-card">
        <span className="w2w-loader-card-sheen" aria-hidden="true" />
        <span className="w2w-loader-card-glow" aria-hidden="true" />

        <div className="w2w-loader-badge">
          <span className="w2w-loader-badge-dot" aria-hidden="true" />
          <span>Waste2Wealth</span>
        </div>

        {/* 3D Cute Eco Sprout Character Stage */}
        <div className="w2w-loader-stage" aria-hidden="true">
          <div className="w2w-loader-orbit w2w-loader-orbit-a">
            <span className="w2w-loader-bead w2w-loader-bead-mint" />
          </div>
          <div className="w2w-loader-orbit w2w-loader-orbit-b">
            <span className="w2w-loader-bead w2w-loader-bead-lime" />
          </div>

          <span className="w2w-loader-spark w2w-loader-spark-1" />
          <span className="w2w-loader-spark w2w-loader-spark-2" />
          <span className="w2w-loader-spark w2w-loader-spark-3" />

          <div className="w2w-loader-mascot">
            <svg
              viewBox="0 0 180 180"
              width="164"
              height="164"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="w2w-loader-svg"
            >
              <defs>
                {/* 3D glossy ceramic body sphere */}
                <radialGradient id={`body-${uid}`} cx="34%" cy="26%" r="72%">
                  <stop offset="0%" stopColor="#d9fbe5" />
                  <stop offset="32%" stopColor="#5ee39a" />
                  <stop offset="72%" stopColor="#169c56" />
                  <stop offset="100%" stopColor="#0b5c34" />
                </radialGradient>

                {/* Soft under-bounce light */}
                <radialGradient id={`bounce-${uid}`} cx="52%" cy="88%" r="48%">
                  <stop offset="0%" stopColor="#bef264" stopOpacity="0.58" />
                  <stop offset="100%" stopColor="#bef264" stopOpacity="0" />
                </radialGradient>

                {/* Specular glass highlight */}
                <linearGradient id={`gloss-${uid}`} x1="25%" y1="12%" x2="65%" y2="55%">
                  <stop offset="0%" stopColor="#ffffff" stopOpacity="0.88" />
                  <stop offset="55%" stopColor="#ffffff" stopOpacity="0.22" />
                  <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
                </linearGradient>

                {/* Cute terracotta/ceramic pot collar */}
                <linearGradient id={`pot-${uid}`} x1="15%" y1="0%" x2="85%" y2="100%">
                  <stop offset="0%" stopColor="#ecfdf5" />
                  <stop offset="50%" stopColor="#b7e4c7" />
                  <stop offset="100%" stopColor="#52b788" />
                </linearGradient>

                {/* Left & right glossy sprout leaves */}
                <linearGradient id={`leafL-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#d9f99d" />
                  <stop offset="48%" stopColor="#4ade80" />
                  <stop offset="100%" stopColor="#15803d" />
                </linearGradient>
                <linearGradient id={`leafR-${uid}`} x1="100%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#a7f3d0" />
                  <stop offset="52%" stopColor="#34d399" />
                  <stop offset="100%" stopColor="#047857" />
                </linearGradient>

                {/* Cheek blush */}
                <radialGradient id={`cheek-${uid}`} cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#fb7185" stopOpacity="0.72" />
                  <stop offset="100%" stopColor="#fb7185" stopOpacity="0" />
                </radialGradient>

                <filter id={`softGlow-${uid}`} x="-20%" y="-20%" width="140%" height="140%">
                  <feGaussianBlur stdDeviation="2.5" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              {/* Swaying 3D Sprout */}
              <g className="w2w-loader-sprout-group">
                {/* Stem */}
                <path
                  d="M90 58 C90 45, 90 36, 91 28"
                  stroke="#15803d"
                  strokeWidth="5.5"
                  strokeLinecap="round"
                />
                <path
                  d="M89.2 56 C89.2 44, 89.2 36, 90.2 29"
                  stroke="#86efac"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  opacity="0.75"
                />
                {/* Left leaf */}
                <path
                  d="M89 37 C72 19, 48 22, 51 39 C54 52, 76 52, 89 39 Z"
                  fill={`url(#leafL-${uid})`}
                />
                <path
                  d="M57 36 C65 32, 76 34, 85 38"
                  stroke="#ecfccb"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  opacity="0.72"
                />
                {/* Right leaf */}
                <path
                  d="M91 34 C106 14, 131 18, 128 35 C125 48, 104 49, 91 36 Z"
                  fill={`url(#leafR-${uid})`}
                />
                <path
                  d="M122 31 C114 28, 103 31, 94 35"
                  stroke="#d1fae5"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  opacity="0.72"
                />
                {/* Dewdrop on right leaf */}
                <circle cx="115" cy="26" r="2.6" fill="#ffffff" opacity="0.88" />
              </g>

              {/* Main 3D Chibi Eco Pod */}
              <g>
                {/* Outer soft aura rim */}
                <rect
                  x="34"
                  y="54"
                  width="112"
                  height="98"
                  rx="48"
                  fill={`url(#body-${uid})`}
                />
                {/* Bottom bounce light */}
                <rect
                  x="34"
                  y="54"
                  width="112"
                  height="98"
                  rx="48"
                  fill={`url(#bounce-${uid})`}
                />
                {/* Top specular glass dome highlight */}
                <ellipse
                  cx="73"
                  cy="74"
                  rx="27"
                  ry="14"
                  transform="rotate(-16 73 74)"
                  fill={`url(#gloss-${uid})`}
                />
                <ellipse
                  cx="56"
                  cy="92"
                  rx="5.5"
                  ry="9.5"
                  transform="rotate(-14 56 92)"
                  fill="#ffffff"
                  opacity="0.45"
                />

                {/* Cute glossy base belly emblem */}
                <rect
                  x="67"
                  y="130"
                  width="46"
                  height="11"
                  rx="5.5"
                  fill={`url(#pot-${uid})`}
                  opacity="0.7"
                />

                {/* Rosy cheeks */}
                <ellipse cx="62" cy="113" rx="10" ry="6.5" fill={`url(#cheek-${uid})`} />
                <ellipse cx="118" cy="113" rx="10" ry="6.5" fill={`url(#cheek-${uid})`} />

                {/* Cute blinking 3D eyes */}
                <g className="w2w-loader-eyes">
                  {/* Left eye */}
                  <ellipse cx="71" cy="102" rx="7.2" ry="8.4" fill="#062819" />
                  <circle cx="68.5" cy="98.8" r="2.7" fill="#ffffff" />
                  <circle cx="73.5" cy="104.6" r="1.2" fill="#a7f3d0" opacity="0.85" />

                  {/* Right eye */}
                  <ellipse cx="109" cy="102" rx="7.2" ry="8.4" fill="#062819" />
                  <circle cx="106.5" cy="98.8" r="2.7" fill="#ffffff" />
                  <circle cx="111.5" cy="104.6" r="1.2" fill="#a7f3d0" opacity="0.85" />
                </g>

                {/* Cute smile */}
                <path
                  d="M82 112.5 C85.5 117.5, 94.5 117.5, 98 112.5"
                  stroke="#062819"
                  strokeWidth="3.4"
                  strokeLinecap="round"
                  fill="none"
                />

                {/* Tiny floating heart/leaf sparkle beside cheek */}
                <circle
                  cx="132"
                  cy="74"
                  r="3.2"
                  fill="#fef08a"
                  filter={`url(#softGlow-${uid})`}
                />
              </g>
            </svg>
          </div>

          <span className="w2w-loader-floor-shadow" />
        </div>

        <div className="w2w-loader-copy">
          <strong>{t("Turning waste into wealth")}</strong>
          <span>{label || t("Loading…")}</span>
        </div>

        <div className="w2w-loader-track" aria-hidden="true">
          <span className="w2w-loader-track-beam" />
        </div>

        <span className="sr-only">{t("Turning waste into wealth")}</span>
      </div>
    </div>
  );
}
