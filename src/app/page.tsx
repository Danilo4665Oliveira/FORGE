import Link from "next/link";
import { ArrowRight, Dumbbell, Footprints } from "lucide-react";
import { cn } from "@/lib/utils";
import { AppLogo } from "@/components/shared/app-logo";
import { buttonVariants } from "@/components/ui/button";

export default function Home() {
  return (
    <main className="flex flex-1 flex-col bg-[radial-gradient(ellipse_at_top_right,color-mix(in_srgb,var(--primary)_10%,transparent),transparent_55%)]">
      <div className="mx-auto w-full max-w-2xl px-5 pt-8 pb-12 sm:pt-12 sm:pb-16">
        <header className="flex items-center justify-between gap-4 border-b pb-5">
          <h1><AppLogo className="text-2xl sm:text-3xl" /></h1>
          <Link href="/login" className={cn(buttonVariants({ variant: "outline" }), "min-h-10 px-4")}>
            Entrar
          </Link>
        </header>

        <section className="relative isolate overflow-hidden py-12 sm:py-16" aria-labelledby="treino">
          <div aria-hidden className="pointer-events-none absolute inset-y-4 -right-16 -z-10 flex -skew-x-20 gap-5 opacity-40">
            <span className="w-12 bg-linear-to-b from-transparent via-primary/15 to-transparent sm:w-24" />
            <span className="w-12 bg-linear-to-b from-transparent via-primary/25 to-transparent sm:w-24" />
            <span className="w-12 bg-linear-to-b from-transparent via-brand-accent/25 to-transparent sm:w-24" />
          </div>
          <div className="grid max-w-lg justify-items-start gap-4">
            <p className="flex items-center gap-2 font-mono text-xs font-semibold tracking-[0.16em] text-primary uppercase">
              <span className="h-0.5 w-5 bg-primary" aria-hidden />
              Musculação e corrida
            </p>
            <h2 id="treino" className="text-5xl leading-[0.95] font-black tracking-tighter sm:text-7xl">
              Treine com <span className="block text-primary">propósito.</span>
            </h2>
            <p className="max-w-sm text-base leading-relaxed text-muted-foreground">
              Planeje as fichas da semana, acompanhe suas séries e leve um cronômetro
              intervalado para a corrida.
            </p>
            <Link href="/cadastro" className={cn(buttonVariants(), "mt-2 min-h-12 gap-2 px-5 font-semibold")}>
              Criar conta
              <ArrowRight className="size-4" aria-hidden />
            </Link>
          </div>
        </section>

        <section className="grid gap-4 sm:grid-cols-2" aria-label="Modalidades">
          <article className="grid gap-3 rounded-2xl border border-t-2 border-t-primary bg-card p-5">
            <span className="grid size-10 place-items-center rounded-lg bg-primary/12 text-primary">
              <Dumbbell className="size-5" aria-hidden />
            </span>
            <div className="grid gap-1">
              <h2 className="text-lg font-bold">Musculação</h2>
              <p className="text-sm text-muted-foreground">
                Organize seus exercícios em fichas e acompanhe séries, cargas e descansos.
              </p>
            </div>
          </article>
          <article className="grid gap-3 rounded-2xl border border-t-2 border-t-brand-accent bg-card p-5">
            <span className="grid size-10 place-items-center rounded-lg bg-brand-accent/12 text-brand-accent">
              <Footprints className="size-5" aria-hidden />
            </span>
            <div className="grid gap-1">
              <h2 className="text-lg font-bold">Corrida</h2>
              <p className="text-sm text-muted-foreground">
                Alterne corrida e caminhada com treinos intervalados e acompanhe sua evolução.
              </p>
            </div>
          </article>
        </section>
      </div>
    </main>
  );
}
