"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "./AuthProvider";
import Mascot from "./Mascot";
import ThemeToggle from "./ThemeToggle";
import { useStreak } from "@/lib/activity-store";
import { useBadgeContext, useTotalXp } from "./useBadgeContext";
import { earnedBadges, levelInfo } from "@/lib/gamification";

const NAV = [
  { href: "/", label: "Início" },
  { href: "/mundos", label: "Mundos" },
  { href: "/atividades", label: "Minhas atividades", onlyStudent: true },
  { href: "/conquistas", label: "Conquistas" },
  { href: "/progresso", label: "Meu progresso" },
  { href: "/ranking", label: "Ranking" },
  { href: "/perfil", label: "Perfil" },
  { href: "/professor", label: "Professor", onlyProfessor: true },
];

/** Telas que pertencem a cada item do menu (o exercício e a lição fazem parte de "Mundos"). */
function isActive(href: string, pathname: string) {
  if (href === "/") return pathname === "/";
  if (href === "/mundos")
    return (
      pathname.startsWith("/mundos") ||
      pathname.startsWith("/licao") ||
      pathname.startsWith("/exercicio")
    );
  return pathname.startsWith(href);
}

export default function Header() {
  const pathname = usePathname();
  const { profile, signOut } = useAuth();
  const badgeCtx = useBadgeContext();
  const streak = useStreak();
  const xp = useTotalXp();
  const { level, next, progress: pct } = levelInfo(xp);

  return (
    <header className="sticky top-0 z-30 border-b-2 border-zinc-200 bg-white/90 backdrop-blur dark:border-zinc-800 dark:bg-zinc-950/90">
      <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 py-3">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
          <Link
            href="/"
            className="flex items-center gap-2 whitespace-nowrap font-semibold tracking-tight"
          >
            <span
              aria-hidden
              className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-100 dark:bg-sky-950"
            >
              <Mascot size={28} className="!animate-none" />
            </span>
            <span className="text-lg font-extrabold tracking-tight">
              Lógica <span className="text-emerald-700 dark:text-emerald-400">Gamificada</span>
            </span>
          </Link>
          {profile && (
            <nav aria-label="Principal" className="flex flex-wrap gap-1 text-sm">
              {NAV.filter(
                (n) =>
                  (!n.onlyProfessor || profile.role === "professor") &&
                  (!n.onlyStudent || profile.role === "aluno"),
              ).map((n) => {
                const active = isActive(n.href, pathname);
                return (
                  <Link
                    key={n.href}
                    href={n.href}
                    aria-current={active ? "page" : undefined}
                    className={`rounded-xl px-3 py-1.5 ${
                      active
                        ? "bg-emerald-100 font-semibold text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200"
                        : "text-zinc-600 hover:bg-zinc-100 hover:text-foreground dark:text-zinc-400 dark:hover:bg-zinc-800"
                    }`}
                  >
                    {n.label}
                  </Link>
                );
              })}
            </nav>
          )}
        </div>
        {!profile && <ThemeToggle />}
        {profile && (
          <div className="flex flex-wrap items-center gap-3 text-sm">
            <ThemeToggle />
            {streak.available && (
              <span
                title={
                  streak.current > 0
                    ? `${streak.current} ${streak.current === 1 ? "dia seguido" : "dias seguidos"}${streak.activeToday ? "" : " — pratique hoje para manter"}`
                    : "Pratique hoje para começar uma sequência"
                }
                aria-label={`Sequência: ${streak.current} ${streak.current === 1 ? "dia" : "dias"}`}
                className={`rounded-full px-2.5 py-1 font-semibold ${streak.current > 0 ? "bg-orange-100 text-orange-900 dark:bg-orange-950 dark:text-orange-200" : "bg-zinc-100 grayscale dark:bg-zinc-800"}`}
              >
                🔥 {streak.current}
              </span>
            )}
            <span
              title="Medalhas conquistadas"
              className="rounded-full bg-amber-100 px-2.5 py-1 font-semibold text-amber-900 dark:bg-amber-950 dark:text-amber-200"
            >
              🏅 {earnedBadges(badgeCtx).length}
            </span>
            <div className="w-32">
              <div className="flex justify-between text-xs">
                <span className="font-medium">Nível {level}</span>
                <span>
                  {xp}/{next} XP
                </span>
              </div>
              <div className="mt-1 h-2 rounded-full bg-zinc-200 dark:bg-zinc-800">
                <div
                  className="h-2 rounded-full bg-emerald-600"
                  style={{ width: `${Math.round(pct * 100)}%` }}
                />
              </div>
            </div>
            <button
              onClick={() => void signOut()}
              className="rounded-lg px-2 py-1 text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800"
            >
              Sair
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
