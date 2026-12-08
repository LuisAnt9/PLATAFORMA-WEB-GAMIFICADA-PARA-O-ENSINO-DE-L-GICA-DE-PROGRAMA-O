import { themeForPosition, type SceneId } from "@/lib/world-theme";

/** Elementos de cada cenário (silhuetas simples em primeiro plano, sobre o céu em degradê). */
function Foreground({ scene }: { scene: SceneId }) {
  switch (scene) {
    case "vale":
      return (
        <>
          <circle cx="330" cy="30" r="16" fill="#fde047" />
          <path d="M0 120 V86 Q60 56 130 84 T260 80 T400 90 V120Z" fill="#4ade80" />
          <path d="M0 120 V100 Q90 78 180 98 T400 100 V120Z" fill="#16a34a" />
          <rect x="62" y="70" width="5" height="16" fill="#92400e" />
          <circle cx="64" cy="66" r="12" fill="#15803d" />
        </>
      );
    case "floresta":
      return (
        <>
          {[40, 120, 210, 300, 370].map((x, i) => (
            <g key={x}>
              <rect x={x - 3} y={78 + (i % 2) * 6} width="6" height="30" fill="#78350f" />
              <path d={`M${x - 22} ${86 + (i % 2) * 6} L${x} ${34 + (i % 2) * 8} L${x + 22} ${86 + (i % 2) * 6}Z`} fill={i % 2 ? "#15803d" : "#166534"} />
              <path d={`M${x - 18} ${70 + (i % 2) * 6} L${x} ${26 + (i % 2) * 8} L${x + 18} ${70 + (i % 2) * 6}Z`} fill={i % 2 ? "#22c55e" : "#16a34a"} />
            </g>
          ))}
          <path d="M0 120 V104 Q100 92 200 104 T400 102 V120Z" fill="#14532d" />
        </>
      );
    case "cidade":
      return (
        <>
          {[
            [20, 60, 34],
            [58, 40, 30],
            [92, 66, 28],
            [124, 30, 36],
            [164, 54, 32],
            [200, 44, 30],
            [234, 68, 34],
            [272, 36, 30],
            [306, 58, 34],
            [344, 46, 36],
          ].map(([x, y, w]) => (
            <g key={x}>
              <rect x={x} y={y} width={w} height={120 - y} fill="#4c1d95" />
              <rect x={x + 6} y={y + 8} width="5" height="5" fill="#fde68a" />
              <rect x={x + 16} y={y + 8} width="5" height="5" fill="#fde68a" />
              <rect x={x + 6} y={y + 22} width="5" height="5" fill="#fde68a" />
            </g>
          ))}
          <rect x="0" y="108" width="400" height="12" fill="#312e81" />
        </>
      );
    case "montanha":
      return (
        <>
          <path d="M0 120 L70 46 L120 88 L190 22 L270 96 L330 52 L400 110 V120Z" fill="#64748b" />
          <path d="M190 22 L168 50 L186 46 L196 56 L206 46 L214 52Z" fill="#f8fafc" />
          <path d="M70 46 L56 62 L70 58 L80 66Z" fill="#f8fafc" />
          <path d="M0 120 V104 Q100 88 200 104 T400 100 V120Z" fill="#334155" />
        </>
      );
    case "vulcao":
      return (
        <>
          <path d="M70 120 L170 44 L230 44 L330 120Z" fill="#7c2d12" />
          <path d="M170 44 Q200 58 230 44 L222 36 Q200 46 178 36Z" fill="#f97316" />
          <path d="M196 40 q-8 -14 4 -26 q-2 10 8 14 q-2 -8 6 -12 q4 14 -4 24z" fill="#fb923c" />
          <path d="M200 48 L192 120 L208 120Z" fill="#f97316" opacity="0.85" />
          <path d="M0 120 V106 Q100 96 200 108 T400 104 V120Z" fill="#431407" />
        </>
      );
    case "oceano":
      return (
        <>
          <circle cx="60" cy="30" r="14" fill="#fef9c3" />
          <path d="M0 70 Q25 60 50 70 T100 70 T150 70 T200 70 T250 70 T300 70 T350 70 T400 70 V120H0Z" fill="#22d3ee" />
          <path d="M0 88 Q25 78 50 88 T100 88 T150 88 T200 88 T250 88 T300 88 T350 88 T400 88 V120H0Z" fill="#0891b2" />
          <path d="M0 104 Q25 96 50 104 T100 104 T150 104 T200 104 T250 104 T300 104 T350 104 T400 104 V120H0Z" fill="#0e7490" />
          <path d="M260 66 q22 -18 44 0z" fill="#f8fafc" />
          <line x1="282" y1="66" x2="282" y2="76" stroke="#475569" strokeWidth="2.5" />
        </>
      );
    case "espaco":
      return (
        <>
          {[
            [30, 20], [80, 56], [130, 24], [176, 70], [226, 18], [262, 52], [312, 28], [364, 64], [388, 20], [52, 90], [150, 96], [340, 100],
          ].map(([x, y]) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r="1.8" fill="#f8fafc" />
          ))}
          <circle cx="310" cy="70" r="30" fill="#c084fc" />
          <ellipse cx="310" cy="70" rx="48" ry="9" fill="none" stroke="#f0abfc" strokeWidth="4" />
          <circle cx="86" cy="76" r="14" fill="#38bdf8" />
          <rect x="150" y="82" width="70" height="10" rx="4" fill="#94a3b8" />
          <rect x="176" y="70" width="18" height="12" rx="4" fill="#e2e8f0" />
          <path d="M0 120 V110 Q100 104 200 112 T400 108 V120Z" fill="#0f0a2e" />
        </>
      );
  }
}

/** Faixa ilustrada do mundo (decorativa: o título e o status vêm em texto ao lado). */
export default function WorldScene({
  position,
  className = "",
}: {
  position: number;
  className?: string;
}) {
  const t = themeForPosition(position);
  const id = `ceu-${t.scene}`;
  return (
    <svg
      viewBox="0 0 400 120"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden
      focusable="false"
      className={className}
    >
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={t.sky[0]} />
          <stop offset="1" stopColor={t.sky[1]} />
        </linearGradient>
      </defs>
      <rect width="400" height="120" fill={`url(#${id})`} />
      <Foreground scene={t.scene} />
    </svg>
  );
}
