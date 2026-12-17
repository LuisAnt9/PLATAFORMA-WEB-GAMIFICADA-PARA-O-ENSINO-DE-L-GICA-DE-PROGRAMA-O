"use client";

import { useState } from "react";
import { friendlyErrorText } from "@/lib/friendly-error";
import Mascot from "./Mascot";
import { primaryButton, secondaryButton } from "./ui";

/** Tela amigável para falha ao carregar dados (rede, servidor pausado...). */
export default function LoadError({
  message,
  onRetry,
  onSecondary,
  secondaryLabel,
}: {
  message: string;
  onRetry: () => void | Promise<void>;
  onSecondary?: () => void;
  secondaryLabel?: string;
}) {
  const { title, text } = friendlyErrorText(message);
  const [busy, setBusy] = useState(false);
  async function retry() {
    setBusy(true);
    try {
      await onRetry();
    } finally {
      setBusy(false);
    }
  }
  return (
    <div
      role="alert"
      className="mx-auto flex max-w-md flex-col items-center gap-4 p-8 text-center"
    >
      <Mascot mood="triste" size={110} />
      <h1 className="text-xl font-bold tracking-tight">{title}</h1>
      <p className="text-zinc-600 dark:text-zinc-400">{text}</p>
      <div className="flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={() => void retry()}
          disabled={busy}
          className={`${primaryButton} disabled:opacity-60`}
        >
          {busy ? "Tentando..." : "Tentar de novo"}
        </button>
        {onSecondary && (
          <button
            type="button"
            onClick={onSecondary}
            className={secondaryButton}
          >
            {secondaryLabel}
          </button>
        )}
      </div>
      <details className="text-xs text-zinc-500 dark:text-zinc-400">
        <summary className="cursor-pointer">Detalhe técnico</summary>
        <p className="mt-1 break-words">{message}</p>
      </details>
    </div>
  );
}
