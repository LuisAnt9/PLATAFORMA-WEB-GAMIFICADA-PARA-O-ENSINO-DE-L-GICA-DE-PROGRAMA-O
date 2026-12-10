"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { authMessage } from "@/components/AuthProvider";
import Mascot from "@/components/Mascot";
import { primaryButton } from "@/components/ui";
import { getSupabase } from "@/lib/supabase";
import { usePageTitle } from "@/lib/use-page-title";

type Estado = "verificando" | "pronto" | "invalido" | "feito";

/** Destino do link do e-mail "Esqueci minha senha": o Supabase abre uma sessão temporária e aqui o aluno escolhe a senha nova. */
export default function RedefinirSenhaPage() {
  usePageTitle("Nova senha");
  const router = useRouter();
  const [estado, setEstado] = useState<Estado>("verificando");
  const [senha, setSenha] = useState("");
  const [repetir, setRepetir] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const supabase = getSupabase();
    let vivo = true;
    const { data } = supabase.auth.onAuthStateChange((_e, s) => {
      if (s && vivo) setEstado((e) => (e === "feito" ? e : "pronto"));
    });
    // O link pode demorar um instante para virar sessão; depois disso, sem sessão = link inválido ou vencido.
    const t = setTimeout(async () => {
      const { data: d } = await supabase.auth.getSession();
      if (vivo)
        setEstado((e) =>
          e === "verificando" ? (d.session ? "pronto" : "invalido") : e,
        );
    }, 2500);
    return () => {
      vivo = false;
      clearTimeout(t);
      data.subscription.unsubscribe();
    };
  }, []);

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    setErro(null);
    if (senha.length < 6)
      return setErro("A senha deve ter pelo menos 6 caracteres.");
    if (senha !== repetir) return setErro("As duas senhas não são iguais.");
    setBusy(true);
    const { error } = await getSupabase().auth.updateUser({ password: senha });
    setBusy(false);
    if (error) return setErro(authMessage(error.message));
    setEstado("feito");
    setTimeout(() => router.replace("/"), 1800);
  }

  const field =
    "mt-1 w-full rounded-xl border border-zinc-300 bg-white px-3 py-2.5 dark:border-zinc-700 dark:bg-zinc-950";

  return (
    <div className="mx-auto mt-4 max-w-sm rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm sm:mt-10 sm:p-8 dark:border-zinc-800 dark:bg-zinc-900">
      <div className="mb-3 flex justify-center">
        <Mascot
          mood={
            estado === "invalido"
              ? "triste"
              : estado === "feito"
                ? "comemorando"
                : "pensando"
          }
          size={88}
        />
      </div>
      <h1 className="mb-4 text-center text-2xl font-semibold tracking-tight">
        Nova senha
      </h1>

      {estado === "verificando" && (
        <p
          role="status"
          className="text-center text-sm text-zinc-600 dark:text-zinc-400"
        >
          Verificando o link...
        </p>
      )}

      {estado === "invalido" && (
        <div className="space-y-4 text-center">
          <p role="alert" className="text-sm">
            Este link não é mais válido (ele vence depois de um tempo e só vale
            uma vez). Peça um novo.
          </p>
          <Link href="/entrar" className={primaryButton}>
            Pedir novo link
          </Link>
        </div>
      )}

      {estado === "pronto" && (
        <form onSubmit={enviar} className="space-y-4">
          <label className="block text-sm">
            Nova senha
            <input
              className={field}
              type="password"
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              required
              minLength={6}
              autoComplete="new-password"
            />
          </label>
          <label className="block text-sm">
            Repita a nova senha
            <input
              className={field}
              type="password"
              value={repetir}
              onChange={(e) => setRepetir(e.target.value)}
              required
              minLength={6}
              autoComplete="new-password"
            />
          </label>
          {erro && (
            <p
              role="alert"
              className="rounded-lg bg-red-50 p-3 text-sm text-red-800 dark:bg-red-950 dark:text-red-200"
            >
              {erro}
            </p>
          )}
          <button
            type="submit"
            disabled={busy}
            className={`${primaryButton} w-full justify-center disabled:opacity-50`}
          >
            {busy ? "Salvando..." : "Salvar nova senha"}
          </button>
        </form>
      )}

      {estado === "feito" && (
        <p role="status" className="text-center text-sm">
          Senha alterada! Levando você para o início...
        </p>
      )}
    </div>
  );
}
