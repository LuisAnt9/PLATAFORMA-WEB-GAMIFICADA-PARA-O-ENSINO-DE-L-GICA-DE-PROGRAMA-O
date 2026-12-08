"use client";

import { useEffect, useRef, useState } from "react";
import type { OrderView } from "@/lib/grading";
import { primaryButton } from "./ui";

export interface OrderResult {
  passed: boolean;
  /** Quantos passos já estão na posição certa. */
  inPlace: number;
}

/**
 * Ordenação de passos pelo teclado e por toque: cada passo tem botões "para cima" e "para baixo".
 * O foco acompanha o passo movido e a nova posição é anunciada para leitores de tela.
 */
export default function OrderBody({
  view,
  order,
  result,
  onChange,
  onSubmit,
  disabled,
}: {
  view: OrderView;
  order: string[];
  /** null = ainda não verificou a ordem atual. */
  result: OrderResult | null;
  onChange: (order: string[]) => void;
  onSubmit: () => void;
  disabled: boolean;
}) {
  const buttons = useRef(new Map<string, HTMLButtonElement>());
  const [focus, setFocus] = useState<{
    text: string;
    dir: "up" | "down";
  } | null>(null);
  const [announce, setAnnounce] = useState("");
  const rows = useRef(new Map<string, HTMLLIElement>());
  const [dragging, setDragging] = useState<string | null>(null);

  const latest = useRef({ order, onChange });
  useEffect(() => {
    latest.current = { order, onChange };
  });

  /**
   * Arrastar com mouse ou toque: a lista se reorganiza ao vivo. Os eventos são ouvidos na janela
   * (e não no elemento arrastado) porque o React move o item no DOM a cada troca de posição, e o
   * navegador solta o ponteiro de um elemento que é removido e reinserido.
   */
  useEffect(() => {
    if (!dragging) return;
    const text = dragging;
    function move(e: PointerEvent) {
      const { order: cur, onChange: change } = latest.current;
      const others = cur
        .filter((t) => t !== text)
        .map((t) => rows.current.get(t)?.getBoundingClientRect());
      if (others.some((r) => !r)) return;
      // posição de destino = quantos dos outros passos estão acima do ponteiro
      const target = others.filter(
        (r) => r && e.clientY > r.top + r.height / 2,
      ).length;
      if (target === cur.indexOf(text)) return;
      const next = cur.filter((t) => t !== text);
      next.splice(target, 0, text);
      change(next);
      setAnnounce(`"${text}" agora na posição ${target + 1} de ${cur.length}.`);
    }
    const stop = () => setDragging(null);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", stop);
    window.addEventListener("pointercancel", stop);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", stop);
      window.removeEventListener("pointercancel", stop);
    };
  }, [dragging]);

  // devolve o foco ao botão do passo que acabou de ser movido
  useEffect(() => {
    if (!focus) return;
    const el =
      buttons.current.get(`${focus.text}|${focus.dir}`) ??
      buttons.current.get(
        `${focus.text}|${focus.dir === "up" ? "down" : "up"}`,
      );
    el?.focus();
  }, [focus, order]);

  function move(index: number, dir: "up" | "down") {
    const to = dir === "up" ? index - 1 : index + 1;
    if (to < 0 || to >= order.length) return;
    const next = [...order];
    [next[index], next[to]] = [next[to], next[index]];
    onChange(next);
    setFocus({ text: order[index], dir });
    setAnnounce(
      `"${order[index]}" agora na posição ${to + 1} de ${order.length}.`,
    );
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
      }}
      className="space-y-3"
    >
      <p id="ordem-ajuda" className="text-sm text-zinc-600 dark:text-zinc-400">
        Arraste os passos pela alça (⋮⋮) até a ordem certa. Também dá para usar as setas de cada passo.
      </p>
      <ol aria-describedby="ordem-ajuda" className="space-y-2">
        {order.map((text, i) => (
          <li
            key={text}
            ref={(el) => {
              if (el) rows.current.set(text, el);
              else rows.current.delete(text);
            }}
            className={`flex items-center gap-3 rounded-xl border-2 border-b-4 bg-white p-3 transition-shadow dark:bg-zinc-900 ${
              dragging === text
                ? "border-sky-500 shadow-xl dark:border-sky-600"
                : "border-zinc-200 dark:border-zinc-800"
            }`}
          >
            <span
              aria-hidden
              title="Arraste para mover"
              onPointerDown={(e) => {
                if (disabled || e.button > 0) return;
                e.preventDefault();
                setDragging(text);
              }}
              style={{ touchAction: "none" }}
              className="flex h-10 w-7 shrink-0 cursor-grab select-none items-center justify-center rounded-lg text-xl leading-none text-zinc-400 hover:bg-zinc-100 active:cursor-grabbing dark:hover:bg-zinc-800"
            >
              ⋮⋮
            </span>
            <span
              aria-hidden
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-zinc-100 text-sm font-medium text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300"
            >
              {i + 1}
            </span>
            <span className="min-w-0 flex-1 whitespace-pre-line">{text}</span>
            {(["up", "down"] as const).map((dir) => {
              const edge = dir === "up" ? i === 0 : i === order.length - 1;
              return (
                <button
                  key={dir}
                  type="button"
                  ref={(el) => {
                    if (el) buttons.current.set(`${text}|${dir}`, el);
                    else buttons.current.delete(`${text}|${dir}`);
                  }}
                  disabled={edge || disabled}
                  aria-label={`Mover para ${dir === "up" ? "cima" : "baixo"}: ${text} (posição ${i + 1} de ${order.length})`}
                  onClick={() => move(i, dir)}
                  className="flex h-10 w-10 items-center justify-center rounded-lg border border-zinc-300 bg-white text-lg hover:bg-zinc-50 disabled:opacity-30 dark:border-zinc-700 dark:bg-zinc-900 dark:hover:bg-zinc-800"
                >
                  <span aria-hidden>{dir === "up" ? "↑" : "↓"}</span>
                </button>
              );
            })}
          </li>
        ))}
      </ol>
      <p role="status" className="sr-only">
        {announce}
      </p>
      {result && !result.passed && (
        <p role="status" className="text-sm text-zinc-600 dark:text-zinc-400">
          {result.inPlace} de {view.items.length} passos já estão na posição
          certa. Continue ajustando.
        </p>
      )}
      <button
        type="submit"
        disabled={disabled}
        className={`${primaryButton} disabled:opacity-50`}
      >
        Verificar ordem
      </button>
    </form>
  );
}
