/** Tamanho de cada página. Fica abaixo do limite padrão do Supabase (1000 linhas por consulta). */
export const PAGE_SIZE = 500;

interface Page<T> {
  data: T[] | null;
  error: { message: string } | null;
}

/**
 * Lê uma tabela inteira em páginas. O Supabase corta cada resposta em 1000 linhas sem avisar,
 * então consultas que podem passar disso (vínculos de conceitos, progresso da turma) usam isto.
 * `page(de, ate)` deve montar a consulta já ordenada por uma chave estável e aplicar `.range(de, ate)`.
 * Devolve `{ data, error }` como o Supabase, para o chamador manter o tratamento de erro.
 */
export async function fetchAll<T>(
  page: (from: number, to: number) => PromiseLike<Page<T>>,
): Promise<Page<T>> {
  const all: T[] = [];
  for (let from = 0; ; from += PAGE_SIZE) {
    const { data, error } = await page(from, from + PAGE_SIZE - 1);
    if (error) return { data: null, error };
    // Resposta que não é lista (banco sem a tabela, por exemplo) conta como vazia, como antes.
    const rows = Array.isArray(data) ? data : [];
    all.push(...rows);
    if (rows.length < PAGE_SIZE) return { data: all, error: null };
  }
}
