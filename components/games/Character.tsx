export type GameCharacterVariant = "fairy" | "bin" | "leaf";
export type GameCharacterMood = "idle" | "happy" | "celebrate" | "sorry";

type Props = {
  variant: GameCharacterVariant;
  mood?: GameCharacterMood;
  size?: number;
  className?: string;
};

function Eyes({ mood, left, right, stroke }: { mood: GameCharacterMood; left: [number, number]; right: [number, number]; stroke: string }) {
  const lid = mood === "sorry" ? 4 : 3;
  const eyeFor = (pos: [number, number]) =>
    mood === "celebrate" || mood === "happy" ? (
      <path className="gc-eye" d={`M ${pos[0] - 6} ${pos[1]} Q ${pos[0]} ${pos[1] - lid} ${pos[0] + 6} ${pos[1]}`} fill="none" stroke={stroke} strokeWidth={2.4} strokeLinecap="round" />
    ) : mood === "sorry" ? (
      <path className="gc-eye" d={`M ${pos[0] - 6} ${pos[1]} Q ${pos[0]} ${pos[1] + lid} ${pos[0] + 6} ${pos[1]}`} fill="none" stroke={stroke} strokeWidth={2.4} strokeLinecap="round" />
    ) : (
      <circle className="gc-eye" cx={pos[0]} cy={pos[1]} r={2.6} fill={stroke} />
    );
  return (
    <g>
      {eyeFor(left)}
      {eyeFor(right)}
      {mood === "celebrate" && (
        <g fill="#ffd166">
          <path d="M 20 20 l 2.4 5.4 5.6 2.4 -5.6 2.4 -2.4 5.4 -2.4 -5.4 -5.6 -2.4 5.6 -2.4 Z" />
          <path d="M 100 16 l 2 4.6 4.6 2 -4.6 2 -2 4.6 -2 -4.6 -4.6 -2 4.6 -2 Z" />
        </g>
      )}
    </g>
  );
}

function Mouth({ mood, stroke, fill }: { mood: GameCharacterMood; stroke: string; fill: string }) {
  if (mood === "celebrate") {
    return <ellipse cx={60} cy={78} rx={8} ry={9.5} fill={fill} stroke={stroke} strokeWidth={2} />;
  }
  if (mood === "happy") {
    return <ellipse cx={60} cy={79} rx={8} ry={9} fill={fill} stroke={stroke} strokeWidth={2} />;
  }
  if (mood === "idle") {
    return <path d="M 50 77 Q 60 85 70 77" fill="none" stroke={stroke} strokeWidth={2.4} strokeLinecap="round" />;
  }
  return <path d="M 50 81 Q 60 74 70 81" fill="none" stroke={stroke} strokeWidth={2.4} strokeLinecap="round" />;
}

export default function GameCharacter({ variant, mood = "idle", size = 120, className }: Props) {
  const stroke = "#2e5d43";
  return (
    <svg viewBox="0 0 120 120" width={size} height={size} className={`gc-character gc-${variant} gc-${mood} ${className || ""}`} role="img" aria-hidden="true">
      {variant === "fairy" && (
        <g>
          <ellipse cx={37} cy={45} rx={15} ry={8.5} fill="#c4ecd6" transform="rotate(-24 37 45)" />
          <ellipse cx={83} cy={45} rx={15} ry={8.5} fill="#c4ecd6" transform="rotate(24 83 45)" />
          <path d="M 53 34 C 57 24 63 19 70 19 C 64 28 60 32 53 34 Z" fill="#3f9e57" />
          <path d="M 67 34 C 63 24 57 19 50 19 C 56 28 60 32 67 34 Z" fill="#3f9e57" />
          <circle cx={60} cy={70} r={30} fill="#69bf77" />
          <ellipse className="gc-blush" cx={38} cy={77} rx={4.6} ry={2.8} fill="#ffb9c6" opacity={0.9} />
          <ellipse className="gc-blush" cx={82} cy={77} rx={4.6} ry={2.8} fill="#ffb9c6" opacity={0.9} />
          <Eyes mood={mood} left={[44, 63]} right={[76, 63]} stroke={stroke} />
          <Mouth mood={mood} stroke={stroke} fill="#8e3b46" />
          <rect x={56} y={28} width={7.5} height={16} rx={2.5} fill="#eafff3" />
          <rect x={54.4} y={25} width={12} height={7} rx={2.6} fill="#2f8f5b" />
        </g>
      )}
      {variant === "bin" && (
        <g>
          <rect x={14} y={33} width={92} height={13} rx={6.5} fill="#3a7d55" />
          <rect x={20} y={42} width={80} height={54} rx={10} fill="#4f9d69" />
          <Eyes mood={mood} left={[38, 58]} right={[82, 58]} stroke={stroke} />
          <Mouth mood={mood} stroke={stroke} fill="#8e3b46" />
        </g>
      )}
      {variant === "leaf" && (
        <g>
          <path d="M 60 94 C 60 104 60 109 55 113" fill="none" stroke="#3d8a4d" strokeWidth={3} strokeLinecap="round" />
          <path d="M 60 26 C 92 36 92 92 60 94 C 28 92 28 36 60 26 Z" fill="#57b368" />
          <path d="M 60 30 L 60 90" stroke="#3d8a4d" strokeWidth={2} opacity={0.6} />
          <Eyes mood={mood} left={[40, 66]} right={[80, 66]} stroke={stroke} />
          <Mouth mood={mood} stroke={stroke} fill="#8e3b46" />
        </g>
      )}
    </svg>
  );
}
