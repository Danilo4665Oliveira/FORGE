"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import {
  cadastroSchema,
  loginSchema,
  recuperarSenhaSchema,
  redefinirSenhaSchema,
} from "./schemas";

export type ActionResult = { ok: true; message?: string } | { ok: false; message: string };

function siteUrl() {
  return process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
}

function destinoSeguro(valor: FormDataEntryValue | null): string {
  // Só aceita caminhos internos, evitando open redirect.
  const alvo = typeof valor === "string" ? valor : "";
  return alvo.startsWith("/") && !alvo.startsWith("//") ? alvo : "/inicio";
}

export async function entrar(_prev: ActionResult | null, formData: FormData): Promise<ActionResult> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    senha: formData.get("senha"),
  });
  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message ?? "Dados inválidos." };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.senha,
  });
  if (error) {
    return { ok: false, message: "E-mail ou senha inválidos." };
  }

  revalidatePath("/", "layout");
  redirect(destinoSeguro(formData.get("redirecionar")));
}

export async function cadastrar(_prev: ActionResult | null, formData: FormData): Promise<ActionResult> {
  const parsed = cadastroSchema.safeParse({
    nome: formData.get("nome"),
    email: formData.get("email"),
    senha: formData.get("senha"),
    confirmarSenha: formData.get("confirmarSenha"),
  });
  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message ?? "Dados inválidos." };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.senha,
    options: {
      emailRedirectTo: `${siteUrl()}/inicio`,
      data: parsed.data.nome ? { display_name: parsed.data.nome } : undefined,
    },
  });
  if (error) {
    return { ok: false, message: "Não foi possível concluir o cadastro. Tente novamente." };
  }

  // Confirmação de e-mail está ativa: o usuário precisa confirmar antes de entrar.
  return {
    ok: true,
    message: "Cadastro criado. Enviamos um e-mail de confirmação — verifique sua caixa de entrada.",
  };
}

export async function recuperarSenha(
  _prev: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  const parsed = recuperarSenhaSchema.safeParse({ email: formData.get("email") });
  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message ?? "E-mail inválido." };
  }

  const supabase = await createClient();
  await supabase.auth.resetPasswordForEmail(parsed.data.email, {
    redirectTo: `${siteUrl()}/redefinir-senha`,
  });

  // Resposta neutra: não revela se o e-mail existe.
  return {
    ok: true,
    message: "Se houver uma conta com esse e-mail, enviamos as instruções de recuperação.",
  };
}

export async function redefinirSenha(
  _prev: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  const parsed = redefinirSenhaSchema.safeParse({
    senha: formData.get("senha"),
    confirmarSenha: formData.get("confirmarSenha"),
  });
  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message ?? "Dados inválidos." };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password: parsed.data.senha });
  if (error) {
    return {
      ok: false,
      message: "Não foi possível redefinir a senha. O link pode ter expirado.",
    };
  }

  revalidatePath("/", "layout");
  redirect("/inicio");
}

export async function sair() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  revalidatePath("/", "layout");
  redirect("/login");
}
