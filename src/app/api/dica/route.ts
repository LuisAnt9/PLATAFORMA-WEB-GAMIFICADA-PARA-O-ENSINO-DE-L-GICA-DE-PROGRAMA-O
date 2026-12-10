import { createClient } from "@supabase/supabase-js";
import {
  DAILY_HINT_LIMIT,
  SYSTEM_PROMPT,
  buildHintPrompt,
  extractGeminiText,
  type HintContext,
} from "@/lib/ai-hint";
import { exerciseFromRow } from "@/lib/catalog";

// Dica com IA. A chave do Gemini existe só aqui, no servidor. A identidade do aluno e o limite diário
// vêm do Supabase (o aluno manda o próprio token; as regras RLS valem como no navegador).

const json = (body: Record<string, unknown>, status = 200) =>
  Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

export async function POST(request: Request) {
  const apiKey = process.env.GEMINI_API_KEY;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anon = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!apiKey || !url || !anon) {
    return json({ error: "A dica com IA não está configurada." }, 503);
  }

  const token = request.headers.get("authorization")?.replace(/^Bearer /i, "");
  if (!token)
    return json({ error: "Entre na sua conta para pedir dicas." }, 401);

  let body: { exerciseId?: unknown } & HintContext;
  try {
    body = await request.json();
  } catch {
    return json({ error: "Pedido inválido." }, 400);
  }
  if (typeof body.exerciseId !== "string") {
    return json({ error: "Pedido inválido." }, 400);
  }

  const db = createClient(url, anon, {
    global: { headers: { Authorization: `Bearer ${token}` } },
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data: user } = await db.auth.getUser(token);
  if (!user.user)
    return json({ error: "Sessão expirada. Entre de novo." }, 401);

  // O exercício vem do banco com o token do aluno: rascunhos continuam invisíveis para ele.
  const { data: row } = await db
    .from("exercises")
    .select("*")
    .eq("id", body.exerciseId)
    .maybeSingle();
  if (!row) return json({ error: "Exercício não encontrado." }, 404);

  const { data: used, error: quotaError } = await db.rpc("use_ai_hint", {
    p_exercise: body.exerciseId,
    p_limit: DAILY_HINT_LIMIT,
  });
  if (quotaError) {
    if (quotaError.message.includes("IA_DESLIGADA")) {
      return json(
        {
          error:
            "Você desligou a dica com IA no seu Perfil. Ligue de novo para usá-la.",
        },
        403,
      );
    }
    if (quotaError.message.includes("LIMITE_DIARIO")) {
      return json(
        {
          error: `Você usou as ${DAILY_HINT_LIMIT} dicas de hoje. Volte amanhã!`,
          remaining: 0,
        },
        429,
      );
    }
    const missing = /use_ai_hint|schema cache|does not exist/i.test(
      quotaError.message,
    );
    return json(
      {
        error: missing
          ? "A dica com IA ainda não foi ativada no banco."
          : "Não foi possível pedir a dica.",
      },
      missing ? 503 : 500,
    );
  }
  const { hint_id, remaining } = (
    used as { hint_id: number; remaining: number }[]
  )[0];

  const refund = () => void db.rpc("refund_ai_hint", { p_id: hint_id });
  try {
    const payloadFor = (thinkingOff: boolean) =>
      JSON.stringify({
        systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
        contents: [
          {
            role: "user",
            parts: [
              {
                text: buildHintPrompt(exerciseFromRow(row), {
                  code: asText(body.code),
                  attempt: asText(body.attempt),
                }),
              },
            ],
          },
        ],
        generationConfig: {
          temperature: 0.4,
          maxOutputTokens: 1024,
          // Hint curta não precisa de "raciocínio" interno (deixa a resposta lenta).
          ...(thinkingOff ? { thinkingConfig: { thinkingBudget: 0 } } : {}),
        },
      });
    const t0 = Date.now();
    const call = (m: string, thinkingOff = true) => {
      console.log("[dica] chamando", m, "após", Date.now() - t0, "ms");
      return fetch(
        `${GEMINI_API}/models/${encodeURIComponent(m)}:generateContent`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": apiKey,
          },
          body: payloadFor(thinkingOff),
          signal: AbortSignal.timeout(25_000),
        },
      );
    };
    let model = process.env.GEMINI_MODEL || "gemini-2.5-flash";
    let res = await call(model);
    if (res.status === 404) {
      // Modelo aposentado: usa um Flash que a chave realmente enxerga.
      const alt = await findFlashModel(apiKey);
      if (alt) {
        model = alt;
        res = await call(model);
      }
    }
    // Alguns modelos não aceitam desligar o raciocínio: tenta sem isso.
    if (res.status === 400) res = await call(model, false);
    console.log(
      "[dica] modelo usado:",
      model,
      "status:",
      res.status,
      "em",
      Date.now() - t0,
      "ms",
    );
    if (!res.ok) {
      // O corpo do erro do Google diz o motivo (chave inválida, modelo indisponível, cota...).
      const detail = (await res.text().catch(() => "")).slice(0, 300);
      throw new Error(`Gemini ${res.status}: ${detail}`);
    }
    const text = extractGeminiText(await res.json());
    if (!text) throw new Error("resposta vazia");
    return json({ hint: text, remaining });
  } catch (e) {
    // Só o motivo técnico vai para o log do servidor (sem chave e sem o código do aluno).
    console.error(
      "[dica] falha ao chamar o Gemini:",
      e instanceof Error ? e.message : String(e),
    );
    refund(); // falha do serviço não gasta a dica do aluno
    return json(
      { error: "A IA não respondeu agora. Tente de novo em instantes." },
      502,
    );
  }
}

export const maxDuration = 60;

const GEMINI_API = "https://generativelanguage.googleapis.com/v1beta";

async function findFlashModel(apiKey: string): Promise<string | null> {
  try {
    const r = await fetch(`${GEMINI_API}/models?pageSize=200`, {
      headers: { "x-goog-api-key": apiKey },
      signal: AbortSignal.timeout(8_000),
    });
    if (!r.ok) return null;
    const data = (await r.json()) as {
      models?: { name?: string; supportedGenerationMethods?: string[] }[];
    };
    const names = (data.models ?? [])
      .filter((m) => m.supportedGenerationMethods?.includes("generateContent"))
      .map((m) => (m.name ?? "").replace(/^models\//, ""))
      .filter((n) => /^gemini-[\d.]+-flash(-\d+)?$/.test(n))
      .sort()
      .reverse();
    return names[0] ?? null;
  } catch {
    return null;
  }
}

const asText = (v: unknown) => (typeof v === "string" ? v : undefined);
