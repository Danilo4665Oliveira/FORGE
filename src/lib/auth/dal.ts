import "server-only";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { supabaseEnv } from "@/lib/supabase/env";

// Camada de acesso a dados de autenticação (DAL). Centraliza a leitura da
// sessão no servidor. Com Cache Components, quem chama deve estar atrás de
// um <Suspense> (a leitura de cookies acontece em tempo de requisição).

export async function getOptionalUser() {
  // Sem Supabase configurado: trata como não autenticado.
  if (!supabaseEnv()) return null;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user;
}

export async function getCurrentUser() {
  const user = await getOptionalUser();
  if (!user) {
    redirect("/login");
  }
  return user;
}
