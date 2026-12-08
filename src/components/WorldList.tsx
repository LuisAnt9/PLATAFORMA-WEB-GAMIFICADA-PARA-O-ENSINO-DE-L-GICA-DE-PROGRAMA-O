"use client";

import Link from "next/link";
import { usePageTitle } from "@/lib/use-page-title";
import { WORLD_STATUS_LABEL, type WorldStatus } from "@/lib/student";
import { themeForPosition } from "@/lib/world-theme";
import { CatalogGate } from "./CatalogProvider";
import Mascot from "./Mascot";
import ModeSwitch from "./ModeSwitch";
import WorldScene from "./WorldScene";
import { useStudent } from "./useStudent";
import { Pill, ProgressBar } from "./ui";

export const STATUS_ICON: Record<WorldStatus, string> = {
  "em-breve": "⏳",
  bloqueado: "🔒",
  "nao-iniciado": "▶",
  "em-andamento": "📖",
  concluido: "✅",
};

function Content() {
  usePageTitle("Mundos");
  const { worlds } = useStudent();
  const firstOpen = worlds.findIndex(
    (w) => w.status === "nao-iniciado" || w.status === "em-andamento",
  );
  return (
    <div className="space-y-6">
      <header className="flex items-center gap-4">
        <Mascot
          mood={firstOpen >= 0 ? "feliz" : worlds.length > 0 ? "comemorando" : "dormindo"}
          size={72}
          className="hidden sm:block"
        />
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Mundos</h1>
          <p className="mt-1 text-zinc-600 dark:text-zinc-400">
            Cada mundo reúne lições sobre um assunto da lógica de programação.
            Conclua um para seguir ao próximo.
          </p>
        </div>
      </header>
      <ModeSwitch />
      <ol className="relative space-y-6">
        {worlds.map((w, i) => {
          const soon = w.status === "em-breve";
          const locked = w.status === "bloqueado";
          const theme = themeForPosition(w.world.position || i + 1);
          const current = i === firstOpen;
          const body = (
            <>
              <div className="relative h-28 overflow-hidden sm:h-32">
                <WorldScene
                  position={w.world.position || i + 1}
                  className={`h-full w-full ${soon || locked ? "grayscale" : ""}`}
                />
                {(soon || locked) && (
                  <div className="absolute inset-0 bg-zinc-900/35" aria-hidden />
                )}
                <span
                  aria-hidden
                  className="absolute left-4 top-3 flex h-11 w-11 items-center justify-center rounded-2xl border-b-4 text-lg font-extrabold text-white shadow-md"
                  style={{
                    backgroundColor: soon || locked ? "#71717a" : theme.accent,
                    borderColor: soon || locked ? "#3f3f46" : theme.accentDark,
                  }}
                >
                  {soon || locked ? "🔒" : i + 1}
                </span>
                {current && (
                  <span className="absolute right-3 top-3 rounded-full bg-white px-3 py-1 text-xs font-bold uppercase tracking-wide text-emerald-800 shadow">
                    Você está aqui
                  </span>
                )}
                <span className="absolute bottom-2 right-3 rounded-full bg-black/45 px-2.5 py-0.5 text-xs text-white">
                  {theme.place}
                </span>
              </div>
              <div className="p-4">
                <h2 className="text-lg font-semibold">{w.world.title}</h2>
                <p className="mt-0.5 text-sm text-zinc-600 dark:text-zinc-400">
                  {w.world.objective}
                </p>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-sm">
                  <Pill tone={w.status === "concluido" ? "green" : "neutral"}>
                    <span aria-hidden>{STATUS_ICON[w.status]} </span>
                    {WORLD_STATUS_LABEL[w.status]}
                  </Pill>
                  {!soon && (
                    <span className="text-zinc-600 dark:text-zinc-400">
                      {w.lessons.length}{" "}
                      {w.lessons.length === 1 ? "lição" : "lições"} · {w.done}/
                      {w.total} exercícios
                    </span>
                  )}
                </div>
                {!soon && (
                  <div className="mt-2">
                    <ProgressBar
                      value={w.total ? w.done / w.total : 0}
                      label={`Progresso em ${w.world.title}`}
                    />
                  </div>
                )}
              </div>
            </>
          );
          const shell =
            "block overflow-hidden rounded-3xl border-2 bg-white shadow-sm dark:bg-zinc-900";
          return (
            <li key={w.world.id} className="relative">
              {i < worlds.length - 1 && (
                <span
                  aria-hidden
                  className="absolute left-1/2 top-full z-0 h-6 w-0 -translate-x-1/2 border-l-4 border-dotted border-zinc-300 dark:border-zinc-700"
                />
              )}
              {soon ? (
                <div className={`${shell} border-dashed border-zinc-300 dark:border-zinc-700`}>
                  {body}
                </div>
              ) : (
                <Link
                  href={`/mundos/${w.world.id}`}
                  className={`${shell} transition hover:-translate-y-0.5 hover:shadow-lg ${locked ? "border-dashed border-zinc-300 dark:border-zinc-700" : ""} ${current ? "ring-4 ring-emerald-400/50" : ""}`}
                  style={locked ? undefined : { borderColor: theme.accent }}
                >
                  {body}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}

export default function WorldList() {
  return (
    <CatalogGate>
      <Content />
    </CatalogGate>
  );
}
