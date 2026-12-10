"use client";

import { useMemo, useRef, useState } from "react";
import { splitTemplate, type BlankResult, type BlankView } from "@/lib/grading";
import { buildBank, targetSlot, usedChips, type Chip } from "@/lib/word-bank";
import { primaryButton } from "./ui";

interface Drag {
  chip: Chip;
  x: number;
  y: number;
}

/**
 * Completar o código: por padrão há um banco de peças que o aluno arrasta (ou toca) até a lacuna.
 * Quem prefere pode digitar. A correção é a mesma nos dois modos: o que importa é o texto de cada
 * lacuna.
 */
export default function BlankBody({
  view,
  seed,
  extra,
  answers,
  result,
  onChange,
  onSubmit,
  disabled,
}: {
  view: BlankView;
  seed: string;
  extra?: string[];
  answers: string[];
  /** null = ainda não verificou as respostas atuais. */
  result: BlankResult | null;
  onChange: (index: number, value: string) => void;
  onSubmit: () => void;
  disabled: boolean;
}) {
  const parts = splitTemplate(view.template);
  const bank = useMemo(() => buildBank(view, seed, extra), [view, seed, extra]);
  const [typing, setTyping] = useState(false);
  const [active, setActive] = useState<number | null>(null);
  const [drag, setDrag] = useState<Drag | null>(null);
  const [announce, setAnnounce] = useState("");
  const start = useRef<{ x: number; y: number; moved: boolean } | null>(null);
  const suppressClick = useRef(false);
  const useBank = bank !== null && !typing;
  const used = bank ? usedChips(bank, answers) : new Set<string>();
  const count = view.blanks.length;

  function place(chip: Chip, slot: number | null) {
    const to = targetSlot(answers, count, slot);
    if (to === null) {
      setAnnounce("Todas as lacunas estão preenchidas. Toque numa lacuna para esvaziá-la.");
      return;
    }
    onChange(to, chip.text);
    setAnnounce(`"${chip.text}" colocado na lacuna ${to + 1}.`);
    const next = Array.from({ length: count }, (_, i) =>
      i === to ? chip.text : (answers[i] ?? ""),
    ).findIndex((a) => !a.trim());
    setActive(next === -1 ? null : next);
  }

  function clear(i: number) {
    if (!(answers[i] ?? "").trim()) {
      setActive(active === i ? null : i);
      return;
    }
    onChange(i, "");
    setActive(i);
    setAnnounce(`Lacuna ${i + 1} esvaziada.`);
  }

  function onPointerDown(e: React.PointerEvent) {
    if (disabled || e.button > 0) return;
    start.current = { x: e.clientX, y: e.clientY, moved: false };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  }
  function onPointerMove(e: React.PointerEvent, chip: Chip) {
    const s = start.current;
    if (!s) return;
    if (!s.moved && Math.hypot(e.clientX - s.x, e.clientY - s.y) > 6)
      s.moved = true;
    if (s.moved) setDrag({ chip, x: e.clientX, y: e.clientY });
  }
  function onPointerUp(e: React.PointerEvent, chip: Chip) {
    const s = start.current;
    start.current = null;
    setDrag(null);
    if (!s) return;
    if (!s.moved) return; // foi um toque: o onClick do botão cuida
    const el = document
      .elementFromPoint(e.clientX, e.clientY)
      ?.closest<HTMLElement>("[data-slot]");
    if (el) place(chip, Number(el.dataset.slot));
    // evita o clique que o navegador dispara depois de arrastar
    suppressClick.current = true;
    setTimeout(() => (suppressClick.current = false), 0);
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
      }}
      className="space-y-3"
    >
      {bank && (
        <div className="flex items-center justify-between gap-2 text-sm">
          <p className="text-zinc-600 dark:text-zinc-400" id="lacuna-ajuda">
            {useBank
              ? "Arraste as peças para as lacunas (ou toque na peça para encaixar)."
              : "Digite a resposta de cada lacuna."}
          </p>
          <button
            type="button"
            onClick={() => setTyping((t) => !t)}
            className="shrink-0 rounded-lg px-2 py-1 text-emerald-700 underline hover:bg-zinc-100 dark:text-emerald-400 dark:hover:bg-zinc-800"
          >
            {useBank ? "Digitar em vez de arrastar" : "Usar o banco de peças"}
          </button>
        </div>
      )}
      <pre className="overflow-x-auto whitespace-pre-wrap rounded-lg border border-zinc-300 bg-zinc-50 p-4 font-mono text-sm leading-10 dark:border-zinc-700 dark:bg-zinc-900">
        {parts.map((p, i) => {
          if (p.type === "text") return <span key={i}>{p.text}</span>;
          const ok = result?.correct[p.index];
          const tone =
            ok === true
              ? "border-emerald-600 bg-emerald-100 dark:bg-emerald-900"
              : ok === false
                ? "border-red-500 bg-red-100 dark:bg-red-900"
                : "border-zinc-400 bg-white dark:bg-zinc-800";
          if (useBank) {
            const value = (answers[p.index] ?? "").trim();
            const isActive = active === p.index && !value;
            const hot = drag !== null;
            return (
              <button
                key={i}
                type="button"
                data-slot={p.index}
                disabled={disabled}
                onClick={() => clear(p.index)}
                aria-label={
                  value
                    ? `Lacuna ${p.index + 1}: ${value}. Toque para esvaziar`
                    : `Lacuna ${p.index + 1}: vazia`
                }
                aria-invalid={ok === false ? true : undefined}
                className={`mx-0.5 my-1 inline-flex min-h-11 min-w-[5rem] items-center justify-center rounded-lg border-2 px-2 align-middle font-mono text-sm ${
                  value
                    ? tone
                    : `border-dashed ${isActive || hot ? "border-emerald-500 bg-emerald-50 dark:bg-emerald-950" : "border-zinc-400 bg-white dark:bg-zinc-800"}`
                } ${isActive ? "ring-2 ring-emerald-500" : ""}`}
              >
                {value || <span aria-hidden className="opacity-0">___</span>}
              </button>
            );
          }
          const longest = Math.max(
            ...(view.blanks[p.index]?.answers ?? [""]).map((a) => a.length),
            3,
          );
          return (
            <input
              key={i}
              value={answers[p.index] ?? ""}
              onChange={(e) => onChange(p.index, e.target.value)}
              aria-label={`Lacuna ${p.index + 1}`}
              aria-invalid={ok === false ? true : undefined}
              spellCheck={false}
              autoCapitalize="off"
              autoCorrect="off"
              autoComplete="off"
              size={longest + 2}
              className={`mx-0.5 rounded border-b-2 px-1 font-mono text-sm outline-offset-2 ${tone}`}
            />
          );
        })}
      </pre>
      {useBank && bank && (
        <ul
          aria-label="Banco de peças"
          className="flex flex-wrap gap-2 rounded-2xl border-2 border-dashed border-zinc-300 p-3 dark:border-zinc-700"
        >
          {bank.map((c) => {
            const isUsed = used.has(c.id);
            return (
              <li key={c.id}>
                <button
                  type="button"
                  disabled={disabled || isUsed}
                  onClick={() => {
                    if (suppressClick.current) return;
                    place(c, active);
                  }}
                  onPointerDown={onPointerDown}
                  onPointerMove={(e) => onPointerMove(e, c)}
                  onPointerUp={(e) => onPointerUp(e, c)}
                  onPointerCancel={() => {
                    start.current = null;
                    setDrag(null);
                  }}
                  style={{ touchAction: "none" }}
                  className={`cursor-grab select-none rounded-xl border-2 border-b-4 px-3 py-1.5 font-mono text-sm shadow-sm active:cursor-grabbing ${
                    isUsed
                      ? "border-zinc-200 bg-zinc-100 text-zinc-400 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-600"
                      : "border-sky-500 bg-sky-100 text-sky-950 hover:bg-sky-200 dark:border-sky-700 dark:bg-sky-950 dark:text-sky-100"
                  }`}
                >
                  {c.text}
                </button>
              </li>
            );
          })}
        </ul>
      )}
      {drag && (
        <span
          aria-hidden
          className="pointer-events-none fixed z-50 -translate-x-1/2 -translate-y-1/2 rounded-xl border-2 border-b-4 border-sky-500 bg-sky-100 px-3 py-1.5 font-mono text-sm text-sky-950 shadow-xl"
          style={{ left: drag.x, top: drag.y }}
        >
          {drag.chip.text}
        </span>
      )}
      <p role="status" className="sr-only">
        {announce}
      </p>
      {result && !result.passed && (
        <p role="status" className="text-sm text-zinc-600 dark:text-zinc-400">
          {result.correct.filter(Boolean).length} de {result.correct.length}{" "}
          lacunas corretas. Confira as marcadas em vermelho.
        </p>
      )}
      <button type="submit" disabled={disabled} className={`${primaryButton} disabled:opacity-50`}>
        Verificar respostas
      </button>
    </form>
  );
}
