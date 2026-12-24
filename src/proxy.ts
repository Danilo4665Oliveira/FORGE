import type { NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/proxy";

// Proxy do Next.js (antigo "middleware", renomeado na v16). Roda no runtime
// Node. Renova a sessão do Supabase e protege as rotas da aplicação.
export async function proxy(request: NextRequest) {
  return updateSession(request);
}

export const config = {
  matcher: [
    /*
     * Todas as rotas, menos:
     * - _next/static, _next/image
     * - arquivos estáticos (favicon, ícones, manifest, imagens)
     */
    "/((?!_next/static|_next/image|favicon.ico|icon-|apple-icon|manifest.webmanifest|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
