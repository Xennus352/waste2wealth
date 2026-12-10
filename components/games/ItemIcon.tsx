export type ItemIconKind =
  | "newspaper"
  | "apple"
  | "bottle"
  | "bread"
  | "cardboard"
  | "wrapper"
  | "jar"
  | "coffee"
  | "pizza"
  | "battery"
  | "straw"
  | "foam"
  | "banana"
  | "can"
  | "egg"
  | "bulb"
  | "bag"
  | "peel"
  | "leaf";

type Props = { kind: ItemIconKind; size?: number; className?: string };

const LABEL_TO_KIND: Record<string, ItemIconKind> = {
  newspaper: "newspaper",
  "apple peel": "apple",
  "apple core": "apple",
  "water bottle": "bottle",
  "plastic bottle": "bottle",
  bread: "bread",
  "cardboard box": "cardboard",
  "plastic wrapper": "wrapper",
  "glass jar": "jar",
  "coffee grounds": "coffee",
  "greasy pizza box": "pizza",
  batteries: "battery",
  "plastic straws": "straw",
  "plastic straw": "straw",
  "foam packaging": "foam",
  "foam cup": "foam",
  styrofoam: "foam",
  "banana peel": "banana",
  "aluminum can": "can",
  "egg shell": "egg",
  "light bulb": "bulb",
  "plastic bag": "bag",
};

/** Match an item label (EN or MY) to a recognizable cartoon icon. */
export function itemIconKind(label: string): ItemIconKind {
  const key = label.trim().toLowerCase();
  if (LABEL_TO_KIND[key]) return LABEL_TO_KIND[key];
  if (key.includes("newspaper") || key.includes("သတင်းစာ")) return "newspaper";
  if (key.includes("apple") || key.includes("ပန်းသီး")) return "apple";
  if (key.includes("bag") || key.includes("ပလတ်စတစ်အိတ်")) return "bag";
  if (key.includes("straw") || key.includes("ပလတ်စတစ်ပိုက်")) return "straw";
  if (key.includes("wrapper") || key.includes("ထုပ်ပိုး")) return "wrapper";
  if (key.includes("bottle") || key.includes("ရေသန့်ဗူး") || key.includes("ပလတ်စတစ်ဗူး")) return "bottle";
  if (key.includes("bread") || key.includes("ပေါင်မုန့်")) return "bread";
  if (key.includes("cardboard") || key.includes("ကတ်ထူ")) return "cardboard";
  if (key.includes("jar") || key.includes("ဖန်ပုလင်း")) return "jar";
  if (key.includes("coffee") || key.includes("ကော်ဖီ")) return "coffee";
  if (key.includes("pizza") || key.includes("ပီဇာ")) return "pizza";
  if (key.includes("batter") || key.includes("ဓာတ်ခဲ")) return "battery";
  if (key.includes("foam") || key.includes("styro") || key.includes("ဖော့")) return "foam";
  if (key.includes("banana") || key.includes("ငှက်ပျော")) return "banana";
  if (key.includes("can") || key.includes("သံဗူး") || key.includes("အလူမီနီယမ်")) return "can";
  if (key.includes("egg") || key.includes("ကြက်ဥ")) return "egg";
  if (key.includes("bulb") || key.includes("မီးသီး")) return "bulb";
  if (key.includes("peel")) return "peel";
  return "leaf";
}

