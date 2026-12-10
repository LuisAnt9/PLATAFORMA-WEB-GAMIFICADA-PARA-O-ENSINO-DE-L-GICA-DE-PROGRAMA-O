"use client";

import { usePageTitle } from "@/lib/use-page-title";
import { useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { Termo } from "@/components/ConsentGate";
import { TERMS_VERSION } from "@/lib/privacy";
import { authMessage } from "@/components/AuthProvider";
import { getSupabase } from "@/lib/supabase";

export default function EntrarPage() {
  usePageTitle("Entrar");
  const { signIn, signUp } = useAuth();
  const [mode, setMode] = useState<"entrar" | "cadastrar" | "recuperar">(
    "entrar",
  );
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [agree, setAgree] = useState(false);
  const [over18, setOver18] = useState<boolean | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setInfo(null);
    if (mode === "recuperar") {
      try {
        const { error: err } = await getSupabase().auth.resetPasswordForEmail(
          email.trim(),
          { redirectTo: `${window.location.origin}/redefinir-senha` },
        );
        if (err && err.message.toLowerCase().includes("rate limit")) {
          setError(authMessage(err.message));
        } else {
          // Resposta igual exista ou não a conta, para não revelar quem está cadastrado.
          setInfo(
            "Se este e-mail tiver uma conta, enviamos um link para criar uma nova senha. Confira também a caixa de spam.",
          );
        }
      } catch {
        setError("Não foi possível enviar agora. Tente de novo em instantes.");
      }
    } else if (mode === "entrar") {
      setError(await signIn(email.trim(), password));
    } else {
      if (!agree || over18 === null) {
        setError(
          "Para criar a conta, informe sua idade e aceite a política de privacidade.",
        );
        setBusy(false);
        return;
      }
      const r = await signUp(name.trim(), email.trim(), password, {
        version: TERMS_VERSION,
        over18,
      });
      setError(r.error);
      if (!r.error && r.needsConfirmation) {
        setInfo(
          "Cadastro feito! Enviamos um link de confirmação para o seu e-mail. Depois de confirmar, volte e entre.",
        );
        setMode("entrar");
      }
    }
    setBusy(false);
  }

  const field =
    "mt-1 w-full rounded-xl border border-zinc-300 bg-white px-3 py-2.5 dark:border-zinc-700 dark:bg-zinc-950";

  return (
    <div className="mx-auto mt-4 max-w-sm rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900 sm:mt-10 sm:p-8">
      <span
        aria-hidden
        className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-700 font-mono text-white"
      >
        {"</>"}
      </span>
      <h1 className="mb-1 text-2xl font-semibold tracking-tight">
        {mode === "entrar"
          ? "Entrar"
          : mode === "recuperar"
            ? "Esqueci minha senha"
            : "Criar conta"}
      </h1>
      <p className="mb-6 text-sm text-zinc-600 dark:text-zinc-400">
        Plataforma de lógica de programação — IFPI Campus Picos.
      </p>

      <form onSubmit={onSubmit} className="space-y-4">
        {mode === "cadastrar" && (
          <label className="block text-sm">
            Nome
            <input
              className={field}
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              minLength={2}
              maxLength={80}
              autoComplete="name"
            />
          </label>
        )}
        <label className="block text-sm">
          E-mail
          <input
            className={field}
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoComplete="email"
          />
        </label>
        {mode !== "recuperar" && (
          <label className="block text-sm">
            Senha
            <input
              className={field}
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
              autoComplete={
                mode === "entrar" ? "current-password" : "new-password"
              }
            />
          </label>
        )}

        {mode === "cadastrar" && (
          <Termo
            over18={over18}
            setOver18={setOver18}
            agree={agree}
            setAgree={setAgree}
          />
        )}

        {error && (
          <p
            role="alert"
            className="rounded-lg bg-red-50 p-3 text-sm text-red-800 dark:bg-red-950 dark:text-red-200"
          >
            {error}
          </p>
        )}
        {info && (
          <p
            role="status"
            className="rounded-lg bg-emerald-50 p-3 text-sm dark:bg-emerald-950"
          >
            {info}
          </p>
        )}

        <button
          type="submit"
          disabled={busy}
          className="w-full rounded-xl bg-emerald-700 px-4 py-2.5 font-medium text-white hover:bg-emerald-800 disabled:opacity-50"
        >
          {busy
            ? "Aguarde..."
            : mode === "entrar"
              ? "Entrar"
              : mode === "recuperar"
                ? "Enviar link"
                : "Cadastrar"}
        </button>
      </form>

      <p className="mt-4 text-xs text-zinc-600 dark:text-zinc-400">
        <a href="/privacidade" className="underline">
          Política de privacidade
        </a>
      </p>
      {mode === "entrar" && (
        <button
          type="button"
          onClick={() => {
            setMode("recuperar");
            setError(null);
            setInfo(null);
          }}
          className="mt-4 block text-sm text-emerald-700 hover:underline dark:text-emerald-400"
        >
          Esqueci minha senha
        </button>
      )}
      <button
        type="button"
        onClick={() => {
          setMode(mode === "entrar" ? "cadastrar" : "entrar");
          setError(null);
          setInfo(null);
        }}
        className="mt-3 block text-sm text-emerald-700 hover:underline dark:text-emerald-400"
      >
        {mode === "entrar"
          ? "Não tem conta? Cadastre-se"
          : mode === "recuperar"
            ? "Voltar para entrar"
            : "Já tem conta? Entrar"}
      </button>
    </div>
  );
}
