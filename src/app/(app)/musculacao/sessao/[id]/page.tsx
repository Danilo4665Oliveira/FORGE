import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { formatWeight } from "@/lib/units";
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

  return (
    <div className="grid gap-6">
      <header className="flex items-center justify-between gap-3">
        <h1 className="text-xl font-semibold">{finalizada ? "Treino finalizado" : "Treino"}</h1>
      </header>

      {sessao.exercises.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          Nenhum exercício na sessão. Adicione um abaixo.
        </p>
      ) : (
        <div className="grid gap-5">
          {sessao.exercises.map((item) => (
            <section key={item.id} className="grid gap-3 rounded-lg border bg-card p-3">
              <h2 className="text-sm font-semibold">{item.exercise?.name ?? "Exercício"}</h2>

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
                />
              )}
            </section>
          ))}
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
