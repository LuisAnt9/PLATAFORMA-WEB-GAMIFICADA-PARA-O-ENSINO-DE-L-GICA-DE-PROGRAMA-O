/**
 * CSV para o Excel em português: separador ";", quebra de linha CRLF e BOM no início do arquivo
 * (feito em `csvFile`). Células que o Excel interpretaria como fórmula (começam com = + - @) ganham
 * um apóstrofo na frente, para uma resposta de aluno como "=1+1" nunca ser executada.
 */
export function csvCell(v: unknown): string {
  if (v === null || v === undefined) return "";
  let s = typeof v === "boolean" ? (v ? "sim" : "não") : String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
  return /[";\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function toCsv(headers: string[], rows: unknown[][]): string {
  return (
    [headers, ...rows].map((r) => r.map(csvCell).join(";")).join("\r\n") +
    "\r\n"
  );
}

/** Conteúdo pronto para baixar: com BOM, para o Excel reconhecer os acentos (UTF-8). */
export const csvFile = (csv: string) => "﻿" + csv;
