import { describe, expect, it } from "vitest";
import { PAGE_SIZE, fetchAll } from "./fetch-all";

const table = (n: number) => Array.from({ length: n }, (_, i) => i);
const pager =
  (rows: number[], calls: [number, number][] = []) =>
  (from: number, to: number) => {
    calls.push([from, to]);
    return Promise.resolve({ data: rows.slice(from, to + 1), error: null });
  };

describe("fetchAll", () => {
  it("devolve tudo de uma tabela pequena em uma só consulta", async () => {
    const calls: [number, number][] = [];
    const r = await fetchAll(pager(table(10), calls));
    expect(r.data).toHaveLength(10);
    expect(calls).toHaveLength(1);
  });

  it("junta várias páginas e não perde linhas além de 1000", async () => {
    const calls: [number, number][] = [];
    const r = await fetchAll(pager(table(1119), calls));
    expect(r.data).toHaveLength(1119);
    expect(r.data?.[1118]).toBe(1118);
    expect(calls).toHaveLength(3);
  });

  it("com um número exato de páginas, confirma com uma página vazia", async () => {
    const r = await fetchAll(pager(table(PAGE_SIZE * 2)));
    expect(r.data).toHaveLength(PAGE_SIZE * 2);
  });

  it("trata resposta que não é lista como vazia, sem quebrar", async () => {
    const r = await fetchAll(() =>
      Promise.resolve({ data: {} as never, error: null }),
    );
    expect(r.data).toEqual([]);
  });

  it("repassa o erro e para", async () => {
    let n = 0;
    const r = await fetchAll(() => {
      n++;
      return Promise.resolve({ data: null, error: { message: "falhou" } });
    });
    expect(r.error?.message).toBe("falhou");
    expect(n).toBe(1);
  });
});
