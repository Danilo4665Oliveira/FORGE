"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/auth/dal";
import { logSetSchema } from "./schemas";

export type ActionResult = { ok: true } | { ok: false; message: string };

function revalidateActiveSessionPages() {
  revalidatePath("/musculacao");
  revalidatePath("/fichas");
  revalidatePath("/fichas/[id]", "page");
}

// Inicia uma sessão (em branco ou a partir de uma ficha). Se já houver
// uma sessão ativa, vai para ela. Chamada como action de <form>.
export async function iniciarSessao(formData: FormData): Promise<void> {
  const user = await getCurrentUser();
  const planId = (formData.get("planId") as string) || null;
  const supabase = await createClient();

  const { data: ativa } = await supabase
    .from("strength_sessions")
    .select("id")
    .is("finished_at", null)
    .maybeSingle();
  if (ativa) redirect(`/musculacao/sessao/${ativa.id}`);

  const { data: planItems, error: planError } = planId
    ? await supabase
      .from("workout_plan_exercises")
      .select("exercise_id, position, target_sets, target_reps_min, target_reps_max, rest_seconds")
      .eq("plan_id", planId)
      .order("position", { ascending: true })
    : { data: null, error: null };
  if (planError) redirect("/musculacao");

  const { data: session, error } = await supabase
    .from("strength_sessions")
    .insert({ user_id: user.id, plan_id: planId })
    .select("id")
    .single();
  if (error || !session) redirect("/musculacao");

  if (planItems?.length) {
    const { error: itemsError } = await supabase.from("session_exercises").insert(
      planItems.map((item, position) => ({
        ...item,
        user_id: user.id,
        session_id: session.id,
        position,
      })),
    );
    if (itemsError) {
      await supabase.from("strength_sessions").delete().eq("id", session.id);
      redirect("/musculacao");
    }
  }

  revalidateActiveSessionPages();
  redirect(`/musculacao/sessao/${session.id}`);
}

export async function adicionarExercicioNaSessao(
  sessionId: string,
  _prev: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  const user = await getCurrentUser();
  const exerciseId = formData.get("exerciseId") as string;
  if (!exerciseId) return { ok: false, message: "Selecione um exercício." };

  const supabase = await createClient();
  const { data: ultimo } = await supabase
    .from("session_exercises")
    .select("position")
    .eq("session_id", sessionId)
    .order("position", { ascending: false })
    .limit(1)
    .maybeSingle();
  const position = (ultimo?.position ?? -1) + 1;

  const { error } = await supabase.from("session_exercises").insert({
    user_id: user.id,
    session_id: sessionId,
    exercise_id: exerciseId,
    position,
  });
  if (error) return { ok: false, message: "Não foi possível adicionar o exercício." };

  revalidatePath(`/musculacao/sessao/${sessionId}`);
  return { ok: true };
}

export async function registrarSerie(
  sessionExerciseId: string,
  _prev: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  const user = await getCurrentUser();
  const parsed = logSetSchema.safeParse({
    weightKg: formData.get("weightKg"),
    reps: formData.get("reps"),
  });
  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message ?? "Dados inválidos." };
  }

  const supabase = await createClient();
  const { data: se } = await supabase
    .from("session_exercises")
    .select("id, session_id")
    .eq("id", sessionExerciseId)
    .single();
  if (!se) return { ok: false, message: "Exercício da sessão não encontrado." };

  const { data: ultima } = await supabase
    .from("sets")
    .select("set_number, completed_at")
    .eq("session_exercise_id", sessionExerciseId)
    .order("set_number", { ascending: false })
    .limit(1)
    .maybeSingle();

  const now = new Date();
  const setNumber = (ultima?.set_number ?? 0) + 1;
  // Descanso real = tempo desde a conclusão da série anterior (null na 1ª).
  const restSecondsTaken = ultima
    ? Math.max(0, Math.round((now.getTime() - new Date(ultima.completed_at).getTime()) / 1000))
    : null;

  const { error } = await supabase.from("sets").insert({
    user_id: user.id,
    session_exercise_id: sessionExerciseId,
    set_number: setNumber,
    weight_kg: parsed.data.weightKg,
    reps: parsed.data.reps,
    completed_at: now.toISOString(),
    rest_seconds_taken: restSecondsTaken,
  });
  if (error) return { ok: false, message: "Não foi possível registrar a série." };

  revalidatePath(`/musculacao/sessao/${se.session_id}`);
  return { ok: true };
}

export async function excluirSessao(sessionId: string): Promise<ActionResult> {
  await getCurrentUser();
  const supabase = await createClient();
  const { error } = await supabase.from("strength_sessions").delete().eq("id", sessionId);
  if (error) return { ok: false, message: "Não foi possível excluir o treino." };
  revalidatePath("/historico");
  return { ok: true };
}

export async function finalizarSessao(sessionId: string): Promise<ActionResult> {
  await getCurrentUser();
  const supabase = await createClient();
  const { error } = await supabase
    .from("strength_sessions")
    .update({ finished_at: new Date().toISOString() })
    .eq("id", sessionId);
  if (error) return { ok: false, message: "Não foi possível finalizar a sessão." };
  revalidateActiveSessionPages();
  redirect("/musculacao");
}
