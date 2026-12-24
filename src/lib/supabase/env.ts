// Lê as variáveis públicas do Supabase. Retorna null se não estiverem
// configuradas, permitindo que o app rode localmente antes de a Etapa 1
// ter um projeto Supabase (decisão "código local primeiro"). Quando null,
// a autenticação fica inativa e nenhuma rota é protegida.
export function supabaseEnv(): { url: string; anonKey: string } | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) return null;
  return { url, anonKey };
}
