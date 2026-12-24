import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";
import { ArchiveExerciseButton } from "@/features/exercises/components/archive-exercise-button";
import { listExercises } from "@/features/exercises/queries";
import type { Exercise, MuscleGroup } from "@/types/exercise";

export const metadata: Metadata = { title: "Exercícios" };

export default function ExerciciosPage() {
  return (
    <div className="grid gap-6">
      <header className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold">Exercícios</h1>
          <p className="text-sm text-muted-foreground">Biblioteca padrão e os seus.</p>
        </div>
        <Link
          href="/exercicios/novo"
          className={cn(buttonVariants({ size: "sm" }))}
          aria-label="Novo exercício"
        >
          <Plus className="size-4" aria-hidden />
          Novo
        </Link>
      </header>

      <Suspense fallback={<p className="text-sm text-muted-foreground">Carregando…</p>}>
        <ListaExercicios />
      </Suspense>
    </div>
  );
}

async function ListaExercicios() {
  const exercicios = await listExercises();

  if (exercicios.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        Nenhum exercício ainda. Crie o primeiro no botão “Novo”.
      </p>
    );
  }

  const grupos = new Map<MuscleGroup, Exercise[]>();
  for (const ex of exercicios) {
    const atual = grupos.get(ex.muscle_group) ?? [];
    atual.push(ex);
    grupos.set(ex.muscle_group, atual);
  }

  return (
    <div className="grid gap-6">
      {[...grupos.entries()].map(([grupo, itens]) => (
        <section key={grupo} className="grid gap-2">
          <h2 className="text-sm font-medium text-muted-foreground">{grupo}</h2>
          <ul className="grid gap-2">
            {itens.map((ex) => (
              <li
                key={ex.id}
                className="flex items-center justify-between gap-3 rounded-lg border bg-card px-3 py-2"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{ex.name}</p>
                  <p className="truncate text-xs text-muted-foreground">
                    {ex.equipment ?? "Sem equipamento"}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  {ex.origin === "user" ? (
                    <>
                      <span className="rounded-full bg-primary/15 px-2 py-0.5 text-xs text-primary">
                        Meu
                      </span>
                      <ArchiveExerciseButton id={ex.id} />
                    </>
                  ) : (
                    <span className="rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground">
                      Sistema
                    </span>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
