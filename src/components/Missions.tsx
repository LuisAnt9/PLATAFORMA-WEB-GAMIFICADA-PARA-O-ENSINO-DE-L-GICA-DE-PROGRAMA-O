"use client";

import { useGamification, type Mission } from "@/lib/gamification-store";
import Mascot from "./Mascot";

const ICON: Record<string, string> = {
  "resolver-2": "🎯",
  "conceito-com-dificuldade": "🧗",
};

/** Barra em segmentos: cada passo da missão é um bloco, como as barras de vida dos jogos. */
function Segments({ done, total, label }: { done: number; total: number; label: string }) {
  const n = Math.max(1, Math.min(total, 10));
  const filled = total > 10 ? Math.round((done / total) * n) : Math.min(done, n);
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round((total ? Math.min(done, total) / total : 0) * 100)}
      className="flex gap-1"
    >
      {Array.from({ length: n }, (_, i) => (
        <span
          key={i}
          className={`h-3 flex-1 rounded-full ${
            i < filled
              ? "bg-gradient-to-r from-amber-400 to-orange-400"
              : "bg-zinc-200 dark:bg-zinc-800"
          }`}
        />
      ))}
    </div>
  );
}

function MissionCard({ m }: { m: Mission }) {
  const pct = m.target ? Math.min(m.progress, m.target) / m.target : 0;
  return (
    <li
      className={`relative overflow-hidden rounded-2xl border-2 p-4 ${
        m.claimed
          ? "border-amber-300 bg-gradient-to-br from-amber-50 to-orange-50 dark:border-amber-700 dark:from-amber-950 dark:to-orange-950"
          : "border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900"
      }`}
    >
      <div className="flex items-start gap-3">
        <span
          aria-hidden
          className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border-b-4 text-3xl ${
            m.claimed
              ? "border-amber-500 bg-amber-300"
              : "border-sky-600 bg-sky-400"
          }`}
        >
          {m.claimed ? "🏆" : (ICON[m.id] ?? "⭐")}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="font-semibold">{m.title}</div>
            <span
              className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold ${
                m.claimed
                  ? "bg-emerald-600 text-white"
                  : "bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200"
              }`}
            >
              {m.claimed ? (
                "Cumprida"
              ) : (
                <>
                  <span aria-hidden>⚡</span>+{m.xp} XP
                </>
              )}
            </span>
          </div>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            {m.description}
          </p>
        </div>
      </div>
      <div className="mt-3">
        <Segments
          done={m.progress}
          total={m.target}
          label={`Progresso na missão ${m.title}`}
        />
        <p className="mt-1.5 text-xs text-zinc-600 dark:text-zinc-400">
          {m.progress}/{m.target}
          {m.claimed
            ? ` · +${m.xp} XP recebidos`
            : pct > 0
              ? " · continue assim!"
              : ""}
        </p>
      </div>
    </li>
  );
}

/** Missões do dia. O progresso e o XP são calculados pelo banco; aqui só se mostra o estado. */
export default function Missions() {
  const g = useGamification();
  if (!g.available || g.missions.length === 0) return null;
  const done = g.missions.filter((m) => m.claimed).length;
  const all = done === g.missions.length;
  return (
    <section aria-labelledby="missoes">
      <div className="mb-3 flex items-center gap-3">
        <Mascot mood={all ? "comemorando" : "feliz"} size={52} className="shrink-0" />
        <div className="min-w-0 flex-1">
          <h2 id="missoes" className="text-lg font-bold">
            Missões de hoje
          </h2>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            Cada missão rende XP uma vez por dia. As missões renovam todo dia.
          </p>
        </div>
        <span className="shrink-0 rounded-full bg-amber-100 px-3 py-1 text-sm font-bold text-amber-900 dark:bg-amber-950 dark:text-amber-200">
          <span aria-hidden>🏆 </span>
          {done}/{g.missions.length}
          <span className="sr-only"> missões cumpridas hoje</span>
        </span>
      </div>
      <ul className="grid gap-3 sm:grid-cols-2">
        {g.missions.map((m) => (
          <MissionCard key={m.id} m={m} />
        ))}
      </ul>
    </section>
  );
}
