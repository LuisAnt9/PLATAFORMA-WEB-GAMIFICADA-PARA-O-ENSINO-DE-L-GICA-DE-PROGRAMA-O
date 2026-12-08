import { describe, expect, it } from "vitest";
import { buildTrail, starsOf, trailX } from "./trail";
import { themeForPosition, THEMES } from "./world-theme";
import type { ModuleState } from "./learning";

const st = (done: number, total: number, unlocked = true): ModuleState => ({
  total,
  done,
  needed: Math.ceil(total * 0.7),
  unlocked,
  complete: done >= Math.ceil(total * 0.7),
  blockedBy: null,
});

describe("starsOf", () => {
  it("sem o mínimo de 70% não há estrela", () => {
    expect(starsOf(6, 10, 7)).toBe(0);
    expect(starsOf(0, 0, 0)).toBe(0);
  });
  it("1 estrela ao liberar, 2 com 90% e 3 com tudo", () => {
    expect(starsOf(7, 10, 7)).toBe(1);
    expect(starsOf(9, 10, 7)).toBe(2);
    expect(starsOf(10, 10, 7)).toBe(3);
  });
});

describe("trailX", () => {
  it("vai e volta e repete", () => {
    expect([0, 1, 2, 3, 4].map(trailX)).toEqual([50, 72, 50, 28, 50]);
    expect(trailX(-1)).toBe(28);
  });
});

describe("buildTrail", () => {
  const lessons = [{ id: "a" }, { id: "b" }, { id: "c", optional: true }, { id: "d" }];

  it("a primeira lição não concluída e liberada é a atual; as seguintes ficam bloqueadas", () => {
    const states = { a: st(10, 10), b: st(2, 10), c: st(0, 4, false), d: st(0, 4, false) };
    const locked = (id: string) => id === "d" || id === "c";
    const t = buildTrail(lessons, states, locked);
    expect(t.map((n) => n.status)).toEqual(["concluida", "atual", "bloqueada", "bloqueada"]);
    expect(t[0].stars).toBe(3);
    expect(t[1].stars).toBe(0);
  });

  it("lição complementar nunca é a atual", () => {
    const states = { a: st(10, 10), b: st(10, 10), c: st(0, 4), d: st(0, 4) };
    const t = buildTrail(lessons, states, () => false);
    expect(t.map((n) => n.status)).toEqual(["concluida", "concluida", "disponivel", "atual"]);
  });

  it("mundo todo concluído não tem lição atual", () => {
    const states = { a: st(10, 10), b: st(8, 10), c: st(4, 4), d: st(4, 4) };
    const t = buildTrail(lessons, states, () => false);
    expect(t.some((n) => n.status === "atual")).toBe(false);
  });

  it("no modo prática (nada bloqueado) a atual continua sendo a primeira não concluída", () => {
    const states = { a: st(1, 10), b: st(0, 10), c: st(0, 4), d: st(0, 4) };
    const t = buildTrail(lessons, states, () => false);
    expect(t[0].status).toBe("atual");
    expect(t[1].status).toBe("disponivel");
  });
});

describe("themeForPosition", () => {
  it("usa um tema por mundo e repete depois do último", () => {
    expect(themeForPosition(1)).toBe(THEMES[0]);
    expect(themeForPosition(7)).toBe(THEMES[6]);
    expect(themeForPosition(8)).toBe(THEMES[0]);
  });
  it("posições inválidas usam o primeiro tema", () => {
    expect(themeForPosition(0)).toBe(THEMES[0]);
    expect(themeForPosition(Number.NaN)).toBe(THEMES[0]);
  });
});
