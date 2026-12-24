import Link from "next/link";
import { Dumbbell, Footprints } from "lucide-react";
import { cn } from "@/lib/utils";
import { AppLogo } from "@/components/shared/app-logo";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

// Página inicial da Etapa 0 (Fundação). Sem regra de negócio:
// serve para validar a stack, o tema escuro e a identidade visual.
export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-8 px-5 py-12">
      <header className="flex flex-col items-center gap-3 pt-8 text-center">
        <AppLogo className="text-4xl" />
        <h1 className="sr-only">FORGE</h1>
        <p className="text-balance text-sm text-muted-foreground">
          Acompanhamento de treinos de musculação e corrida.
        </p>
      </header>

      <div className="grid gap-3">
        <Link href="/cadastro" className={cn(buttonVariants(), "w-full")}>
          Criar conta
        </Link>
        <Link href="/login" className={cn(buttonVariants({ variant: "outline" }), "w-full")}>
          Entrar
        </Link>
      </div>

      <section className="grid gap-4" aria-label="Módulos">
        <Card>
          <CardHeader className="flex-row items-center gap-3 space-y-0">
            <span className="flex size-10 items-center justify-center rounded-lg bg-primary/15 text-primary">
              <Dumbbell className="size-5" aria-hidden />
            </span>
            <CardTitle className="text-base">Musculação</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            Fichas, sessões e séries em quilogramas. Em breve.
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex-row items-center gap-3 space-y-0">
            <span className="flex size-10 items-center justify-center rounded-lg bg-brand-accent/15 text-brand-accent">
              <Footprints className="size-5" aria-hidden />
            </span>
            <CardTitle className="text-base">Corrida</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            Corridas e treinos intervalados em quilômetros e min/km. Em breve.
          </CardContent>
        </Card>
      </section>

      <footer className="mt-auto pt-6 text-center text-xs text-muted-foreground">
        Fundação do projeto · tema escuro · PWA
      </footer>
    </main>
  );
}
