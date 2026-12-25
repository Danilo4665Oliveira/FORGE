import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getPlan } from "@/features/plans/queries";
import { listExercises } from "@/features/exercises/queries";
import { adicionarExercicio, atualizarExercicioDaFicha, editarFicha } from "@/features/plans/actions";
import { formatPlanPrescription } from "@/features/plans/schedule";
import { PlanForm } from "@/features/plans/components/plan-form";
import { ActiveSessionBanner, StartPlanForm } from "@/features/plans/components/plan-session-controls";
import { AddExerciseForm } from "@/features/plans/components/add-exercise-form";
import { RemoveItemButton } from "@/features/plans/components/remove-item-button";
import { ReorderItemButtons } from "@/features/plans/components/reorder-item-buttons";
import { DeletePlanButton } from "@/features/plans/components/delete-plan-button";
import { getActiveSession } from "@/features/sessions/queries";

export const metadata: Metadata = { title: "Ficha" };

export default function FichaPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <div className="grid gap-6">
      <Link href="/fichas" className="inline-flex items-center gap-1 text-sm text-muted-foreground">
        <ArrowLeft className="size-4" aria-hidden />
        Fichas
      </Link>
      <Suspense fallback={<p className="text-sm text-muted-foreground">Carregando…</p>}>
        <ConteudoFicha params={params} />
      </Suspense>
    </div>
  );
}

async function ConteudoFicha({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [plan, exercicios, activeSession] = await Promise.all([
    getPlan(id), listExercises(), getActiveSession(),
  ]);
  if (!plan) notFound();

  const editar = editarFicha.bind(null, id);
  const adicionar = adicionarExercicio.bind(null, id);

  return (
    <div className="grid gap-8">
      <section className="grid gap-3">
        <header className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-xl font-semibold">Editar ficha</h1>
          <StartPlanForm planId={id} hasActiveSession={!!activeSession} label="Iniciar treino" />
        </header>
        <ActiveSessionBanner sessionId={activeSession?.id ?? null} />
        <PlanForm
          action={editar}
          defaultValues={{ nome: plan.name, notes: plan.notes, dayOfWeek: plan.day_of_week }}
          submitLabel="Salvar"
        />
      </section>

      <section className="grid gap-3">
        <h2 className="text-sm font-medium text-muted-foreground">Exercícios da ficha</h2>
        {plan.exercises.length === 0 ? (
          <p className="text-sm text-muted-foreground">Nenhum exercício ainda.</p>
        ) : (
          <ul className="grid gap-2">
            {plan.exercises.map((item, index) => (
              <li
                key={item.id}
                className="grid gap-2 rounded-lg border bg-card px-3 py-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-sm font-medium">{item.exercise?.name ?? "Exercício"}</p>
                    <p className="text-xs text-muted-foreground">
                      {formatPlanPrescription(item.target_sets, item.target_reps_min, item.target_reps_max, item.rest_seconds)}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center">
                    <ReorderItemButtons planId={id} itemId={item.id} first={index === 0} last={index === plan.exercises.length - 1} />
                    <RemoveItemButton planId={id} itemId={item.id} />
                  </div>
                </div>
                <details>
                  <summary className="cursor-pointer text-xs text-primary">Editar metas</summary>
                  <div className="pt-3">
                    <AddExerciseForm
                      action={atualizarExercicioDaFicha.bind(null, id, item.id)}
                      prescription={{
                        exerciseId: item.exercise_id,
                        targetSets: item.target_sets,
                        repsMin: item.target_reps_min,
                        repsMax: item.target_reps_max,
                        restSeconds: item.rest_seconds,
                      }}
                    />
                  </div>
                </details>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="grid gap-3">
        <h2 className="text-sm font-medium text-muted-foreground">Adicionar exercício</h2>
        <AddExerciseForm action={adicionar} exercises={exercicios} />
      </section>

      <section className="border-t pt-6">
        <DeletePlanButton planId={id} />
      </section>
    </div>
  );
}
