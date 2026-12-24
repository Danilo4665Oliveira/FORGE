"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/auth/dal";
import { addExerciseSchema, planFormSchema } from "./schemas";

export type ActionResult = { ok: true } | { ok: false; message: string };

export async function criarFicha(
  _prev: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  const user = await getCurrentUser();
  const parsed = planFormSchema.safeParse({
    nome: formData.get("nome"),
    notes: formData.get("notes"),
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
    })
    .select("id")
    .single();

  if (error || !data) {
    return { ok: false, message: "Não foi possível criar a ficha." };
  }

  revalidatePath("/fichas");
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
  });
  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message ?? "Dados inválidos." };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("workout_plans")
    .update({ name: parsed.data.nome, notes: parsed.data.notes ? parsed.data.notes : null })
    .eq("id", planId);

  if (error) return { ok: false, message: "Não foi possível salvar a ficha." };

  revalidatePath(`/fichas/${planId}`);
  revalidatePath("/fichas");
  return { ok: true };
}

export async function excluirFicha(planId: string): Promise<ActionResult> {
  await getCurrentUser();
  const supabase = await createClient();
  const { error } = await supabase.from("workout_plans").delete().eq("id", planId);
  if (error) return { ok: false, message: "Não foi possível excluir a ficha." };
  revalidatePath("/fichas");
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
  return { ok: true };
}

export async function removerExercicioDaFicha(
  planId: string,
  itemId: string,
): Promise<ActionResult> {
  await getCurrentUser();
  const supabase = await createClient();
  const { error } = await supabase.from("workout_plan_exercises").delete().eq("id", itemId);
  if (error) return { ok: false, message: "Não foi possível remover o exercício." };
  revalidatePath(`/fichas/${planId}`);
  return { ok: true };
}
