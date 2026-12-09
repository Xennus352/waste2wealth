export type GameIconVariant = "fairy" | "bin" | "leaf";

type Props = {
  variant: GameIconVariant;
  size?: number;
  className?: string;
};

/**
 * Illustrated game emblem. Each variant has its own gradient palette so the
 * three games read as different worlds instead of a repeated sticker.
 */
export default function GameIcon({ variant, size = 64, className }: Props) {
  const gid = `gc-${variant}`;
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} className={className} role="img" aria-hidden="true">
      <defs>
        <radialGradient id={`${gid}-glow`} cx="50%" cy="42%" r="62%">
          {variant === "fairy" && (
            <>
              <stop offset="0%" stopColor="#e8ffe0" stopOpacity="0.95" />
              <stop offset="55%" stopColor="#a3e635" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#34d399" stopOpacity="0" />
            </>
          )}
          {variant === "bin" && (
            <>
              <stop offset="0%" stopColor="#fff4d6" stopOpacity="0.95" />
              <stop offset="55%" stopColor="#fbbf24" stopOpacity="0.38" />
              <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
            </>
          )}
          {variant === "leaf" && (
            <>
              <stop offset="0%" stopColor="#dcfffb" stopOpacity="0.95" />
              <stop offset="55%" stopColor="#5eead4" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#0ea5e9" stopOpacity="0" />
            </>
          )}
        </radialGradient>
        <linearGradient id={`${gid}-body`} x1="0" y1="0" x2="1" y2="1">
          {variant === "fairy" && (
            <>
              <stop offset="0%" stopColor="#86efac" />
              <stop offset="55%" stopColor="#22c55e" />
              <stop offset="100%" stopColor="#047857" />
            </>
          )}
          {variant === "bin" && (
            <>
              <stop offset="0%" stopColor="#fde68a" />
              <stop offset="55%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#b45309" />
            </>
          )}
          {variant === "leaf" && (
            <>
              <stop offset="0%" stopColor="#99f6e4" />
              <stop offset="55%" stopColor="#22d3ee" />
              <stop offset="100%" stopColor="#0e7490" />
            </>
          )}
        </linearGradient>
        <linearGradient id={`${gid}-shine`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
      </defs>

      <circle cx="32" cy="33" r="27" fill={`url(#${gid}-glow)`} />

      {variant === "fairy" && (
        <g>
          <path d="M18 40 C 26 26 36 20 48 16" fill="none" stroke="#0f766e" strokeWidth="2.6" strokeLinecap="round" opacity="0.35" />
          <path d="M45 12 l 2.2 5 5 2.2 -5 2.2 -2.2 5 -2.2 -5 -5 -2.2 5 -2.2 Z" fill="#fef9c3" />
          <path d="M20 18 l 1.5 3.4 3.4 1.5 -3.4 1.5 -1.5 3.4 -1.5 -3.4 -3.4 -1.5 3.4 -1.5 Z" fill="#ecfccb" />
          <circle cx="32" cy="38" r="15.5" fill={`url(#${gid}-body)`} />
          <ellipse cx="27" cy="32" rx="6.5" ry="4.2" fill="#ffffff" opacity="0.38" transform="rotate(-28 27 32)" />
          <path d="M32 22.5 C 27 15 21 14 17 17 C 21 23 26 25 32 22.5 Z" fill="#a3e635" />
          <path d="M32 22.5 C 37 15 43 14 47 17 C 43 23 38 25 32 22.5 Z" fill="#65a30d" />
          <circle cx="26" cy="39" r="2" fill="#052e1b" />
          <circle cx="38" cy="39" r="2" fill="#052e1b" />
          <path d="M28 45 Q 32 48.5 36 45" fill="none" stroke="#052e1b" strokeWidth="2" strokeLinecap="round" />
          <ellipse cx="23" cy="43.5" rx="2.4" ry="1.5" fill="#fb7185" opacity="0.55" />
          <ellipse cx="41" cy="43.5" rx="2.4" ry="1.5" fill="#fb7185" opacity="0.55" />
          <path d="M28 54 h8" stroke="#0f766e" strokeWidth="2.4" strokeLinecap="round" opacity="0.35" />
        </g>
      )}

      {variant === "bin" && (
        <g>
          <ellipse cx="32" cy="56" rx="17" ry="3.4" fill="#92400e" opacity="0.18" />
          <path d="M16 22 h32 a3 3 0 0 1 0 6 h-32 a3 3 0 0 1 0 -6 z" fill={`url(#${gid}-body)`} />
          <path d="M20 28 h24 l-2.4 21 a5 5 0 0 1 -5 4.5 h-9.2 a5 5 0 0 1 -5 -4.5 z" fill={`url(#${gid}-body)`} />
          <path d="M20 28 h24 l0.5 4.5 h-25 z" fill="#7c2d12" opacity="0.28" />
          <path d="M26 20 h12 v6 h-12 z" fill="#78350f" opacity="0.55" rx="2" />
          <path d="M28 13.5 l 2.4 5 5 2.4 -5 2.4 -2.4 5 -2.4 -5 -5 -2.4 5 -2.4 Z" fill="#fef08a">
            <animateTransform attributeName="transform" type="translate" values="6 0; 8 -2; 6 0; 4 1; 6 0" dur="5s" repeatCount="indefinite" />
          </path>
          <path d="M25 36 c 0 -4 3.4 -6.4 7 -6.4 c 3.6 0 7 2.4 7 6.4" fill="none" stroke="#fffbeb" strokeWidth="2.4" strokeLinecap="round" opacity="0.9" />
          <path d="M26 42 l -2 6 M38 42 l 2 6" stroke="#fffbeb" strokeWidth="2.4" strokeLinecap="round" opacity="0.9" />
          <circle cx="28.5" cy="38" r="1.6" fill="#3b1d05" />
          <circle cx="35.5" cy="38" r="1.6" fill="#3b1d05" />
          <path d="M29.5 43 Q 32 45 34.5 43" fill="none" stroke="#3b1d05" strokeWidth="1.7" strokeLinecap="round" />
          <ellipse cx="24" cy="32" rx="3.4" ry="2" fill="#ffffff" opacity="0.3" transform="rotate(-18 24 32)" />
        </g>
      )}

      {variant === "leaf" && (
        <g>
          <path d="M32 8 C 48 16 51 34 32 56 C 13 34 16 16 32 8 Z" fill={`url(#${gid}-body)`} />
          <path d="M32 11 C 32 28 31.4 42 32 53" stroke="#0e7490" strokeWidth="2" fill="none" strokeLinecap="round" opacity="0.7" />
          <path d="M32 11 C 46 20 49 33 32 56" stroke="#0e7490" strokeWidth="1.4" fill="none" strokeLinecap="round" opacity="0.55" />
          <path d="M32 11 C 18 20 15 33 32 56" stroke="#0e7490" strokeWidth="1.4" fill="none" strokeLinecap="round" opacity="0.55" />
          <ellipse cx="26" cy="22" rx="5" ry="3" fill={`url(#${gid}-shine)`} transform="rotate(-38 26 22)" />
          <circle cx="42" cy="20" r="2.2" fill="#e0f2fe" opacity="0.9" />
          <circle cx="46" cy="27" r="1.3" fill="#e0f2fe" opacity="0.75" />
          <path d="M16 44 c -4.4 -1 -7 -5 -6 -9.6 c 4.8 0.4 7.6 4.6 6 9.6 z" fill="#a3e635" />
          <path d="M48 44 c 4.4 -1 7 -5 6 -9.6 c -4.8 0.4 -7.6 4.6 -6 9.6 z" fill="#a3e635" />
          <path d="M18 58 c 5 -3 10 -3 14 0 c 4 -3 9 -3 14 0" fill="none" stroke="#0e7490" strokeWidth="2" strokeLinecap="round" opacity="0.35" />
        </g>
      )}
    </svg>
  );
}
