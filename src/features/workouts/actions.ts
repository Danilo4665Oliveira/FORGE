"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/auth/dal";
import { buildIntervalSegments, formatTargetDistanceNote } from "./builder";
import { quickIntervalSchema, segmentFormSchema, workoutFormSchema } from "./schemas";

export type ActionResult = { ok: true } | { ok: false; message: string };

export async function criarTreino(
  _prev: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  const user = await getCurrentUser();
  const parsed = workoutFormSchema.safeParse({
    nome: formData.get("nome"),
    notes: formData.get("notes"),
  });
  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message ?? "Dados inválidos." };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("running_workouts")
    .insert({ user_id: user.id, name: parsed.data.nome, notes: parsed.data.notes || null })
    .select("id")
    .single();
  if (error || !data) return { ok: false, message: "Não foi possível criar o treino." };

  revalidatePath("/corrida/treinos");
  redirect(`/corrida/treinos/${data.id}`);
}

export async function excluirTreino(workoutId: string): Promise<ActionResult> {
  await getCurrentUser();
  const supabase = await createClient();
  const { error } = await supabase.from("running_workouts").delete().eq("id", workoutId);
  if (error) return { ok: false, message: "Não foi possível excluir o treino." };
  revalidatePath("/corrida/treinos");
  redirect("/corrida/treinos");
}

export async function criarTreinoIntervalado(
  _prev: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  const user = await getCurrentUser();
  const parsed = quickIntervalSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message ?? "Dados inválidos." };
  }

  const { nome, targetDistanceKm, intent } = parsed.data;
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("running_workouts")
    .insert({ user_id: user.id, name: nome, notes: formatTargetDistanceNote(targetDistanceKm) })
    .select("id")
    .single();
  if (error || !data) return { ok: false, message: "Não foi possível criar o treino." };

  const segments = buildIntervalSegments(parsed.data).map((segment, position) => ({
    ...segment,
    position,
    workout_id: data.id,
    user_id: user.id,
  }));
  const { error: segmentError } = await supabase.from("running_workout_segments").insert(segments);
  if (segmentError) {
    const { error: cleanupError } = await supabase.from("running_workouts").delete().eq("id", data.id);
    if (cleanupError) revalidatePath("/corrida/treinos");
    return { ok: false, message: "Não foi possível adicionar os segmentos ao treino." };
  }

  revalidatePath("/corrida/treinos");
  redirect(`/corrida/treinos/${data.id}${intent === "executar" ? "/executar" : ""}`);
}

export async function adicionarSegmento(
  workoutId: string,
  _prev: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  const user = await getCurrentUser();
  const parsed = segmentFormSchema.safeParse({
    kind: formData.get("kind"),
    mode: formData.get("mode"),
    minutos: formData.get("minutos"),
    segundos: formData.get("segundos"),
    distanceKm: formData.get("distanceKm"),
  });
  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message ?? "Dados inválidos." };
  }

  const porTempo = parsed.data.mode === "tempo";
  const durationSeconds = porTempo ? parsed.data.minutos * 60 + parsed.data.segundos : null;
  const distanceKm = porTempo ? null : parsed.data.distanceKm;

  const supabase = await createClient();
  const { data: ultimo } = await supabase
    .from("running_workout_segments")
    .select("position")
    .eq("workout_id", workoutId)
    .order("position", { ascending: false })
    .limit(1)
    .maybeSingle();
  const position = (ultimo?.position ?? -1) + 1;

  const { error } = await supabase.from("running_workout_segments").insert({
    user_id: user.id,
    workout_id: workoutId,
    position,
    kind: parsed.data.kind,
    duration_seconds: durationSeconds,
    distance_km: distanceKm,
  });
  if (error) return { ok: false, message: "Não foi possível adicionar o segmento." };

  revalidatePath(`/corrida/treinos/${workoutId}`);
  return { ok: true };
}

export async function removerSegmento(
  workoutId: string,
  segmentId: string,
): Promise<ActionResult> {
  await getCurrentUser();
  const supabase = await createClient();
  const { error } = await supabase
    .from("running_workout_segments")
    .delete()
    .eq("id", segmentId);
  if (error) return { ok: false, message: "Não foi possível remover o segmento." };
  revalidatePath(`/corrida/treinos/${workoutId}`);
  return { ok: true };
}

// Salva a execução de um treino intervalado como uma corrida.
export async function salvarCorridaIntervalada(
  workoutId: string,
  distanceKm: number,
  durationSeconds: number,
  startedAtIso?: string,
): Promise<ActionResult> {
  const user = await getCurrentUser();
  if (!(distanceKm > 0) || !(durationSeconds > 0)) {
    return { ok: false, message: "Distância e duração devem ser maiores que zero." };
  }
  const parsedStart = typeof startedAtIso === "string" ? Date.parse(startedAtIso) : NaN;
  const startedAt = Number.isFinite(parsedStart) ? parsedStart : Date.now() - durationSeconds * 1000;
  const supabase = await createClient();
  const { error } = await supabase.from("running_activities").insert({
    user_id: user.id,
    running_workout_id: workoutId,
    started_at: new Date(startedAt).toISOString(),
    distance_km: distanceKm,
    duration_seconds: Math.round(durationSeconds),
    source: "interval",
  });
  if (error) return { ok: false, message: "Não foi possível salvar a corrida." };
  revalidatePath("/corrida");
  redirect("/corrida");
}
