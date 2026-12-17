"use client";

import { useState } from "react";
import { attemptsCsv, progressCsv } from "@/lib/class-export";
import type { ClassData } from "@/lib/class-stats";
import { loadClassAttempts } from "@/lib/classes";
import { csvFile } from "@/lib/csv";
import { downloadFile } from "@/lib/privacy";
import { useCatalog } from "./CatalogProvider";
import { secondaryButton } from "./ui";

const slug = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-zA-Z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .toLowerCase() || "turma";

/** Exporta o progresso e as tentativas da turma em CSV (para a análise do TCC e como cópia de segurança). */
export default function ClassExport({
  className,
  data,
}: {
  className: string;
  data: ClassData;
}) {
  const { catalog } = useCatalog();
  const [anonymize, setAnonymize] = useState(true);
  const [busy, setBusy] = useState<"progresso" | "tentativas" | null>(null);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  async function run(kind: "progresso" | "tentativas") {
    setBusy(kind);
    setMsg(null);
    try {
      const day = new Date().toISOString().slice(0, 10);
      const file = `${slug(className)}-${kind}-${day}.csv`;
      let csv: string;
      let rows: number;
      if (kind === "progresso") {
        csv = progressCsv(data.members, data.progress, catalog, { anonymize });
        rows = data.progress.length;
      } else {
        const attempts = await loadClassAttempts(data.members.map((m) => m.id));
        csv = attemptsCsv(data.members, attempts, catalog, { anonymize });
        rows = attempts.length;
      }
      downloadFile(file, csvFile(csv), "text/csv;charset=utf-8");
      setMsg({
        ok: true,
        text: `${file} baixado (${rows} ${rows === 1 ? "linha" : "linhas"}).`,
      });
    } catch (e) {
      setMsg({
        ok: false,
        text:
          e instanceof Error && e.message
            ? e.message
            : "Não foi possível exportar agora. Tente de novo.",
      });
    } finally {
      setBusy(null);
    }
  }

  return (
    <section aria-labelledby="exportar" className="mt-8 space-y-3">
      <h3 id="exportar" className="text-base font-semibold">
        Exportar dados da turma
      </h3>
      <p className="max-w-prose text-sm text-zinc-600 dark:text-zinc-400">
        Baixe planilhas (CSV, abrem no Excel) para analisar os resultados ou
        guardar uma cópia de segurança. Faça isso de tempos em tempos, por
        exemplo uma vez por semana.
      </p>
      <label className="flex items-start gap-3 text-sm">
        <input
          type="checkbox"
          checked={anonymize}
          onChange={(e) => setAnonymize(e.target.checked)}
          className="mt-0.5 h-5 w-5"
        />
        <span>
          <span className="font-medium">Anonimizar alunos</span>
          <span className="block text-zinc-600 dark:text-zinc-400">
            Troca nome e identificador por um código (A01, A02...). As respostas
            digitadas pelos alunos continuam no arquivo e podem conter nomes.
          </span>
        </span>
      </label>
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => void run("progresso")}
          disabled={busy !== null}
          className={`${secondaryButton} disabled:opacity-50`}
        >
          {busy === "progresso" ? "Gerando..." : "Baixar progresso (CSV)"}
        </button>
        <button
          type="button"
          onClick={() => void run("tentativas")}
          disabled={busy !== null}
          className={`${secondaryButton} disabled:opacity-50`}
        >
          {busy === "tentativas" ? "Gerando..." : "Baixar tentativas (CSV)"}
        </button>
      </div>
      {msg && (
        <p
          role={msg.ok ? "status" : "alert"}
          className={`text-sm ${msg.ok ? "text-emerald-700 dark:text-emerald-400" : "text-red-700 dark:text-red-300"}`}
        >
          {msg.text}
        </p>
      )}
    </section>
  );
}
