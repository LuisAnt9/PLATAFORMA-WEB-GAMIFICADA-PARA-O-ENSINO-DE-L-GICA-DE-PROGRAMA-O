import { describe, expect, it } from "vitest";
import type { Catalog } from "./catalog";
import { attemptsCsv, progressCsv, studentCodes, type AttemptRow } from "./class-export";
import type { MemberRow, ProgressRow } from "./class-stats";

const members: MemberRow[] = [
  { id: "u2", name: "Beto Lima", joinedAt: "2026-02-02T10:00:00Z" },
  { id: "u1", name: "Ana Souza", joinedAt: "2026-02-01T10:00:00Z" },
];
const catalog = {
  exercises: [{ id: "e1", title: "Dobro", kind: "code" }],
} as unknown as Catalog;
const progress: ProgressRow[] = [
  { user_id: "u2", exercise_id: "e1", attempts: 2, solved: true, first_try: false, xp: 10, solved_at: "2026-02-03T10:00:00Z", updated_at: "2026-02-03T10:00:00Z" },
  { user_id: "u1", exercise_id: "e1", attempts: 1, solved: false, first_try: false, xp: 0, solved_at: null, updated_at: "2026-02-02T10:00:00Z" },
];
const attempt = (over: Partial<AttemptRow>): AttemptRow => ({
  user_id: "u1", exercise_id: "e1", created_at: "2026-02-02T10:00:00Z", kind: "code", passed: false,
  answer: "return n", tests_passed: 0, tests_total: 2, error_category: "saida_incorreta", misconception: null,
  duration_ms: 12400, mode: "livre", hint_level: 1, ...over,
});

describe("exportação da turma", () => {
  it("os códigos seguem a ordem de entrada na turma", () => {
    const c = studentCodes(members);
    expect(c.get("u1")).toBe("A01");
    expect(c.get("u2")).toBe("A02");
  });

  it("anonimizado: sem nome nem identificador do aluno", () => {
    const csv = progressCsv(members, progress, catalog, { anonymize: true });
    expect(csv).not.toContain("Ana");
    expect(csv).not.toContain("Beto");
    expect(csv).not.toContain("u1");
    const lines = csv.trim().split("\r\n");
    expect(lines[0].startsWith("codigo_aluno;exercicio_id")).toBe(true);
    expect(lines[1].startsWith("A01;e1;Dobro;")).toBe(true);
    expect(lines).toHaveLength(3);
  });

  it("identificado: traz nome e id, e ordena por aluno", () => {
    const csv = progressCsv(members, progress, catalog, { anonymize: false });
    const lines = csv.trim().split("\r\n");
    expect(lines[0].startsWith("codigo_aluno;nome;id_aluno;")).toBe(true);
    expect(lines[1].startsWith("A01;Ana Souza;u1;")).toBe(true);
    expect(lines[2].startsWith("A02;Beto Lima;u2;")).toBe(true);
  });

  it("tentativas: ordem cronológica, duração em segundos e resposta neutralizada", () => {
    const csv = attemptsCsv(
      members,
      [
        attempt({ created_at: "2026-02-03T09:00:00Z", user_id: "u2", answer: "=SOMA(1;1)", passed: true, error_category: null }),
        attempt({}),
      ],
      catalog,
      { anonymize: true },
    );
    const lines = csv.trim().split("\r\n");
    expect(lines[1]).toContain("2026-02-02T10:00:00Z");
    expect(lines[1]).toContain(";12;");
    expect(lines[2]).toContain("'=SOMA(1;1)");
    expect(lines[2]).toContain(";sim;");
  });
});
