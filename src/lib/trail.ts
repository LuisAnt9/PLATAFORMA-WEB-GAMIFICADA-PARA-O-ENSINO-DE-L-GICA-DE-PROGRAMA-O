import type { ModuleState } from "./learning";

/** Situação de uma lição na trilha do mundo. */
export type NodeStatus = "concluida" | "atual" | "disponivel" | "bloqueada";

export interface TrailLesson {
  id: string;
  optional?: boolean;
}

export interface TrailNode {
  id: string;
  status: NodeStatus;
  /** 0 a 3 estrelas (1 ao liberar a próxima lição, 2 com 90%, 3 com tudo resolvido). */
  stars: number;
  /** Posição horizontal do nó em % da largura (vai e volta, como uma trilha de jogo). */
  x: number;
}

/** Posições (em %) que a trilha percorre, repetindo. Ficam longe das bordas para caber o rótulo. */
const ZIGZAG = [50, 72, 50, 28];

export function trailX(index: number): number {
  return ZIGZAG[((index % ZIGZAG.length) + ZIGZAG.length) % ZIGZAG.length];
}

export function starsOf(done: number, total: number, needed: number): number {
  if (total <= 0 || done < needed || done <= 0) return 0;
  if (done >= total) return 3;
  return done / total >= 0.9 ? 2 : 1;
}

/**
 * Monta os nós da trilha. A lição "atual" é a primeira que o aluno pode abrir e ainda não
 * concluiu (obrigatória); sem nenhuma, não há atual (mundo todo concluído). Lições complementares
 * ficam "disponíveis" (ou "concluídas") e nunca viram a atual.
 */
export function buildTrail(
  lessons: TrailLesson[],
  states: Record<string, ModuleState | undefined>,
  isLocked: (id: string) => boolean,
): TrailNode[] {
  const currentId = lessons.find((l) => {
    const st = states[l.id];
    return !l.optional && !isLocked(l.id) && !(st?.complete ?? false);
  })?.id;
  return lessons.map((l, i) => {
    const st = states[l.id];
    const locked = isLocked(l.id);
    let status: NodeStatus;
    if (locked) status = "bloqueada";
    else if (st?.complete) status = "concluida";
    else if (l.id === currentId) status = "atual";
    else status = "disponivel";
    return {
      id: l.id,
      status,
      stars: st && status === "concluida" ? starsOf(st.done, st.total, st.needed) : 0,
      x: trailX(i),
    };
  });
}
