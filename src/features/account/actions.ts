"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/auth/dal";
import { profileFormSchema } from "./schemas";

export type ActionResult = { ok: true } | { ok: false; message: string };

export async function atualizarPerfil(
  _prev: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  const user = await getCurrentUser();
  const parsed = profileFormSchema.safeParse({ nome: formData.get("nome") });
  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message ?? "Dados inválidos." };
  }
  const nome = parsed.data.nome ? parsed.data.nome : null;

  const supabase = await createClient();
  const { error: pErr } = await supabase
    .from("profiles")
    .update({ display_name: nome })
    .eq("id", user.id);
  if (pErr) return { ok: false, message: "Não foi possível salvar o perfil." };

  // Mantém o metadado do auth em sincronia (usado na saudação).
  await supabase.auth.updateUser({ data: { display_name: nome } });

  revalidatePath("/", "layout");
  return { ok: true };
}

export async function excluirConta(): Promise<ActionResult> {
  const supabase = await createClient();
  const { error } = await supabase.rpc("delete_current_user");
  if (error) {
    return { ok: false, message: "Não foi possível excluir a conta. Tente novamente." };
  }
  await supabase.auth.signOut();
  revalidatePath("/", "layout");
  redirect("/");
}
