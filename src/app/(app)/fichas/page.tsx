import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";
import { ApplyTemplateButton } from "@/features/plans/components/apply-template-button";
import { ActiveSessionBanner, StartPlanForm } from "@/features/plans/components/plan-session-controls";
import { listPlans, type PlanSummary } from "@/features/plans/queries";
import { getTodayDayOfWeek, groupPlansByWeekday, WEEKDAY_LABELS, WEEKDAY_SHORT_LABELS, WEEKDAYS_ORDER } from "@/features/plans/schedule";
import { WEEKLY_TEMPLATES } from "@/features/plans/templates";
import { getActiveSession } from "@/features/sessions/queries";

export const metadata: Metadata = { title: "Fichas" };

export default function FichasPage() {
  return (
    <div className="grid gap-6">
      <header className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold">Fichas de treino</h1>
          <p className="text-sm text-muted-foreground">Monte e organize seus treinos.</p>
        </div>
        <Link href="/fichas/nova" className={cn(buttonVariants({ size: "sm" }))}>
          <Plus className="size-4" aria-hidden />
          Nova
        </Link>
      </header>

      <Suspense fallback={<p className="text-sm text-muted-foreground">Carregando…</p>}>
        <ListaFichas />
      </Suspense>
    </div>
  );
}

async function ListaFichas() {
  const [plans, activeSession] = await Promise.all([listPlans(), getActiveSession()]);
  const { byDay, unscheduled } = groupPlansByWeekday(plans);
  const today = getTodayDayOfWeek();

  return (
    <>
      <ActiveSessionBanner sessionId={activeSession?.id ?? null} />
      <section className="grid gap-3">
        <h2 className="text-base font-semibold">Sua semana</h2>
        {WEEKDAYS_ORDER.map((day) => (
          <div key={day} className={cn("grid gap-2 rounded-lg border bg-card p-3", day === today && "border-primary")}>
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-semibold">
                {WEEKDAY_LABELS[day]}
                {day === today && <span className="ml-2 text-xs text-primary">Hoje</span>}
              </h3>
              {byDay[day].length === 0 && (
                <Link href={`/fichas/nova?dia=${day}`} className={cn(buttonVariants({ variant: "ghost", size: "sm" }))}>
                  + Montar
                </Link>
              )}
            </div>
            {byDay[day].length > 0 && <PlanList plans={byDay[day]} hasActiveSession={!!activeSession} />}
          </div>
        ))}
      </section>

      {unscheduled.length > 0 && (
        <section className="grid gap-2">
          <h2 className="text-base font-semibold">Sem dia definido</h2>
          <PlanList plans={unscheduled} hasActiveSession={!!activeSession} />
        </section>
      )}

      <section className="grid gap-3">
        <h2 className="text-base font-semibold">Treinos pré-prontos</h2>
        <ul className="grid gap-2">
          {WEEKLY_TEMPLATES.map((template) => (
            <li key={template.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border bg-card p-3">
              <div>
                <p className="text-sm font-medium">{template.name}</p>
                <p className="text-xs text-muted-foreground">
                  {template.days.map((day) => WEEKDAY_SHORT_LABELS[day.dayOfWeek]).join(" · ")}
                </p>
              </div>
              <ApplyTemplateButton templateId={template.id} />
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}

function PlanList({ plans, hasActiveSession }: { plans: PlanSummary[]; hasActiveSession: boolean }) {
  return (
    <ul className="grid gap-2">
      {plans.map((plan) => (
        <li key={plan.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border bg-card p-3">
          <div className="min-w-0">
            <p className="text-sm font-medium">{plan.name}</p>
            <p className="text-xs text-muted-foreground">
              {plan.exercise_count} {plan.exercise_count === 1 ? "exercício" : "exercícios"}
            </p>
          </div>
          <div className="flex items-center gap-1">
            <Link href={`/fichas/${plan.id}`} className={cn(buttonVariants({ variant: "ghost", size: "sm" }))}>
              Editar
            </Link>
            <StartPlanForm planId={plan.id} hasActiveSession={hasActiveSession} label="Iniciar" />
          </div>
        </li>
      ))}
    </ul>
  );
}
