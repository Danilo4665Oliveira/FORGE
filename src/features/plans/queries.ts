import "server-only";
import { createClient } from "@/lib/supabase/server";
import type {
  PlanExerciseWithExercise,
  PlanWithExercises,
  WorkoutPlan,
} from "@/types/plan";

export type PlanSummary = WorkoutPlan & { exercise_count: number };

// Lista as fichas do usuário com a contagem de exercícios.
export async function listPlans(): Promise<PlanSummary[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("workout_plans")
    .select("*, workout_plan_exercises(count)")
    .order("created_at", { ascending: false });

  if (error) throw error;

  type Row = WorkoutPlan & { workout_plan_exercises: { count: number }[] };
  return ((data ?? []) as Row[]).map((p) => ({
    ...p,
    exercise_count: p.workout_plan_exercises?.[0]?.count ?? 0,
  }));
}

// Carrega uma ficha com seus exercícios (em ordem) e os dados do exercício.
export async function getPlan(id: string): Promise<PlanWithExercises | null> {
  const supabase = await createClient();

  const { data: plan, error: planError } = await supabase
    .from("workout_plans")
    .select("*")
    .eq("id", id)
    .single();

  if (planError) {
    if (planError.code === "PGRST116") return null; // não encontrada / sem acesso
    throw planError;
  }

  const { data: itens, error: itensError } = await supabase
    .from("workout_plan_exercises")
    .select("*, exercise:exercises(name, muscle_group)")
    .eq("plan_id", id)
    .order("position", { ascending: true });

  if (itensError) throw itensError;

  return {
    ...(plan as WorkoutPlan),
    exercises: (itens ?? []) as PlanExerciseWithExercise[],
  };
}
