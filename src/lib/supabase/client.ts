import { createBrowserClient } from "@supabase/ssr";
import { supabaseEnv } from "./env";

// Cliente Supabase para código que roda no navegador (Client Components).
// Lê apenas variáveis públicas (NEXT_PUBLIC_*).
export function createClient() {
  const env = supabaseEnv();
  if (!env) {
    throw new Error(
      "Supabase não configurado: defina NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_ANON_KEY.",
    );
  }
  return createBrowserClient(env.url, env.anonKey);
}
