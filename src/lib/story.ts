/**
 * A história de cada mundo: o Bit tem uma missão e cada lição concluída devolve uma peça dela.
 * É só apresentação (textos escolhidos pela posição do mundo, como os temas visuais); o progresso
 * vem das lições concluídas, que já existem.
 */

export interface Quest {
  /** Nome da missão do mundo. */
  title: string;
  /** Por que o Bit precisa do aluno (aparece no mundo e no começo de cada lição). */
  premise: string;
  /** O que cada lição concluída devolve (singular e plural). */
  piece: string;
  pieces: string;
  /** Mensagem ao concluir o mundo. */
  victory: string;
}

export const QUESTS: Quest[] = [
  {
    title: "Rádio de emergência",
    premise:
      "O Bit caiu no Vale Inicial e o rádio dele quebrou. Cada lição que você conclui devolve uma peça para ele pedir ajuda.",
    piece: "peça do rádio",
    pieces: "peças do rádio",
    victory: "O rádio voltou a funcionar e o Bit enviou o primeiro sinal de socorro!",
  },
  {
    title: "Baús da floresta",
    premise:
      "Na Floresta dos Dados, o caminho está escondido em baús cheios de informações. Cada lição ajuda o Bit a catalogar um baú.",
    piece: "baú catalogado",
    pieces: "baús catalogados",
    victory: "Todos os baús estão catalogados e o caminho para fora da floresta apareceu!",
  },
  {
    title: "Luzes da cidade",
    premise:
      "A Cidade dos Operadores está sem energia. Cada lição conclui o reparo de uma torre de luz.",
    piece: "torre religada",
    pieces: "torres religadas",
    victory: "A cidade inteira acendeu! Os operadores voltaram a trabalhar juntos.",
  },
  {
    title: "Rumo ao pico",
    premise:
      "Na Montanha das Decisões, cada bifurcação exige uma escolha certa. Cada lição abre um trecho da trilha até o pico.",
    piece: "trecho da trilha",
    pieces: "trechos da trilha",
    victory: "O Bit chegou ao pico decidindo bem cada bifurcação!",
  },
  {
    title: "Barreiras contra a lava",
    premise:
      "O vulcão acordou! O Bit precisa repetir uma tarefa muitas vezes para erguer barreiras. Cada lição levanta uma delas.",
    piece: "barreira erguida",
    pieces: "barreiras erguidas",
    victory: "As barreiras seguraram a lava e o vale está a salvo!",
  },
  {
    title: "Tesouros do fundo do mar",
    premise:
      "No Oceano das Listas, tesouros estão espalhados em fileiras. Cada lição ajuda o Bit a organizar uma fileira.",
    piece: "fileira organizada",
    pieces: "fileiras organizadas",
    victory: "Todos os tesouros estão organizados e prontos para serem encontrados!",
  },
  {
    title: "Volta para casa",
    premise:
      "Para voltar da Estação das Funções, o Bit precisa montar módulos reutilizáveis. Cada lição encaixa um módulo na nave.",
    piece: "módulo encaixado",
    pieces: "módulos encaixados",
    victory: "A nave está completa! O Bit pode voltar para casa com tudo o que você ensinou a ele.",
  },
];

export function questForPosition(position: number): Quest {
  const n = Number.isFinite(position) && position >= 1 ? Math.floor(position) : 1;
  return QUESTS[(n - 1) % QUESTS.length];
}

export interface QuestProgress {
  /** Uma entrada por lição obrigatória: a peça já foi conquistada? */
  pieces: boolean[];
  got: number;
  total: number;
  finished: boolean;
}

/**
 * Peças da missão: uma por lição obrigatória do mundo (as complementares não contam, como na regra
 * de liberação). `complete` diz, para cada lição, se ela já liberou a seguinte.
 */
export function questProgress(
  lessons: { id: string; optional?: boolean }[],
  complete: (id: string) => boolean,
): QuestProgress {
  const required = lessons.filter((l) => !l.optional);
  const pieces = required.map((l) => complete(l.id));
  const got = pieces.filter(Boolean).length;
  return {
    pieces,
    got,
    total: pieces.length,
    finished: pieces.length > 0 && got === pieces.length,
  };
}

/** Qual peça (1, 2, 3...) uma lição obrigatória representa; null para as complementares. */
export function pieceNumber(
  lessons: { id: string; optional?: boolean }[],
  lessonId: string,
): number | null {
  const required = lessons.filter((l) => !l.optional);
  const i = required.findIndex((l) => l.id === lessonId);
  return i < 0 ? null : i + 1;
}
