import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { Dumbbell, Play } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button, buttonVariants } from "@/components/ui/button";
import { getActiveSession } from "@/features/sessions/queries";
import { iniciarSessao } from "@/features/sessions/actions";
import { listPlans } from "@/features/plans/queries";

export const metadata: Metadata = { title: "Musculação" };

export default function MusculacaoPage() {
  return (
    <div className="grid gap-6">
      <header>
        <h1 className="text-xl font-semibold">Musculação</h1>
        <p className="text-sm text-muted-foreground">Inicie um treino e registre suas séries.</p>
      </header>
      <Suspense fallback={<p className="text-sm text-muted-foreground">Carregando…</p>}>
        <Conteudo />
      </Suspense>
    </div>
  );
}

async function Conteudo() {
  const [ativa, fichas] = await Promise.all([getActiveSession(), listPlans()]);

  if (ativa) {
    return (
      <div className="grid gap-4 rounded-lg border bg-card p-4">
        <div className="flex items-center gap-2 text-sm">
          <Dumbbell className="size-5 text-primary" aria-hidden />
          <span className="font-medium">Treino em andamento</span>
        </div>
        <Link href={`/musculacao/sessao/${ativa.id}`} className={cn(buttonVariants())}>
          <Play className="size-4" aria-hidden />
          Continuar treino
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-6">
      <form action={iniciarSessao}>
        <Button type="submit" className="w-full">
          <Play className="size-4" aria-hidden />
          Iniciar treino em branco
        </Button>
      </form>

      {fichas.length > 0 && (
        <section className="grid gap-2">
          <h2 className="text-sm font-medium text-muted-foreground">Começar a partir de uma ficha</h2>
          <ul className="grid gap-2">
            {fichas.map((f) => (
              <li key={f.id}>
                <form action={iniciarSessao}>
                  <input type="hidden" name="planId" value={f.id} />
                  <button
                    type="submit"
                    className="flex w-full items-center justify-between gap-3 rounded-lg border bg-card px-3 py-3 text-left text-sm"
                  >
                    <span className="font-medium">{f.name}</span>
                    <span className="text-xs text-muted-foreground">
                      {f.exercise_count} {f.exercise_count === 1 ? "exercício" : "exercícios"}
                    </span>
                  </button>
                </form>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
