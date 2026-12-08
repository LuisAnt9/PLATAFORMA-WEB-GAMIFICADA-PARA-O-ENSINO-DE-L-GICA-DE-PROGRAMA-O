export type MascotMood = "feliz" | "comemorando" | "pensando" | "triste" | "dormindo";

/**
 * Bit, o robô mascote da plataforma (desenhado em SVG, sem imagens externas). O humor muda os
 * olhos, a boca e os braços. Por padrão é decorativo; passe `label` quando a imagem transmitir
 * algo que o texto ao redor não diz.
 */
export default function Mascot({
  mood = "feliz",
  size = 96,
  label,
  className = "",
}: {
  mood?: MascotMood;
  size?: number;
  label?: string;
  className?: string;
}) {
  const eyes = (() => {
    switch (mood) {
      case "dormindo":
        return (
          <>
            <path d="M40 52 q6 5 12 0" stroke="#0f172a" strokeWidth="3.5" fill="none" strokeLinecap="round" />
            <path d="M68 52 q6 5 12 0" stroke="#0f172a" strokeWidth="3.5" fill="none" strokeLinecap="round" />
          </>
        );
      case "comemorando":
        return (
          <>
            <path d="M40 54 q6 -8 12 0" stroke="#0f172a" strokeWidth="3.5" fill="none" strokeLinecap="round" />
            <path d="M68 54 q6 -8 12 0" stroke="#0f172a" strokeWidth="3.5" fill="none" strokeLinecap="round" />
          </>
        );
      case "triste":
        return (
          <>
            <circle cx="46" cy="52" r="5" fill="#0f172a" />
            <circle cx="74" cy="52" r="5" fill="#0f172a" />
            <path d="M39 44 l13 4 M81 44 l-13 4" stroke="#0f172a" strokeWidth="3" strokeLinecap="round" />
          </>
        );
      case "pensando":
        return (
          <>
            <circle cx="46" cy="52" r="5.5" fill="#0f172a" />
            <circle cx="74" cy="52" r="5.5" fill="#0f172a" />
            <circle cx="48" cy="50" r="1.8" fill="#fff" />
            <circle cx="76" cy="50" r="1.8" fill="#fff" />
          </>
        );
      default:
        return (
          <>
            <ellipse className="bit-blink" cx="46" cy="52" rx="5.5" ry="6.5" fill="#0f172a" />
            <ellipse className="bit-blink" cx="74" cy="52" rx="5.5" ry="6.5" fill="#0f172a" />
            <circle cx="48" cy="50" r="1.8" fill="#fff" />
            <circle cx="76" cy="50" r="1.8" fill="#fff" />
          </>
        );
    }
  })();

  const mouth =
    mood === "triste" ? (
      <path d="M50 70 q10 -7 20 0" stroke="#0f172a" strokeWidth="3.5" fill="none" strokeLinecap="round" />
    ) : mood === "comemorando" ? (
      <path d="M48 64 q12 16 24 0 z" fill="#0f172a" />
    ) : mood === "pensando" ? (
      <path d="M52 69 h14" stroke="#0f172a" strokeWidth="3.5" strokeLinecap="round" />
    ) : mood === "dormindo" ? (
      <circle cx="60" cy="69" r="3" fill="#0f172a" />
    ) : (
      <path d="M49 65 q11 12 22 0" stroke="#0f172a" strokeWidth="3.5" fill="none" strokeLinecap="round" />
    );

  const armsUp = mood === "comemorando";

  return (
    <svg
      viewBox="0 0 120 130"
      width={size}
      height={(size * 130) / 120}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      focusable="false"
      className={`${mood === "comemorando" ? "bit-jump" : mood === "dormindo" ? "" : "bit-float"} ${className}`}
    >
      {/* antena */}
      <line x1="60" y1="12" x2="60" y2="24" stroke="#475569" strokeWidth="4" strokeLinecap="round" />
      <circle cx="60" cy="9" r="6" fill={mood === "triste" ? "#94a3b8" : "#fbbf24"} />
      {/* braços */}
      {armsUp ? (
        <>
          <path d="M26 92 q-14 -10 -10 -30" stroke="#0ea5e9" strokeWidth="9" fill="none" strokeLinecap="round" />
          <path d="M94 92 q14 -10 10 -30" stroke="#0ea5e9" strokeWidth="9" fill="none" strokeLinecap="round" />
          <circle cx="16" cy="60" r="6" fill="#f8fafc" />
          <circle cx="104" cy="60" r="6" fill="#f8fafc" />
        </>
      ) : mood === "pensando" ? (
        <>
          <path d="M26 96 q-10 8 -8 20" stroke="#0ea5e9" strokeWidth="9" fill="none" strokeLinecap="round" />
          <path d="M94 96 q10 -6 -4 -22" stroke="#0ea5e9" strokeWidth="9" fill="none" strokeLinecap="round" />
        </>
      ) : (
        <>
          <path d="M26 96 q-10 8 -8 20" stroke="#0ea5e9" strokeWidth="9" fill="none" strokeLinecap="round" />
          <path d="M94 96 q10 8 8 20" stroke="#0ea5e9" strokeWidth="9" fill="none" strokeLinecap="round" />
        </>
      )}
      {/* corpo */}
      <rect x="30" y="86" width="60" height="34" rx="12" fill="#38bdf8" />
      <rect x="44" y="94" width="32" height="14" rx="5" fill="#e0f2fe" />
      <path d="M52 101 h5 m6 0 h5" stroke="#0369a1" strokeWidth="3" strokeLinecap="round" />
      {/* cabeça */}
      <rect x="22" y="24" width="76" height="62" rx="22" fill="#e2e8f0" />
      <rect x="22" y="24" width="76" height="62" rx="22" fill="none" stroke="#94a3b8" strokeWidth="3" />
      <rect x="31" y="34" width="58" height="42" rx="15" fill="#f8fafc" />
      <circle cx="33" cy="68" r="4" fill="#fda4af" opacity="0.7" />
      <circle cx="87" cy="68" r="4" fill="#fda4af" opacity="0.7" />
      {eyes}
      {mouth}
      {mood === "dormindo" && (
        <text x="92" y="22" fontSize="16" fontWeight="700" fill="#64748b">
          z
        </text>
      )}
      {mood === "comemorando" && (
        <>
          <path d="M10 28 l3 7 7 3 -7 3 -3 7 -3 -7 -7 -3 7 -3z" fill="#fbbf24" />
          <path d="M104 18 l2.5 5.5 5.5 2.5 -5.5 2.5 -2.5 5.5 -2.5 -5.5 -5.5 -2.5 5.5 -2.5z" fill="#f472b6" />
        </>
      )}
    </svg>
  );
}
