import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { supabaseEnv } from "./env";

// Prefixos que exigem sessão. Rotas futuras já ficam protegidas.
const PROTECTED_PREFIXES = [
  "/inicio",
  "/exercicios",
  "/fichas",
  "/musculacao",
  "/corrida",
  "/historico",
  "/estatisticas",
  "/configuracoes",
];

// Páginas de autenticação. Usuário já logado é levado para dentro do app,
// exceto na redefinição de senha (acessada com sessão de recuperação).
const AUTH_PAGES = ["/login", "/cadastro", "/recuperar-senha"];

function isProtected(pathname: string) {
  return PROTECTED_PREFIXES.some(
    (p) => pathname === p || pathname.startsWith(`${p}/`),
  );
}

/**
 * Renova a sessão do Supabase a cada requisição e aplica o controle de acesso.
 * IMPORTANTE: não inserir lógica entre a criação do client e `getUser()`,
 * e sempre retornar o `supabaseResponse` para preservar os cookies.
 */
export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });

  // Sem Supabase configurado (decisão "código local primeiro"): o app roda
  // sem autenticação e nenhuma rota é protegida.
  const env = supabaseEnv();
  if (!env) {
    return supabaseResponse;
  }

  const supabase = createServerClient(env.url, env.anonKey, {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          for (const { name, value } of cookiesToSet) {
            request.cookies.set(name, value);
          }
          supabaseResponse = NextResponse.next({ request });
          for (const { name, value, options } of cookiesToSet) {
            supabaseResponse.cookies.set(name, value, options);
          }
        },
      },
    },
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { pathname } = request.nextUrl;

  if (!user && isProtected(pathname)) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set("redirecionar", pathname);
    return NextResponse.redirect(url);
  }

  if (user && AUTH_PAGES.includes(pathname)) {
    const url = request.nextUrl.clone();
    url.pathname = "/inicio";
    url.search = "";
    return NextResponse.redirect(url);
  }

  return supabaseResponse;
}
