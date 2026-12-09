"use client";

import Link from "next/link";
import { usePageTitle } from "@/lib/use-page-title";
import { questForPosition, questProgress } from "@/lib/story";
import { buildTrail, type NodeStatus } from "@/lib/trail";
import { themeForPosition } from "@/lib/world-theme";
import { CatalogGate } from "./CatalogProvider";
import Mascot, { type MascotMood } from "./Mascot";
import ModeSwitch from "./ModeSwitch";
import WorldScene from "./WorldScene";
import { useStudent } from "./useStudent";
import { BackLink, Pill, ProgressBar } from "./ui";

const ROW = 132; // altura de cada lição na trilha (px)
const W = 360; // largura do desenho da trilha

function Stars({ n }: { n: number }) {
  return (
    <span
      role="img"
      aria-label={`${n} de 3 estrelas`}
      className="text-sm tracking-tight"
    >
      {[1, 2, 3].map((i) => (
        <span key={i} aria-hidden className={i <= n ? "text-amber-400" : "text-zinc-300 dark:text-zinc-700"}>
          ★
        </span>
      ))}
    </span>
  );
}

function Content({ id }: { id: string }) {
  const s = useStudent();
  const w = s.worlds.find((x) => x.world.id === id);
  usePageTitle(w?.world.title ?? "Mundo");
  if (!w) {
    return (
      <div className="space-y-3">
        <p>Mundo não encontrado.</p>
        <BackLink href="/mundos">Voltar aos mundos</BackLink>
      </div>
    );
  }
  const theme = themeForPosition(w.world.position);
  const trail = buildTrail(w.lessons, s.states, s.isLocked);
  const current = trail.find((n) => n.status === "atual");
  const currentLesson = w.lessons.find((l) => l.id === current?.id);
  const finished = w.lessons.length > 0 && !current;
  const mood: MascotMood = finished ? "comemorando" : current ? "feliz" : "pensando";
  const height = trail.length * ROW;
  const cx = (pct: number) => (pct / 100) * W;
  const cy = (i: number) => i * ROW + 54;
  let path = "";
  trail.forEach((n, i) => {
    path +=
      i === 0
        ? `M ${cx(n.x)} ${cy(0)}`
        : ` C ${cx(trail[i - 1].x)} ${cy(i - 1) + ROW / 2}, ${cx(n.x)} ${cy(i) - ROW / 2}, ${cx(n.x)} ${cy(i)}`;
  });
  const reached = trail.filter((n) => n.status === "concluida").length;
  const quest = questForPosition(w.world.position);
  const qp = questProgress(w.lessons, (id) => s.states[id]?.complete ?? false);

  return (
    <div className="space-y-6">
      <BackLink href="/mundos">Todos os mundos</BackLink>
      <header className="overflow-hidden rounded-3xl border-2 bg-white shadow-sm dark:bg-zinc-900" style={{ borderColor: theme.accent }}>
        <div className="relative h-28 sm:h-36">
          <WorldScene position={w.world.position} className="h-full w-full" />
          <span className="absolute bottom-2 right-3 rounded-full bg-black/45 px-2.5 py-0.5 text-xs text-white">
            {theme.place}
          </span>
        </div>
        <div className="flex items-center gap-4 p-4">
          <div className="min-w-0 flex-1">
            <h1 className="text-2xl font-bold tracking-tight">{w.world.title}</h1>
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">{w.world.objective}</p>
            <div className="mt-3 max-w-xs">
              <ProgressBar
                value={w.total ? w.done / w.total : 0}
                label={`Progresso em ${w.world.title}`}
              />
              <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">
                {w.done}/{w.total} exercícios · {reached}/{w.lessons.length} lições concluídas
              </p>
            </div>
          </div>
          <Mascot mood={mood} size={84} className="shrink-0" />
        </div>
      </header>
      <section
        aria-labelledby="missao-do-mundo"
        className="rounded-2xl border-2 p-4"
        style={{ borderColor: `${theme.accent}66`, backgroundColor: `${theme.accent}12` }}
      >
        <h2 id="missao-do-mundo" className="font-bold">
          <span aria-hidden>🎯 </span>Missão: {quest.title}
        </h2>
        <p className="mt-1 text-sm">{quest.premise}</p>
        {qp.total > 0 && (
          <>
            <ul
              aria-label={`${qp.got} de ${qp.total} ${quest.pieces}`}
              className="mt-3 flex flex-wrap gap-1.5"
            >
              {qp.pieces.map((got, i) => (
                <li
                  key={i}
                  aria-hidden
                  className={`flex h-7 w-7 items-center justify-center rounded-lg border-b-4 text-sm font-bold ${
                    got
                      ? "border-amber-600 bg-amber-400 text-white"
                      : "border-zinc-300 bg-zinc-100 text-zinc-400 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-600"
                  }`}
                >
                  {got ? "★" : i + 1}
                </li>
              ))}
            </ul>
            <p className="mt-1.5 text-xs text-zinc-700 dark:text-zinc-300">
              {qp.got}/{qp.total} {quest.pieces}
            </p>
          </>
        )}
        {qp.finished && (
          <p className="mt-3 rounded-xl bg-emerald-100 p-3 text-sm font-medium text-emerald-950 dark:bg-emerald-950 dark:text-emerald-100">
            <strong>Bit:</strong> {quest.victory}
          </p>
        )}
        {!qp.finished && currentLesson && (
          <p className="mt-3 text-sm">
            <strong>Bit:</strong> sua próxima parada é{" "}
            <strong>{currentLesson.title}</strong>. Vamos lá!
          </p>
        )}
      </section>
      <ModeSwitch />
      {w.lessons.length === 0 ? (
        <p className="text-zinc-600 dark:text-zinc-400">
          Este mundo ainda não tem lições publicadas.
        </p>
      ) : (
        <div className="mx-auto" style={{ maxWidth: W }}>
          <ol className="relative" style={{ height }}>
            <svg
              aria-hidden
              focusable="false"
              viewBox={`0 0 ${W} ${height}`}
              className="pointer-events-none absolute inset-0 h-full w-full"
              preserveAspectRatio="none"
            >
              <path d={path} fill="none" strokeWidth="10" strokeLinecap="round" className="stroke-zinc-200 dark:stroke-zinc-800" />
              <path d={path} fill="none" strokeWidth="4" strokeLinecap="round" strokeDasharray="2 12" className="stroke-zinc-400 dark:stroke-zinc-600" />
            </svg>
            {w.lessons.map((m, i) => {
              const n = trail[i];
              const st = s.states[m.id];
              const done = st?.done ?? 0;
              const total = st?.total ?? 0;
              return (
                <li
                  key={m.id}
                  className="absolute"
                  style={{ left: `${n.x}%`, top: i * ROW, width: 160, transform: "translateX(-50%)" }}
                >
                  <Link
                    href={`/licao/${m.id}`}
                    className="group flex flex-col items-center text-center focus-visible:rounded-2xl"
                  >
                    <Node status={n.status} accent={theme.accent} edge={theme.accentDark} index={i + 1} />
                    <span className="mt-1.5 block text-sm font-semibold leading-tight group-hover:underline">
                      {m.title}
                    </span>
                    {n.stars > 0 && <Stars n={n.stars} />}
                    <span className="mt-0.5 flex flex-wrap items-center justify-center gap-1 text-xs text-zinc-600 dark:text-zinc-400">
                      {n.status === "bloqueada" && (
                        <span role="img" aria-label="Bloqueada">🔒</span>
                      )}
                      {done}/{total} concluídos
                      {m.optional && <Pill>Complementar</Pill>}
                    </span>
                    {n.status === "atual" && (
                      <span className="sr-only">Lição atual</span>
                    )}
                  </Link>
                </li>
              );
            })}
          </ol>
        </div>
      )}
    </div>
  );
}

