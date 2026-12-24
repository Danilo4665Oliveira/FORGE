import "server-only";
import { createClient } from "@/lib/supabase/server";
import type { Exercise } from "@/types/exercise";

// Lista os exercícios visíveis ao usuário atual (padrão do sistema + os
// seus personalizados, não arquivados). A RLS garante o isolamento.
export async function listExercises(): Promise<Exercise[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("exercises")
    .select("*")
    .is("archived_at", null)
    .order("muscle_group", { ascending: true })
    .order("name", { ascending: true });

  if (error) throw error;
  return (data ?? []) as Exercise[];
}
