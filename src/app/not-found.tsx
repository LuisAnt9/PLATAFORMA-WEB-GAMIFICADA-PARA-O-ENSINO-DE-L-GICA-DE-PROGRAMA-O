import Link from "next/link";
import Mascot from "@/components/Mascot";
import { primaryButton, secondaryButton } from "@/components/ui";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-4 py-10 text-center">
      <Mascot mood="pensando" size={120} />
      <h1 className="text-2xl font-bold tracking-tight">
        Página não encontrada
      </h1>
      <p className="text-zinc-600 dark:text-zinc-400">
        O Bit procurou, mas esse endereço não existe (ou mudou de lugar).
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        <Link href="/" className={primaryButton}>
          Ir para o início
        </Link>
        <Link href="/ajuda" className={secondaryButton}>
          Ajuda
        </Link>
      </div>
    </div>
  );
}