function Node({
  status,
  accent,
  edge,
  index,
}: {
  status: NodeStatus;
  accent: string;
  edge: string;
  index: number;
}) {
  const base =
    "relative flex h-[68px] w-[68px] items-center justify-center rounded-full border-b-[6px] text-2xl font-extrabold text-white shadow-lg transition group-hover:-translate-y-0.5";
  if (status === "bloqueada")
    return (
      <span aria-hidden className={`${base} border-zinc-500 bg-zinc-400 dark:border-zinc-700 dark:bg-zinc-600`}>
        🔒
      </span>
    );
  if (status === "concluida")
    return (
      <span aria-hidden className={`${base} border-amber-600 bg-amber-400`}>
        <span className="text-white drop-shadow">✓</span>
      </span>
    );
  if (status === "atual")
    return (
      <span className="relative">
        <span
          aria-hidden
          className={`${base} node-pulse`}
          style={{ backgroundColor: accent, borderColor: edge, ["--pulse" as string]: `${accent}99` }}
        >
          ▶
        </span>
        <span
          aria-hidden
          className="absolute -top-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-white px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wide shadow"
          style={{ color: edge }}
        >
          Começar
        </span>
      </span>
    );
  return (
    <span aria-hidden className={base} style={{ backgroundColor: accent, borderColor: edge }}>
      {index}
    </span>
  );
}

export default function WorldDetail({ id }: { id: string }) {
  return (
    <CatalogGate>
      <Content id={id} />
    </CatalogGate>
  );
}
