/**
 * Identidade visual de cada mundo (cenário e cores). É só apresentação: os mundos continuam sendo
 * os do banco; aqui se escolhe o tema pela posição do mundo (1, 2, 3...), repetindo se houver mais
 * mundos que temas.
 */

export type SceneId =
  | "vale"
  | "floresta"
  | "cidade"
  | "montanha"
  | "vulcao"
  | "oceano"
  | "espaco";

export interface WorldTheme {
  scene: SceneId;
  /** Nome de fantasia do cenário (aparece como subtítulo, não substitui o título do mundo). */
  place: string;
  /** Cores do céu (de cima para baixo) e da cor de destaque da trilha deste mundo. */
  sky: [string, string];
  accent: string;
  accentDark: string;
}

export const THEMES: WorldTheme[] = [
  { scene: "vale", place: "Vale Inicial", sky: ["#7dd3fc", "#bbf7d0"], accent: "#16a34a", accentDark: "#166534" },
  { scene: "floresta", place: "Floresta dos Dados", sky: ["#86efac", "#fef9c3"], accent: "#0d9488", accentDark: "#115e59" },
  { scene: "cidade", place: "Cidade dos Operadores", sky: ["#a5b4fc", "#fbcfe8"], accent: "#7c3aed", accentDark: "#5b21b6" },
  { scene: "montanha", place: "Montanha das Decisões", sky: ["#bae6fd", "#e0e7ff"], accent: "#2563eb", accentDark: "#1e40af" },
  { scene: "vulcao", place: "Vulcão dos Laços", sky: ["#fdba74", "#fecaca"], accent: "#ea580c", accentDark: "#9a3412" },
  { scene: "oceano", place: "Oceano das Listas", sky: ["#67e8f9", "#bfdbfe"], accent: "#0891b2", accentDark: "#155e75" },
  { scene: "espaco", place: "Estação das Funções", sky: ["#4c1d95", "#1e1b4b"], accent: "#c026d3", accentDark: "#86198f" },
];

/** Tema do mundo na posição dada (começa em 1). Posições inválidas usam o primeiro tema. */
export function themeForPosition(position: number): WorldTheme {
  const n = Number.isFinite(position) && position >= 1 ? Math.floor(position) : 1;
  return THEMES[(n - 1) % THEMES.length];
}
