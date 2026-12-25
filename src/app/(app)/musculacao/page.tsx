import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { Dumbbell, Play } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button, buttonVariants } from "@/components/ui/button";
import { getActiveSession } from "@/features/sessions/queries";
import { iniciarSessao } from "@/features/sessions/actions";
import { listPlans, type PlanSummary } from "@/features/plans/queries";
import { getTodayDayOfWeek, WEEKDAY_SHORT_LABELS } from "@/features/plans/schedule";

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

  const today = getTodayDayOfWeek();
  const todaysPlans = fichas.filter((plan) => plan.day_of_week === today);
  const otherPlans = fichas.filter((plan) => plan.day_of_week !== today);

  return (
    <div className="grid gap-6">
      <section className="grid gap-3">
        <h2 className="text-base font-semibold">Treino de hoje</h2>
        {todaysPlans.length > 0 ? (
          <ul className="grid gap-2">
            {todaysPlans.map((plan) => <PlanOption key={plan.id} plan={plan} today />)}
          </ul>
        ) : (
          <p className="text-sm text-muted-foreground">Nenhuma ficha programada para hoje.</p>
        )}
        {fichas.length === 0 && (
          <Link href="/fichas" className="text-sm font-medium text-primary">
            Montar semana ou escolher um treino pré-pronto
          </Link>
        )}
      </section>

      {otherPlans.length > 0 && (
        <section className="grid gap-2">
          <h2 className="text-sm font-medium text-muted-foreground">Outras fichas</h2>
          <ul className="grid gap-2">
            {otherPlans.map((plan) => <PlanOption key={plan.id} plan={plan} />)}
          </ul>
        </section>
      )}

      <form action={iniciarSessao}>
        <Button type="submit" variant="outline" className="w-full">
          <Play className="size-4" aria-hidden />
          Iniciar treino em branco
        </Button>
      </form>
    </div>
  );
}

function PlanOption({ plan, today = false }: { plan: PlanSummary; today?: boolean }) {
  return (
    <li className={cn("grid gap-3 rounded-lg border bg-card p-3", today && "border-primary")}>
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-sm font-medium">{plan.name}</p>
          <p className="text-xs text-muted-foreground">
            {plan.exercise_count} {plan.exercise_count === 1 ? "exercício" : "exercícios"}
          </p>
        </div>
        {plan.day_of_week !== null && (
          <span className="rounded-md border px-2 py-1 text-xs text-muted-foreground">
            {WEEKDAY_SHORT_LABELS[plan.day_of_week]}
          </span>
        )}
      </div>
      <form action={iniciarSessao}>
        <input type="hidden" name="planId" value={plan.id} />
        <Button type="submit" size="sm" variant={today ? "default" : "secondary"} className="w-full">
          {today ? "Iniciar treino de hoje" : "Iniciar"}
        </Button>
      </form>
    </li>
  );
}
