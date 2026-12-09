import { describe, expect, it } from "vitest";
import { QUESTS, pieceNumber, questForPosition, questProgress } from "./story";

const lessons = [{ id: "a" }, { id: "b", optional: true }, { id: "c" }, { id: "d" }];

describe("questProgress", () => {
  it("conta só as lições obrigatórias", () => {
    const q = questProgress(lessons, (id) => id === "a" || id === "b");
    expect(q).toEqual({ pieces: [true, false, false], got: 1, total: 3, finished: false });
  });
  it("conclui quando todas as obrigatórias liberaram a seguinte", () => {
    expect(questProgress(lessons, (id) => id !== "b").finished).toBe(true);
  });
  it("mundo sem lições nunca está concluído", () => {
    expect(questProgress([], () => true).finished).toBe(false);
  });
});

describe("pieceNumber", () => {
  it("numera as obrigatórias e ignora as complementares", () => {
    expect(pieceNumber(lessons, "a")).toBe(1);
    expect(pieceNumber(lessons, "b")).toBeNull();
    expect(pieceNumber(lessons, "c")).toBe(2);
    expect(pieceNumber(lessons, "d")).toBe(3);
    expect(pieceNumber(lessons, "x")).toBeNull();
  });
});

describe("questForPosition", () => {
  it("cada um dos 7 mundos tem a sua missão e repete depois", () => {
    expect(QUESTS).toHaveLength(7);
    expect(questForPosition(1)).toBe(QUESTS[0]);
    expect(questForPosition(7)).toBe(QUESTS[6]);
    expect(questForPosition(8)).toBe(QUESTS[0]);
    expect(questForPosition(Number.NaN)).toBe(QUESTS[0]);
  });
});
