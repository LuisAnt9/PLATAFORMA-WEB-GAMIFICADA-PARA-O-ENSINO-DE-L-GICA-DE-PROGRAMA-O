import { describe, expect, it } from "vitest";
import { buildBank, distractorsFor, targetSlot, usedChips } from "./word-bank";

const view = (...answers: string[][]) => ({
  template: answers.map((_, i) => `{{${i + 1}}}`).join(" "),
  blanks: answers.map((a) => ({ answers: a })),
});

describe("distractorsFor", () => {
  it("sugere palavras do mesmo grupo e nunca uma resposta aceita", () => {
    const d = distractorsFor(view(["if"], ["else"]));
    expect(d.length).toBeGreaterThanOrEqual(2);
    expect(d).not.toContain("if");
    expect(d).not.toContain("else");
  });
  it("não sugere resposta alternativa aceita", () => {
    const d = distractorsFor(view(["===", "=="]));
    expect(d).not.toContain("==");
  });
  it("usa as alternativas do professor primeiro", () => {
    expect(distractorsFor(view(["x"]), ["foo", "bar"])).toEqual(["foo", "bar"]);
  });
  it("números ganham vizinhos", () => {
    expect(distractorsFor(view(["10"]))).toEqual(["11", "9"]);
  });
});

describe("buildBank", () => {
  it("tem uma peça para cada lacuna mais as alternativas, de forma estável", () => {
    const v = view(["if"], ["else"]);
    const a = buildBank(v, "ex1")!;
    const b = buildBank(v, "ex1")!;
    expect(a).toEqual(b);
    expect(a.map((c) => c.text)).toEqual(expect.arrayContaining(["if", "else"]));
    expect(a.length).toBeGreaterThanOrEqual(4);
    expect(new Set(a.map((c) => c.id)).size).toBe(a.length);
  });
  it("resposta repetida vira duas peças diferentes", () => {
    const bank = buildBank(view(["i"], ["i"]), "x")!;
    expect(bank.filter((c) => c.text === "i")).toHaveLength(2);
  });
  it("respostas longas ou de várias linhas não viram peça", () => {
    expect(buildBank(view(["a".repeat(40)]), "x")).toBeNull();
    expect(buildBank(view(["a\nb"]), "x")).toBeNull();
  });
});

describe("usedChips e targetSlot", () => {
  const bank = buildBank(view(["i"], ["i"]), "x")!;
  it("conta peças iguais pelo número de lacunas preenchidas", () => {
    expect(usedChips(bank, ["i", ""]).size).toBe(1);
    expect(usedChips(bank, ["i", "i"]).size).toBe(2);
    expect(usedChips(bank, ["", ""]).size).toBe(0);
  });
  it("a peça vai para a lacuna escolhida ou para a primeira vazia", () => {
    expect(targetSlot(["a", ""], 2, null)).toBe(1);
    expect(targetSlot(["a", "b"], 2, null)).toBeNull();
    expect(targetSlot(["a", "b"], 2, 0)).toBe(0);
    expect(targetSlot([], 2, 5)).toBe(0);
  });
});
