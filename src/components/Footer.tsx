import Link from "next/link";

export default function Footer() {
  return (
    <footer className="border-t border-zinc-200 px-4 py-5 pb-24 text-center text-xs text-zinc-600 sm:pb-5 dark:border-zinc-800 dark:text-zinc-400">
      <p>
        Lógica Gamificada · projeto de TCC do IFPI, Campus Picos ·{" "}
        <Link href="/ajuda" className="underline">
          Ajuda
        </Link>{" "}
        ·{" "}
        <Link href="/privacidade" className="underline">
          Privacidade
        </Link>
      </p>
    </footer>
  );
}
