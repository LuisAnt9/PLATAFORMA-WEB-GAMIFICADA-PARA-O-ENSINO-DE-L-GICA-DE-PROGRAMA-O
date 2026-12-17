import { describe, expect, it } from "vitest";
import { csvCell, csvFile, toCsv } from "./csv";

describe("csv", () => {
  it("separa por ; e usa CRLF", () => {
    expect(toCsv(["a", "b"], [[1, "x"]])).toBe("a;b\r\n1;x\r\n");
  });
  it("coloca entre aspas o que tem ; aspas ou quebra de linha, dobrando as aspas", () => {
    expect(csvCell('diz "oi"; tchau')).toBe('"diz ""oi""; tchau"');
    expect(csvCell("linha1\nlinha2")).toBe('"linha1\nlinha2"');
  });
  it("escreve booleanos em português e vazio para nulo", () => {
    expect(csvCell(true)).toBe("sim");
    expect(csvCell(false)).toBe("não");
    expect(csvCell(null)).toBe("");
    expect(csvCell(undefined)).toBe("");
    expect(csvCell(0)).toBe("0");
  });
  it("neutraliza fórmulas do Excel vindas de respostas de alunos", () => {
    expect(csvCell("=1+1")).toBe("'=1+1");
    expect(csvCell("+cmd")).toBe("'+cmd");
    expect(csvCell("-2")).toBe("'-2");
    expect(csvCell("@x")).toBe("'@x");
    expect(csvCell("ok = 1")).toBe("ok = 1");
  });
  it("o arquivo começa com BOM para o Excel reconhecer acentos", () => {
    expect(csvFile("a").charCodeAt(0)).toBe(0xfeff);
  });
});
