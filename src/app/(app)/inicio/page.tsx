import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { Dumbbell, Footprints } from "lucide-react";
import { getCurrentUser } from "@/lib/auth/dal";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata: Metadata = { title: "Início" };

export default function InicioPage() {
  return (
    <div className="grid gap-6">
      {/* Leitura de sessão em tempo de requisição: fica atrás de <Suspense>
          por causa do Cache Components. */}
      <Suspense fallback={<p className="text-sm text-muted-foreground">Carregando…</p>}>
        <Saudacao />
      </Suspense>

      <section className="grid gap-4" aria-label="Módulos">
        <Card>
          <CardHeader className="flex-row items-center gap-3 space-y-0">
            <span className="flex size-10 items-center justify-center rounded-lg bg-primary/15 text-primary">
              <Dumbbell className="size-5" aria-hidden />
            </span>
            <CardTitle className="text-base">Musculação</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-1 text-sm">
            <Link href="/musculacao" className="text-primary underline underline-offset-4">
              Iniciar treino
            </Link>
            <Link href="/fichas" className="text-primary underline underline-offset-4">
              Minhas fichas
            </Link>
            <Link href="/exercicios" className="text-primary underline underline-offset-4">
              Biblioteca de exercícios
            </Link>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex-row items-center gap-3 space-y-0">
            <span className="flex size-10 items-center justify-center rounded-lg bg-brand-accent/15 text-brand-accent">
              <Footprints className="size-5" aria-hidden />
            </span>
            <CardTitle className="text-base">Corrida</CardTitle>
          </CardHeader>
          <CardContent className="text-sm">
            <Link href="/corrida" className="text-brand-accent underline underline-offset-4">
              Minhas corridas
            </Link>
          </CardContent>
        </Card>
      </section>

      <div className="grid gap-2">
        <Link
          href="/historico"
          className="flex items-center justify-between rounded-lg border bg-card px-4 py-3 text-sm font-medium"
        >
          Histórico
          <span className="text-xs text-muted-foreground">treinos e corridas</span>
        </Link>
        <Link
          href="/estatisticas"
          className="flex items-center justify-between rounded-lg border bg-card px-4 py-3 text-sm font-medium"
        >
          Estatísticas
          <span className="text-xs text-muted-foreground">sua evolução</span>
        </Link>
      </div>
    </div>
  );
}

async function Saudacao() {
  const user = await getCurrentUser();
  const nome =
    (user.user_metadata?.display_name as string | undefined)?.trim() ||
    user.email ||
    "atleta";
  return (
    <header className="grid gap-1">
      <h1 className="text-xl font-semibold">Olá, {nome}</h1>
      <p className="text-sm text-muted-foreground">Pronto para treinar?</p>
    </header>
  );
}
