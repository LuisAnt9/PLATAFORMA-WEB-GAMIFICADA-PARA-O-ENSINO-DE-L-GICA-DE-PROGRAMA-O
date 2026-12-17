import { KIND_LABEL, type Catalog } from "./catalog";
import type { MemberRow, ProgressRow } from "./class-stats";
import { toCsv } from "./csv";

export interface AttemptRow {
  user_id: string;
  exercise_id: string;
  created_at: string;
  kind: string;
  passed: boolean;
  answer: string | null;
  tests_passed: number | null;
  tests_total: number | null;
  error_category: string | null;
  misconception: string | null;
  duration_ms: number | null;
  mode: string;
  hint_level: number | null;
}

export interface ExportOptions {
  /** Troca o nome por um código (A01, A02...) e não grava o identificador do aluno. */
  anonymize: boolean;
}

/** Código estável do aluno: pela ordem de entrada na turma (A01, A02...). */
export function studentCodes(members: MemberRow[]): Map<string, string> {
  const sorted = [...members].sort(
    (a, b) => a.joinedAt.localeCompare(b.joinedAt) || a.id.localeCompare(b.id),
  );
  const width = Math.max(2, String(sorted.length).length);
  return new Map(
    sorted.map((m, i) => [m.id, "A" + String(i + 1).padStart(width, "0")]),
  );
}

function who(members: MemberRow[], { anonymize }: ExportOptions) {
  const codes = studentCodes(members);
  const names = new Map(members.map((m) => [m.id, m.name]));
  const head = anonymize
    ? ["codigo_aluno"]
    : ["codigo_aluno", "nome", "id_aluno"];
  const cols = (id: string) =>
    anonymize
      ? [codes.get(id) ?? "?"]
      : [codes.get(id) ?? "?", names.get(id) ?? "", id];
  return { head, cols, codes };
}

/** Uma linha por aluno e exercício: quanto tentou, se resolveu e o XP. */
export function progressCsv(
  members: MemberRow[],
  progress: ProgressRow[],
  catalog: Catalog,
  opts: ExportOptions,
): string {
  const { head, cols, codes } = who(members, opts);
  const ex = new Map(catalog.exercises.map((e) => [e.id, e]));
  const rows = [...progress]
    .sort(
      (a, b) =>
        (codes.get(a.user_id) ?? "").localeCompare(
          codes.get(b.user_id) ?? "",
        ) || a.exercise_id.localeCompare(b.exercise_id),
    )
    .map((p) => [
      ...cols(p.user_id),
      p.exercise_id,
      ex.get(p.exercise_id)?.title ?? "",
      ex.get(p.exercise_id) ? KIND_LABEL[ex.get(p.exercise_id)!.kind] : "",
      p.attempts,
      p.solved,
      p.first_try,
      p.xp,
      p.solved_at ?? "",
      p.updated_at,
    ]);
  return toCsv(
    [
      ...head,
      "exercicio_id",
      "exercicio",
      "tipo",
      "tentativas",
      "resolveu",
      "acertou_de_primeira",
      "xp",
      "resolvido_em_utc",
      "atualizado_em_utc",
    ],
    rows,
  );
}

/** Uma linha por tentativa, na ordem em que aconteceram. */
export function attemptsCsv(
  members: MemberRow[],
  attempts: AttemptRow[],
  catalog: Catalog,
  opts: ExportOptions,
): string {
  const { head, cols } = who(members, opts);
  const ex = new Map(catalog.exercises.map((e) => [e.id, e]));
  const rows = [...attempts]
    .sort((a, b) => a.created_at.localeCompare(b.created_at))
    .map((a) => [
      ...cols(a.user_id),
      a.created_at,
      a.exercise_id,
      ex.get(a.exercise_id)?.title ?? "",
      ex.get(a.exercise_id) ? KIND_LABEL[ex.get(a.exercise_id)!.kind] : "",
      a.mode,
      a.passed,
      a.hint_level ?? 0,
      a.duration_ms === null ? "" : Math.round(a.duration_ms / 1000),
      a.tests_passed,
      a.tests_total,
      a.error_category,
      a.misconception,
      a.answer,
    ]);
  return toCsv(
    [
      ...head,
      "data_hora_utc",
      "exercicio_id",
      "exercicio",
      "tipo",
      "modo",
      "acertou",
      "nivel_de_dica",
      "duracao_s",
      "testes_passaram",
      "testes_total",
      "categoria_do_erro",
      "equivoco",
      "resposta",
    ],
    rows,
  );
}
