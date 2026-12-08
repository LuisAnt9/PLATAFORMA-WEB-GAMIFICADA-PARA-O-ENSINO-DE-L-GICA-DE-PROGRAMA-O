import { normalizeAnswer, type BlankView } from "./grading";

/** Uma peça do banco de palavras (arrastar ou tocar para encaixar numa lacuna). */
export interface Chip {
  id: string;
  text: string;
}

/** Grupos de peças parecidas: servem para sugerir alternativas erradas, porém plausíveis. */
const GROUPS: string[][] = [
  ["if", "else", "while", "for", "return", "switch", "break", "continue", "do"],
  ["let", "const", "var", "function"],
  ["===", "!==", "<", ">", "<=", ">=", "==", "!="],
  ["&&", "||", "!"],
  ["+", "-", "*", "/", "%"],
  ["=", "+=", "-=", "++", "--"],
  ["true", "false"],
  ["string", "number", "boolean", "object", "undefined"],
  ["push", "pop", "shift", "unshift", "length"],
  ["console.log", "console.error", "return"],
];

const MAX_CHIP_LENGTH = 28;
const MAX_CHIPS = 12;

function seeded(seed: string) {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  let state = h >>> 0 || 1;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 2 ** 32;
  };
}

function shuffle<T>(list: T[], seed: string): T[] {
  const next = seeded(seed);
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(next() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/**
 * Alternativas erradas para o banco: as que o professor escreveu (`extra`) e, quando houver
 * poucas, parentes das respostas certas (mesmo grupo de palavras ou número vizinho). Nunca
 * repete uma resposta aceita de nenhuma lacuna, para não criar uma "peça certa" a mais.
 */
export function distractorsFor(
  view: BlankView,
  extra: string[] = [],
): string[] {
  const accepted = new Set(
    view.blanks.flatMap((b) => b.answers.map(normalizeAnswer)),
  );
  const out: string[] = [];
  const add = (t: string) => {
    const n = normalizeAnswer(t);
    if (n && !accepted.has(n) && !out.some((o) => normalizeAnswer(o) === n))
      out.push(t);
  };
  for (const t of extra) if (typeof t === "string" && t.trim()) add(t.trim());
  const wanted = Math.max(2, Math.ceil(view.blanks.length / 2));
  for (const b of view.blanks) {
    if (out.length >= wanted) break;
    const first = b.answers[0];
    const group = GROUPS.find((g) => g.includes(normalizeAnswer(first)));
    if (group) {
      for (const g of group) {
        if (out.length >= wanted) break;
        add(g);
      }
    } else if (/^-?\d+$/.test(first.trim())) {
      const n = Number(first);
      add(String(n + 1));
      add(String(n - 1));
    }
  }
  return out.slice(0, Math.max(0, MAX_CHIPS - view.blanks.length));
}

/**
 * Banco de peças de um exercício de lacunas: a primeira resposta de cada lacuna mais as
 * alternativas erradas, embaralhadas de forma estável. Devolve null quando as respostas são longas
 * demais para virar peça (o aluno digita, como antes).
 */
export function buildBank(
  view: BlankView,
  seed: string,
  extra: string[] = [],
): Chip[] | null {
  const answers = view.blanks.map((b) => b.answers[0].trim());
  if (answers.some((a) => !a || a.length > MAX_CHIP_LENGTH || a.includes("\n")))
    return null;
  const texts = [...answers, ...distractorsFor(view, extra)];
  const seen = new Map<string, number>();
  const chips = texts.map((text) => {
    const k = (seen.get(text) ?? 0) + 1;
    seen.set(text, k);
    return { id: `${text}#${k}`, text };
  });
  return shuffle(chips, seed);
}

/**
 * Quais peças já estão em alguma lacuna (por ID). Resposta repetida em duas lacunas usa duas peças
 * iguais; a conta é feita só pelo texto, então não há estado extra além das respostas.
 */
export function usedChips(bank: Chip[], answers: string[]): Set<string> {
  const left = new Map<string, number>();
  for (const a of answers) {
    const t = a.trim();
    if (t) left.set(t, (left.get(t) ?? 0) + 1);
  }
  const used = new Set<string>();
  for (const c of bank) {
    const n = left.get(c.text) ?? 0;
    if (n > 0) {
      used.add(c.id);
      left.set(c.text, n - 1);
    }
  }
  return used;
}

/** Lacuna que recebe a peça: a escolhida, se houver; senão a primeira vazia. */
export function targetSlot(
  answers: string[],
  count: number,
  active: number | null,
): number | null {
  if (active !== null && active >= 0 && active < count) return active;
  for (let i = 0; i < count; i++) if (!(answers[i] ?? "").trim()) return i;
  return null;
}
