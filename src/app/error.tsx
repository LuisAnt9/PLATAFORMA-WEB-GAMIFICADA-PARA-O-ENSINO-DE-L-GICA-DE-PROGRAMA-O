"use client";

import Link from "next/link";
import { useEffect } from "react";
import Mascot from "@/components/Mascot";
import { primaryButton, secondaryButton } from "@/components/ui";

export default function ErrorPage({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <div
      role="alert"
      className="mx-auto flex max-w-md flex-col items-center gap-4 py-10 text-center"
    >
      <Mascot mood="triste" size={120} />
      <h1 className="text-2xl font-bold tracking-tight">Algo deu errado</h1>
      <p className="text-zinc-600 dark:text-zinc-400">
        Não foi possível carregar esta tela. Seu progresso salvo não foi
        perdido. Tente de novo; se continuar, volte ao início.
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        <button type="button" onClick={() => retry()} className={primaryButton}>
          Tentar de novo
        </button>
        <Link href="/" className={secondaryButton}>
          Ir para o início
        </Link>
      </div>
    </div>
  );
}
