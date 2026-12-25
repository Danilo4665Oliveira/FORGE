import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { formatWeight } from "@/lib/units";
import { cn } from "@/lib/utils";
import { formatPlanPrescription, WEEKDAY_LABELS } from "@/features/plans/schedule";
import { getSession } from "@/features/sessions/queries";
import { listExercises } from "@/features/exercises/queries";
import { adicionarExercicioNaSessao, registrarSerie } from "@/features/sessions/actions";
import { LogSetForm } from "@/features/sessions/components/log-set-form";
import { AddSessionExerciseForm } from "@/features/sessions/components/add-session-exercise-form";
import { FinishSessionButton } from "@/features/sessions/components/finish-session-button";
import { RestTimer } from "@/features/sessions/components/rest-timer";

export const metadata: Metadata = { title: "Treino" };

export default function SessaoPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <div className="grid gap-6 pb-4">
      <Link href="/musculacao" className="inline-flex items-center gap-1 text-sm text-muted-foreground">
        <ArrowLeft className="size-4" aria-hidden />
        Musculação
      </Link>
      <Suspense fallback={<p className="text-sm text-muted-foreground">Carregando…</p>}>
        <Conteudo params={params} />
      </Suspense>
    </div>
  );
}

async function Conteudo({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [sessao, exercicios] = await Promise.all([getSession(id), listExercises()]);
  if (!sessao) notFound();

  const finalizada = sessao.finished_at !== null;
  const adicionar = adicionarExercicioNaSessao.bind(null, id);
  const progress = sessao.exercises.reduce(({ completed, total }, item) => {
    const target = item.target_sets ?? 0;
    return { completed: completed + Math.min(item.sets.length, target), total: total + target };
  }, { completed: 0, total: 0 });

  return (
    <div className="grid gap-6">
      <header className="grid gap-1">
        <h1 className="text-xl font-semibold">{finalizada ? "Treino finalizado" : "Treino"}</h1>
        {sessao.plan && (
          <p className="text-sm font-medium">
            {sessao.plan.name}
            {sessao.plan.day_of_week !== null && ` · ${WEEKDAY_LABELS[sessao.plan.day_of_week]}`}
          </p>
        )}
        {progress.total > 0 && (
          <p className="text-sm text-primary">{progress.completed}/{progress.total} séries concluídas</p>
        )}
      </header>

      {sessao.exercises.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          Nenhum exercício na sessão.{!finalizada && " Adicione um abaixo."}
        </p>
      ) : (
        <div className="grid gap-5">
          {sessao.exercises.map((item) => {
            const lastSet = item.sets.at(-1);
            const restSeconds = item.rest_seconds ?? 90;
            return (
              <section key={item.id} className="grid gap-3 rounded-lg border bg-card p-3">
                <h2 className="text-sm font-semibold">{item.exercise?.name ?? "Exercício"}</h2>

                {item.target_sets !== null && (
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                    {item.target_reps_min !== null && (
                      <p>Meta: {formatPlanPrescription(
                        item.target_sets,
                        item.target_reps_min,
                        item.target_reps_max ?? item.target_reps_min,
                        restSeconds,
                      )}</p>
                    )}
                    <p className={cn(item.sets.length >= item.target_sets && "font-semibold text-primary")}>
                      {item.sets.length}/{item.target_sets} séries
                    </p>
                  </div>
                )}

                {item.sets.length > 0 && (
                  <ul className="grid gap-1 text-sm">
                    {item.sets.map((s) => (
                      <li key={s.id} className="flex justify-between text-muted-foreground">
                        <span>Série {s.set_number}</span>
                        <span>
                          {formatWeight(s.weight_kg)} × {s.reps}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}

                {!finalizada && (
                  <LogSetForm
                    action={registrarSerie.bind(null, item.id)}
                    exerciseName={item.exercise?.name ?? "exercicio"}
                    restSeconds={restSeconds}
                    defaultWeightKg={lastSet?.weight_kg ?? null}
                    defaultReps={lastSet?.reps ?? item.target_reps_min ?? null}
                  />
                )}
              </section>
            );
          })}
        </div>
      )}

      {!finalizada && (
        <>
          <AddSessionExerciseForm action={adicionar} exercises={exercicios} />
          <FinishSessionButton sessionId={id} />
          <RestTimer />
        </>
      )}
    </div>
  );
}
