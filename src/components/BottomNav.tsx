"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV, isActive } from "@/lib/nav";
import { useAuth } from "./AuthProvider";

/** Menu fixo na base da tela, só no celular (no computador o menu fica no cabeçalho). */
export default function BottomNav() {
  const pathname = usePathname();
  const { profile } = useAuth();
  if (!profile) return null;
  const items = NAV.filter(
    (n) =>
      (!n.onlyProfessor || profile.role === "professor") &&
      (!n.onlyStudent || profile.role === "aluno"),
  );
  return (
    <nav
      aria-label="Menu do celular"
      className="fixed inset-x-0 bottom-0 z-30 border-t-2 border-zinc-200 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur sm:hidden dark:border-zinc-800 dark:bg-zinc-950/95"
    >
      <ul className="flex overflow-x-auto px-1">
        {items.map((n) => {
          const active = isActive(n.href, pathname);
          return (
            <li key={n.href} className="min-w-[4.5rem] flex-1">
              <Link
                href={n.href}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-14 flex-col items-center justify-center gap-0.5 rounded-xl px-1 py-1.5 text-[11px] leading-tight ${
                  active
                    ? "bg-emerald-100 font-semibold text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200"
                    : "text-zinc-600 dark:text-zinc-400"
                }`}
              >
                <span aria-hidden className="text-xl leading-none">
                  {n.icon}
                </span>
                <span className="text-center">
                  {n.label === "Minhas atividades"
                    ? "Atividades"
                    : n.label === "Meu progresso"
                      ? "Progresso"
                      : n.label}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
