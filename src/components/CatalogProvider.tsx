"use client";

import { createContext, useCallback, useContext, useMemo } from "react";
import {
  EMPTY_CATALOG,
  EXERCISE_COLUMNS,
  MODULE_COLUMNS,
  exerciseFromRow,
  moduleFromRow,
  type Catalog,
  type ExerciseRow,
  type ModuleRow,
} from "@/lib/catalog";
import { fetchAll } from "@/lib/fetch-all";
import { getSupabase } from "@/lib/supabase";
import { useLoader } from "@/lib/use-loader";
import { useAuth } from "./AuthProvider";

interface CatalogState {
  catalog: Catalog;
  loading: boolean;
  error: string | null;
  /** Recarrega do banco (usado depois que o professor edita exercícios). */
  reload: () => Promise<void>;
}

const CatalogContext = createContext<CatalogState | null>(null);

export function useCatalog(): CatalogState {
  const ctx = useContext(CatalogContext);
  if (!ctx) throw new Error("useCatalog fora do CatalogProvider");
  return ctx;
}

async function fetchCatalog(): Promise<Catalog> {
  const supabase = getSupabase();
  const [m, e, c, l, w] = await Promise.all([
    supabase.from("modules").select(MODULE_COLUMNS).order("position"),
    fetchAll((a, b) =>
      supabase
        .from("exercises")
        .select(EXERCISE_COLUMNS)
        .order("position")
        .order("id")
        .range(a, b),
    ),
    supabase.from("concepts").select("id, title, description, world_id"),
    fetchAll((a, b) =>
      supabase
        .from("exercise_concepts")
        .select("exercise_id, concept_id, weight")
        .order("exercise_id")
        .order("concept_id")
        .range(a, b),
    ),
    supabase.from("worlds").select("id, title, objective, position"),
  ]);
  if (m.error || e.error) throw new Error((m.error ?? e.error)!.message);
  // Conceitos (migration 0010) são opcionais: se o banco ainda não os tem, o site segue sem eles.
  const concepts =
    c.error || !Array.isArray(c.data)
      ? []
      : (
          c.data as {
            id: string;
            title: string;
            description: string | null;
            world_id: string | null;
          }[]
        ).map((x) => ({
          id: x.id,
          title: x.title,
          description: x.description ?? "",
          worldId: x.world_id,
        }));
  const links =
    l.error || !Array.isArray(l.data)
      ? []
      : (
          l.data as {
            exercise_id: string;
            concept_id: string;
            weight: number;
          }[]
        ).map((x) => ({
          exerciseId: x.exercise_id,
          conceptId: x.concept_id,
          weight: x.weight,
        }));
  const worlds =
    w.error || !Array.isArray(w.data)
      ? []
      : (
          w.data as {
            id: string;
            title: string;
            objective: string | null;
            position: number;
          }[]
        )
          .map((x) => ({
            id: x.id,
            title: x.title,
            objective: x.objective ?? "",
            position: x.position,
          }))
          .sort((a, b) => a.position - b.position);
  return {
    worlds,
    modules: (m.data as ModuleRow[]).map(moduleFromRow),
    exercises: (e.data as ExerciseRow[]).map(exerciseFromRow),
    concepts,
    links,
  };
}

export default function CatalogProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const { profile } = useAuth();
  const userId = profile?.id ?? "";
  const load = useCallback(
    () => (userId ? fetchCatalog() : Promise.resolve(EMPTY_CATALOG)),
    [userId],
  );
  const { data, error, loading, refresh } = useLoader(
    `catalog:${userId}`,
    load,
  );

  const value = useMemo(
    () => ({ catalog: data ?? EMPTY_CATALOG, loading, error, reload: refresh }),
    [data, loading, error, refresh],
  );
  return (
    <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>
  );
}

/** Mostra carregando/erro enquanto o catálogo não está pronto; depois renderiza os filhos. */
export function CatalogGate({ children }: { children: React.ReactNode }) {
  const { loading, error } = useCatalog();
  if (error) {
    return (
      <p
        role="alert"
        className="rounded-lg bg-red-50 p-3 text-sm text-red-800 dark:bg-red-950 dark:text-red-200"
      >
        Não foi possível carregar os exercícios: {error}
      </p>
    );
  }
  if (loading) {
    return (
      <p role="status" className="text-zinc-500 dark:text-zinc-400">
        Carregando...
      </p>
    );
  }
  return <>{children}</>;
}
