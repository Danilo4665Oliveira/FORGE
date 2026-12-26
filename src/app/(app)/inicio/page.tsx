import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { BarChart3, ChevronRight, Dumbbell, Footprints, History } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { getCurrentUser } from "@/lib/auth/dal";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Início" };

const modules = [
  {
    title: "Musculação",
    description: "Monte sua rotina e acompanhe cada série.",
    icon: Dumbbell,
    accent: "border-t-primary bg-primary/12 text-primary",
    actions: [
      { href: "/musculacao", label: "Iniciar treino" },
      { href: "/fichas", label: "Minhas fichas" },
      { href: "/exercicios", label: "Biblioteca de exercícios" },
    ],
  },
  {
    title: "Corrida",
    description: "Alterne corrida e caminhada no seu ritmo.",
    icon: Footprints,
    accent: "border-t-brand-accent bg-brand-accent/12 text-brand-accent",
    actions: [
      { href: "/corrida", label: "Minhas corridas" },
      { href: "/corrida/treinos", label: "Treinos intervalados" },
      { href: "/corrida/nova", label: "Registrar corrida" },
    ],
  },
];

const shortcuts = [
  { href: "/historico", label: "Histórico", detail: "Treinos e corridas", icon: History },
  { href: "/estatisticas", label: "Estatísticas", detail: "Sua evolução", icon: BarChart3 },
];

export default function InicioPage() {
  return (
    <div className="grid gap-7">
      <header className="grid gap-2 rounded-2xl border bg-card bg-[radial-gradient(ellipse_at_top_right,color-mix(in_srgb,var(--primary)_9%,transparent),transparent_65%)] p-5 md:p-7">
        <p className="font-mono text-xs font-semibold tracking-[0.2em] text-primary uppercase">
          Central de treino
        </p>
        <Suspense fallback={<p className="text-sm text-muted-foreground">Carregando…</p>}>
          <Saudacao />
        </Suspense>
        <p className="text-sm text-muted-foreground">O que vamos treinar hoje?</p>
      </header>

      <section className="grid gap-3" aria-labelledby="modulos">
        <h2 id="modulos" className="text-sm font-semibold">Escolha seu treino</h2>
        <div className="grid gap-4 md:grid-cols-2">
          {modules.map(({ title, description, icon: Icon, accent, actions }) => (
            <article key={title} className="overflow-hidden rounded-2xl border bg-card">
              <div className={cn("flex flex-col items-start gap-3 border-t-2 p-4", accent)}>
                <span className="grid size-10 place-items-center rounded-lg bg-background/65">
                  <Icon className="size-5" aria-hidden />
                </span>
                <div className="grid gap-1">
                  <h3 className="text-xl font-bold tracking-tight text-foreground">{title}</h3>
                  <p className="text-sm text-muted-foreground">{description}</p>
                </div>
              </div>
              <ul className="grid gap-2 p-3">
                {actions.map(({ href, label }) => (
                  <li key={href}>
                    <Link
                      href={href}
                      className={cn(
                        buttonVariants({ variant: "outline" }),
                        "h-auto min-h-11 w-full justify-between gap-2 rounded-xl px-3 py-2 text-left whitespace-normal",
                      )}
                    >
                      {label}
                      <ChevronRight className="size-4 shrink-0 text-muted-foreground" aria-hidden />
                    </Link>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>

      <section className="grid gap-3" aria-labelledby="progresso">
        <h2 id="progresso" className="text-sm font-semibold">Seu progresso</h2>
        <div className="grid gap-2 md:grid-cols-2">
          {shortcuts.map(({ href, label, detail, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className={cn(
                buttonVariants({ variant: "outline" }),
                "h-auto w-full justify-start gap-3 rounded-xl p-3 text-left whitespace-normal",
              )}
            >
              <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-background">
                <Icon className="size-4 text-primary" aria-hidden />
              </span>
              <span className="flex-1">
                <span className="block text-sm font-semibold">{label}</span>
                <span className="block text-xs text-muted-foreground">{detail}</span>
              </span>
              <ChevronRight className="size-4 text-muted-foreground" aria-hidden />
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}

async function Saudacao() {
  const user = await getCurrentUser();
  const nome =
    (user.user_metadata?.display_name as string | undefined)?.trim() ||
    user.email ||
    "atleta";

  return <h1 className="text-2xl font-bold tracking-tight wrap-anywhere md:text-4xl">Olá, {nome}</h1>;
}
