"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/auth/dal";
import { exerciseFormSchema } from "./schemas";

export type ActionResult = { ok: true } | { ok: false; message: string };

export async function criarExercicio(
  _prev: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  const user = await getCurrentUser();

  const parsed = exerciseFormSchema.safeParse({
    nome: formData.get("nome"),
    muscleGroup: formData.get("muscleGroup"),
    equipment: formData.get("equipment"),
    description: formData.get("description"),
  });
  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message ?? "Dados inválidos." };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("exercises").insert({
    origin: "user",
    owner_id: user.id,
    name: parsed.data.nome,
    muscle_group: parsed.data.muscleGroup,
    equipment: parsed.data.equipment ? parsed.data.equipment : null,
    description: parsed.data.description ? parsed.data.description : null,
  });

  if (error) {
    if (error.code === "23505") {
      return { ok: false, message: "Você já tem um exercício com esse nome." };
    }
    return { ok: false, message: "Não foi possível salvar o exercício." };
  }

  revalidatePath("/exercicios");
  return { ok: true };
}

export async function arquivarExercicio(id: string): Promise<ActionResult> {
  await getCurrentUser();
  const supabase = await createClient();
  // A RLS impede arquivar exercício que não seja do próprio usuário.
  const { error } = await supabase
    .from("exercises")
    .update({ archived_at: new Date().toISOString() })
    .eq("id", id)
    .eq("origin", "user");

  if (error) {
    return { ok: false, message: "Não foi possível arquivar o exercício." };
  }

  revalidatePath("/exercicios");
  return { ok: true };
}
