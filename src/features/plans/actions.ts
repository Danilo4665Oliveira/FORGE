"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/auth/dal";
import { addExerciseSchema, exerciseTargetsSchema, planFormSchema } from "./schemas";
import { WEEKLY_TEMPLATES } from "./templates";

export type ActionResult = { ok: true } | { ok: false; message: string };

export async function criarFicha(
  _prev: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  const user = await getCurrentUser();
  const parsed = planFormSchema.safeParse({
    nome: formData.get("nome"),
    notes: formData.get("notes"),
    dayOfWeek: formData.get("dayOfWeek"),
  });
  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message ?? "Dados inválidos." };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("workout_plans")
    .insert({
      user_id: user.id,
      name: parsed.data.nome,
      notes: parsed.data.notes ? parsed.data.notes : null,
      day_of_week: parsed.data.dayOfWeek,
    })
    .select("id")
    .single();

  if (error || !data) {
    return { ok: false, message: "Não foi possível criar a ficha." };
  }

  revalidatePath("/fichas");
  revalidatePath("/musculacao");
  redirect(`/fichas/${data.id}`);
}

export async function editarFicha(
  planId: string,
  _prev: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  await getCurrentUser();
  const parsed = planFormSchema.safeParse({
    nome: formData.get("nome"),
    notes: formData.get("notes"),
    dayOfWeek: formData.get("dayOfWeek"),
  });
  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message ?? "Dados inválidos." };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("workout_plans")
    .update({
      name: parsed.data.nome,
      notes: parsed.data.notes ? parsed.data.notes : null,
      day_of_week: parsed.data.dayOfWeek,
    })
    .eq("id", planId);

  if (error) return { ok: false, message: "Não foi possível salvar a ficha." };

  revalidatePath(`/fichas/${planId}`);
  revalidatePath("/fichas");
  revalidatePath("/musculacao");
  return { ok: true };
}

export async function excluirFicha(planId: string): Promise<ActionResult> {
  await getCurrentUser();
  const supabase = await createClient();
  const { error } = await supabase.from("workout_plans").delete().eq("id", planId);
  if (error) return { ok: false, message: "Não foi possível excluir a ficha." };
  revalidatePath("/fichas");
  revalidatePath("/musculacao");
  redirect("/fichas");
}

export async function adicionarExercicio(
  planId: string,
  _prev: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  const user = await getCurrentUser();
  const parsed = addExerciseSchema.safeParse({
    exerciseId: formData.get("exerciseId"),
    targetSets: formData.get("targetSets"),
    repsMin: formData.get("repsMin"),
    repsMax: formData.get("repsMax"),
    restSeconds: formData.get("restSeconds"),
  });
  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message ?? "Dados inválidos." };
  }

  const supabase = await createClient();

  // Próxima posição = maior atual + 1 (evita colisão com a unique (plan_id, position)).
  const { data: ultimo } = await supabase
    .from("workout_plan_exercises")
    .select("position")
    .eq("plan_id", planId)
    .order("position", { ascending: false })
    .limit(1)
    .maybeSingle();
  const position = (ultimo?.position ?? -1) + 1;

  const { error } = await supabase.from("workout_plan_exercises").insert({
    user_id: user.id,
    plan_id: planId,
    exercise_id: parsed.data.exerciseId,
    position,
    target_sets: parsed.data.targetSets,
    target_reps_min: parsed.data.repsMin,
    target_reps_max: parsed.data.repsMax,
    rest_seconds: parsed.data.restSeconds,
  });

  if (error) {
    return { ok: false, message: "Não foi possível adicionar o exercício à ficha." };
  }

  revalidatePath(`/fichas/${planId}`);
  revalidatePath("/fichas");
  revalidatePath("/musculacao");
  return { ok: true };
}

export async function atualizarExercicioDaFicha(
  planId: string,
  itemId: string,
  _prev: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  await getCurrentUser();
  const parsed = exerciseTargetsSchema.safeParse({
    targetSets: formData.get("targetSets"),
    repsMin: formData.get("repsMin"),
    repsMax: formData.get("repsMax"),
    restSeconds: formData.get("restSeconds"),
  });
  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message ?? "Dados inválidos." };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("workout_plan_exercises")
    .update({
      target_sets: parsed.data.targetSets,
      target_reps_min: parsed.data.repsMin,
      target_reps_max: parsed.data.repsMax,
      rest_seconds: parsed.data.restSeconds,
    })
    .eq("plan_id", planId)
    .eq("id", itemId)
    .select("id")
    .single();
  if (error) return { ok: false, message: "Não foi possível salvar o exercício." };
  revalidatePath(`/fichas/${planId}`);
  return { ok: true };
}

export async function reordenarExercicioDaFicha(
  planId: string,
  itemId: string,
  direction: "up" | "down",
): Promise<ActionResult> {
  await getCurrentUser();
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("reorder_workout_plan_exercise", {
    p_plan_id: planId,
    p_item_id: itemId,
    p_direction: direction,
  });
  if (error || !data) return { ok: false, message: "Não foi possível mover o exercício." };
  revalidatePath(`/fichas/${planId}`);
  return { ok: true };
}

export async function removerExercicioDaFicha(
  planId: string,
  itemId: string,
): Promise<ActionResult> {
  await getCurrentUser();
  const supabase = await createClient();
  const { error } = await supabase.from("workout_plan_exercises").delete()
    .eq("plan_id", planId)
    .eq("id", itemId);
  if (error) return { ok: false, message: "Não foi possível remover o exercício." };
  revalidatePath(`/fichas/${planId}`);
  revalidatePath("/fichas");
  revalidatePath("/musculacao");
  return { ok: true };
}

export async function aplicarModeloSemanal(templateId: string): Promise<ActionResult> {
  await getCurrentUser();
  const template = WEEKLY_TEMPLATES.find((item) => item.id === templateId);
  if (!template) return { ok: false, message: "Modelo de treino não encontrado." };

  const supabase = await createClient();
  const names = [...new Set(template.days.flatMap((day) => day.exercises.map((item) => item.name)))];
  const { data, error } = await supabase.from("exercises")
    .select("id, name")
    .eq("origin", "system")
    .in("name", names);
  if (error) return { ok: false, message: "Não foi possível consultar os exercícios do modelo." };

  const ids = new Map(data.map((item) => [item.name, item.id]));
  if (names.some((name) => !ids.has(name))) {
    return { ok: false, message: "Alguns exercícios do modelo não estão disponíveis." };
  }

  const { error: saveError } = await supabase.rpc("create_weekly_workout_plans", {
    p_days: template.days.map((day) => ({
      name: day.name,
      day_of_week: day.dayOfWeek,
      exercises: day.exercises.map((item, position) => ({
        exercise_id: ids.get(item.name),
        position,
        target_sets: item.targetSets,
        target_reps_min: item.repsMin,
        target_reps_max: item.repsMax,
        rest_seconds: item.restSeconds,
      })),
    })),
  });
  if (saveError) return { ok: false, message: "Não foi possível aplicar o modelo semanal." };
  revalidatePath("/fichas");
  revalidatePath("/musculacao");
  return { ok: true };
}
