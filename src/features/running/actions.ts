"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/auth/dal";
import { runFormSchema } from "./schemas";

export type ActionResult = { ok: true } | { ok: false; message: string };

export async function criarCorrida(
  _prev: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  const user = await getCurrentUser();
  const parsed = runFormSchema.safeParse({
    distanceKm: formData.get("distanceKm"),
    durationMin: formData.get("durationMin"),
    durationSec: formData.get("durationSec"),
    startedAt: formData.get("startedAt"),
    notes: formData.get("notes"),
  });
  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message ?? "Dados inválidos." };
  }

  const durationSeconds = parsed.data.durationMin * 60 + parsed.data.durationSec;
  const startedAt = new Date(parsed.data.startedAt);
  if (Number.isNaN(startedAt.getTime())) {
    return { ok: false, message: "Data inválida." };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("running_activities").insert({
    user_id: user.id,
    started_at: startedAt.toISOString(),
    distance_km: parsed.data.distanceKm,
    duration_seconds: durationSeconds,
    source: "manual",
    notes: parsed.data.notes ? parsed.data.notes : null,
  });
  if (error) {
    return { ok: false, message: "Não foi possível salvar a corrida." };
  }

  revalidatePath("/corrida");
  redirect("/corrida");
}

export async function excluirCorrida(id: string): Promise<ActionResult> {
  await getCurrentUser();
  const supabase = await createClient();
  const { error } = await supabase.from("running_activities").delete().eq("id", id);
  if (error) return { ok: false, message: "Não foi possível excluir a corrida." };
  revalidatePath("/corrida");
  return { ok: true };
}