export default function ItemIcon({ kind, size = 40, className }: Props) {
  return (
    <svg
      viewBox="0 0 64 64"
      width={size}
      height={size}
      className={className}
      role="img"
      aria-hidden="true"
      focusable="false"
    >
      {kind === "newspaper" && (
        <g>
          <path d="M12 14 h30 a4 4 0 0 1 4 4 v34 h-34 a4 4 0 0 1 -4 -4 v-30 a4 4 0 0 1 4 -4 z" fill="#f8fafc" stroke="#64748b" strokeWidth="2" />
          <path d="M46 20 h6 a3 3 0 0 1 3 3 v25 a4 4 0 0 1 -4 4 h-5 z" fill="#e2e8f0" stroke="#64748b" strokeWidth="2" />
          <rect x="14" y="18" width="24" height="7" rx="1.5" fill="#0f766e" />
          <rect x="14" y="28" width="10" height="11" rx="1.5" fill="#94a3b8" />
          <path d="M27 29 h15 M27 33 h15 M27 37 h11" stroke="#64748b" strokeWidth="2" strokeLinecap="round" />
          <path d="M14 44 h28 M14 49 h20" stroke="#94a3b8" strokeWidth="2" strokeLinecap="round" />
        </g>
      )}
      {kind === "apple" && (
        <g>
          <path d="M32 22 C 21 19 14 27 16 39 C 18 51 26 56 32 52 C 38 56 46 51 48 39 C 50 27 43 19 32 22 Z" fill="#fb7185" stroke="#be123c" strokeWidth="2" />
          <path d="M32 22 C 31 16 33 12 38 10" stroke="#78350f" strokeWidth="3" fill="none" strokeLinecap="round" />
          <path d="M36 13 C 42 8 49 11 49 17 C 43 19 38 17 36 13 Z" fill="#4ade80" stroke="#15803d" strokeWidth="1.5" />
          <path d="M22 32 C 27 28 37 28 42 32" fill="none" stroke="#fecdd3" strokeWidth="3" strokeLinecap="round" />
          <circle cx="25" cy="38" r="1.8" fill="#fff" opacity="0.75" />
        </g>
      )}
      {kind === "bottle" && (
        <g>
          <rect x="27" y="7" width="10" height="8" rx="2" fill="#38bdf8" stroke="#0369a1" strokeWidth="1.5" />
          <path d="M27 15 h10 v6 l5 7 v25 a4 4 0 0 1 -4 4 h-12 a4 4 0 0 1 -4 -4 v-25 l5 -7 z" fill="#bae6fd" stroke="#0284c7" strokeWidth="2" />
          <rect x="22" y="34" width="20" height="11" rx="2" fill="#0ea5e9" />
          <path d="M25 38 h14 M25 42 h9" stroke="#e0f2fe" strokeWidth="2" strokeLinecap="round" />
          <path d="M26 24 v7" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" opacity="0.8" />
        </g>
      )}
      {kind === "bread" && (
        <g>
          <path d="M15 26 C 15 17 24 13 32 13 C 40 13 49 17 49 26 v22 a4 4 0 0 1 -4 4 h-26 a4 4 0 0 1 -4 -4 z" fill="#fbbf24" stroke="#b45309" strokeWidth="2" />
          <path d="M20 30 C 25 26 39 26 44 30 v16 h-24 z" fill="#fef3c7" />
          <path d="M25 34 h14 M25 39 h10" stroke="#d97706" strokeWidth="2" strokeLinecap="round" opacity="0.6" />
        </g>
      )}
      {kind === "cardboard" && (
        <g>
          <path d="M12 22 h40 v28 a3 3 0 0 1 -3 3 h-34 a3 3 0 0 1 -3 -3 z" fill="#d97706" stroke="#92400e" strokeWidth="2" />
          <path d="M10 17 h44 v6 h-44 z" fill="#fbbf24" stroke="#92400e" strokeWidth="2" />
          <path d="M32 23 v30" stroke="#92400e" strokeWidth="2" />
          <rect x="25" y="34" width="14" height="9" rx="1.5" fill="#fef3c7" opacity="0.8" />
          <path d="M17 27 l8 4 M47 27 l-8 4" stroke="#b45309" strokeWidth="2" strokeLinecap="round" />
        </g>
      )}
      {kind === "wrapper" && (
        <g>
          <path d="M12 25 l12 -7 8 5 9 -6 11 8 -5 8 5 8 -11 7 -9 -6 -8 5 -12 -8 5 -8 z" fill="#f472b6" stroke="#9d174d" strokeWidth="2" />
          <path d="M24 18 l4 10 -6 6 M44 19 l-4 9 7 7" fill="none" stroke="#be185d" strokeWidth="2" strokeLinecap="round" />
          <circle cx="32" cy="34" r="4" fill="#fbcfe8" />
        </g>
      )}
      {kind === "jar" && (
        <g>
          <rect x="22" y="8" width="20" height="8" rx="3" fill="#94a3b8" stroke="#475569" strokeWidth="1.5" />
          <path d="M20 16 h24 v34 a5 5 0 0 1 -5 5 h-14 a5 5 0 0 1 -5 -5 z" fill="#a5f3fc" stroke="#0891b2" strokeWidth="2" />
          <rect x="24" y="26" width="16" height="13" rx="2" fill="#ecfeff" opacity="0.85" />
          <path d="M25 22 v4" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M28 33 h8" stroke="#0891b2" strokeWidth="2" strokeLinecap="round" />
        </g>
      )}
      {kind === "coffee" && (
        <g>
          <path d="M16 26 h28 v13 a12 12 0 0 1 -12 12 h-4 a12 12 0 0 1 -12 -12 z" fill="#f5f5f4" stroke="#57534e" strokeWidth="2" />
          <path d="M44 29 h4 a6 6 0 0 1 0 12 h-4" fill="none" stroke="#57534e" strokeWidth="2" />
          <ellipse cx="30" cy="26" rx="14" ry="4.5" fill="#78350f" stroke="#451a03" strokeWidth="1.5" />
          <path d="M24 16 c -2 -3 2 -4 0 -7 M32 16 c -2 -3 2 -4 0 -7" stroke="#a8a29e" strokeWidth="2" fill="none" strokeLinecap="round" opacity="0.7" />
        </g>
      )}
      {kind === "pizza" && (
        <g>
          <path d="M10 20 h44 v30 h-44 z" fill="#d97706" stroke="#92400e" strokeWidth="2" />
          <path d="M14 24 h36 v22 h-36 z" fill="#fef3c7" />
          <path d="M24 26 L36 45 L47 26 Z" fill="#f97316" stroke="#c2410c" strokeWidth="1.5" />
          <circle cx="29" cy="32" r="2" fill="#dc2626" />
          <circle cx="39" cy="34" r="2" fill="#dc2626" />
          <circle cx="34" cy="40" r="1.6" fill="#dc2626" />
          <path d="M12 16 h40 v5 h-40 z" fill="#fbbf24" stroke="#92400e" strokeWidth="2" />
        </g>
      )}
      {kind === "battery" && (
        <g>
          <rect x="20" y="18" width="24" height="36" rx="4" fill="#facc15" stroke="#854d0e" strokeWidth="2" />
          <rect x="26" y="13" width="12" height="6" rx="2" fill="#854d0e" />
          <path d="M35 24 h-6 l-2 9 h6 l-4 11 11 -14 h-7 l3 -6 z" fill="#422006" />
          <path d="M24 22 v28" stroke="#fde68a" strokeWidth="2" strokeLinecap="round" opacity="0.8" />
        </g>
      )}
      {kind === "straw" && (
        <g>
          <path d="M24 55 L41 9" stroke="#22d3ee" strokeWidth="7" strokeLinecap="round" />
          <path d="M24 55 L41 9" stroke="#ecfeff" strokeWidth="2.5" strokeLinecap="round" strokeDasharray="5 5" />
          <path d="M19 56 l10 -3" stroke="#0e7490" strokeWidth="2" strokeLinecap="round" opacity="0.5" />
        </g>
      )}
      {kind === "foam" && (
        <g>
          <path d="M18 22 h28 l-4 28 a4 4 0 0 1 -4 3 h-12 a4 4 0 0 1 -4 -3 z" fill="#f8fafc" stroke="#94a3b8" strokeWidth="2" />
          <ellipse cx="32" cy="22" rx="14" ry="4" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="2" />
          <ellipse cx="32" cy="22" rx="9" ry="2.4" fill="#cbd5e1" />
          <path d="M22 33 h20 M23 39 h18" stroke="#cbd5e1" strokeWidth="2" strokeLinecap="round" />
        </g>
      )}
      {kind === "banana" && (
        <g>
          <path d="M14 20 C 14 42 27 54 48 48 C 36 49 24 38 22 20 Z" fill="#fde047" stroke="#a16207" strokeWidth="2" />
          <path d="M14 20 C 17 16 22 16 24 19" fill="none" stroke="#65a30d" strokeWidth="3" strokeLinecap="round" />
          <path d="M46 47 l5 -3" stroke="#78350f" strokeWidth="3" strokeLinecap="round" />
          <path d="M21 27 C 27 39 36 44 43 45" fill="none" stroke="#fef9c3" strokeWidth="2" strokeLinecap="round" opacity="0.8" />
        </g>
      )}
      {kind === "can" && (
        <g>
          <rect x="22" y="14" width="20" height="38" rx="4" fill="#94a3b8" stroke="#475569" strokeWidth="2" />
          <ellipse cx="32" cy="14" rx="10" ry="3.5" fill="#cbd5e1" stroke="#475569" strokeWidth="1.5" />
          <rect x="22" y="24" width="20" height="16" fill="#0ea5e9" />
          <path d="M27 32 h10" stroke="#e0f2fe" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M26 20 v3" stroke="#e2e8f0" strokeWidth="2" strokeLinecap="round" />
        </g>
      )}
      {kind === "egg" && (
        <g>
          <path d="M32 10 C 43 10 49 24 49 34 C 49 45 41 52 32 52 C 23 52 15 45 15 34 C 15 24 21 10 32 10 Z" fill="#fef3c7" stroke="#b45309" strokeWidth="2" />
          <path d="M19 30 C 25 36 39 36 45 30" fill="none" stroke="#d97706" strokeWidth="2.5" strokeLinecap="round" />
          <ellipse cx="26" cy="22" rx="4" ry="2.5" fill="#fff" opacity="0.8" transform="rotate(-30 26 22)" />
        </g>
      )}
      {kind === "bulb" && (
        <g>
          <path d="M32 10 C 43 10 49 19 49 29 C 49 36 45 40 40 44 h-16 C 19 40 15 36 15 29 C 15 19 21 10 32 10 Z" fill="#fef08a" stroke="#a16207" strokeWidth="2" />
          <path d="M24 44 h16 v4 h-16 z M25 50 h14 v4 h-14 z" fill="#94a3b8" stroke="#475569" strokeWidth="1.5" />
          <path d="M26 24 c 1 -5 6 -8 11 -5" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity="0.85" />
          <path d="M32 18 v4" stroke="#f59e0b" strokeWidth="2" strokeLinecap="round" />
        </g>
      )}
      {kind === "bag" && (
        <g>
          <path d="M18 22 h28 l4 32 a3 3 0 0 1 -3 3 h-30 a3 3 0 0 1 -3 -3 z" fill="#e0f2fe" stroke="#0284c7" strokeWidth="2" opacity="0.95" />
          <path d="M24 22 C 24 14 40 14 40 22" fill="none" stroke="#0284c7" strokeWidth="3" />
          <path d="M25 33 C 30 38 34 38 39 33" fill="none" stroke="#38bdf8" strokeWidth="2" strokeLinecap="round" />
          <path d="M22 48 h20" stroke="#7dd3fc" strokeWidth="2" strokeLinecap="round" />
        </g>
      )}
      {kind === "peel" && (
        <g>
          <path d="M16 46 C 12 32 20 18 34 16 C 27 24 28 30 36 34 C 44 38 42 48 32 52 C 25 54 19 51 16 46 Z" fill="#fb923c" stroke="#c2410c" strokeWidth="2" />
          <path d="M20 44 C 24 38 30 34 36 33" fill="none" stroke="#fed7aa" strokeWidth="2" strokeLinecap="round" />
        </g>
      )}
      {kind === "leaf" && (
        <g>
          <path d="M32 10 C 48 18 50 38 32 54 C 14 38 16 18 32 10 Z" fill="#4ade80" stroke="#15803d" strokeWidth="2" />
          <path d="M32 14 v36" stroke="#15803d" strokeWidth="2" />
          <path d="M32 26 l-10 -6 M32 34 l10 -6 M32 42 l-8 -5" stroke="#166534" strokeWidth="1.8" strokeLinecap="round" />
        </g>
      )}
    </svg>
  );
}
