export interface NavItem {
  href: string;
  label: string;
  icon: string;
  onlyStudent?: boolean;
  onlyProfessor?: boolean;
}

export const NAV: NavItem[] = [
  { href: "/", label: "Início", icon: "🏠" },
  { href: "/mundos", label: "Mundos", icon: "🗺️" },
  {
    href: "/atividades",
    label: "Minhas atividades",
    icon: "📝",
    onlyStudent: true,
  },
  { href: "/conquistas", label: "Conquistas", icon: "🏅" },
  { href: "/progresso", label: "Meu progresso", icon: "📈" },
  { href: "/ranking", label: "Ranking", icon: "🏆" },
  { href: "/perfil", label: "Perfil", icon: "👤" },
  { href: "/professor", label: "Professor", icon: "🎓", onlyProfessor: true },
];

/** Telas que pertencem a cada item do menu (o exercício e a lição fazem parte de "Mundos"). */
export function isActive(href: string, pathname: string) {
  if (href === "/") return pathname === "/";
  if (href === "/mundos")
    return (
      pathname.startsWith("/mundos") ||
      pathname.startsWith("/licao") ||
      pathname.startsWith("/exercicio")
    );
  return pathname.startsWith(href);
}
