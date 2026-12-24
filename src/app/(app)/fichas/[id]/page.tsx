import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getPlan } from "@/features/plans/queries";
import { listExercises } from "@/features/exercises/queries";
import { adicionarExercicio, editarFicha } from "@/features/plans/actions";
import { PlanForm } from "@/features/plans/components/plan-form";
import { AddExerciseForm } from "@/features/plans/components/add-exercise-form";
import { RemoveItemButton } from "@/features/plans/components/remove-item-button";
import { DeletePlanButton } from "@/features/plans/components/delete-plan-button";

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
  const [plan, exercicios] = await Promise.all([getPlan(id), listExercises()]);
  if (!plan) notFound();

  const editar = editarFicha.bind(null, id);
  const adicionar = adicionarExercicio.bind(null, id);

  return (
    <div className="grid gap-8">
      <section className="grid gap-3">
        <h1 className="text-xl font-semibold">Editar ficha</h1>
        <PlanForm
          action={editar}
          defaultValues={{ nome: plan.name, notes: plan.notes ?? "" }}
          submitLabel="Salvar"
        />
      </section>

      <section className="grid gap-3">
        <h2 className="text-sm font-medium text-muted-foreground">Exercícios da ficha</h2>
        {plan.exercises.length === 0 ? (
          <p className="text-sm text-muted-foreground">Nenhum exercício ainda.</p>
        ) : (
          <ul className="grid gap-2">
            {plan.exercises.map((item) => (
              <li
                key={item.id}
                className="flex items-center justify-between gap-3 rounded-lg border bg-card px-3 py-2"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">
                    {item.exercise?.name ?? "Exercício"}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {item.target_sets}x {item.target_reps_min}–{item.target_reps_max} reps ·{" "}
                    {item.rest_seconds}s descanso
                  </p>
                </div>
                <RemoveItemButton planId={id} itemId={item.id} />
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
