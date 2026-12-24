import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Play } from "lucide-react";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";
import { formatDuration } from "@/lib/units";
import { getWorkout } from "@/features/workouts/queries";
import { adicionarSegmento } from "@/features/workouts/actions";
import { AddSegmentForm } from "@/features/workouts/components/add-segment-form";
import { RemoveSegmentButton } from "@/features/workouts/components/remove-segment-button";
import { DeleteWorkoutButton } from "@/features/workouts/components/delete-workout-button";
import { SEGMENT_KIND_LABEL } from "@/types/workout";

export const metadata: Metadata = { title: "Treino intervalado" };

export default function TreinoPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <div className="grid gap-6">
      <Link
        href="/corrida/treinos"
        className="inline-flex items-center gap-1 text-sm text-muted-foreground"
      >
        <ArrowLeft className="size-4" aria-hidden />
        Treinos
      </Link>
      <Suspense fallback={<p className="text-sm text-muted-foreground">Carregando…</p>}>
        <Conteudo params={params} />
      </Suspense>
    </div>
  );
}

async function Conteudo({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const treino = await getWorkout(id);
  if (!treino) notFound();

  const adicionar = adicionarSegmento.bind(null, id);

  return (
    <div className="grid gap-8">
      <header className="flex items-center justify-between gap-3">
        <h1 className="text-xl font-semibold">{treino.name}</h1>
        {treino.segments.length > 0 && (
          <Link href={`/corrida/treinos/${id}/executar`} className={cn(buttonVariants({ size: "sm" }))}>
            <Play className="size-4" aria-hidden />
            Executar
          </Link>
        )}
      </header>

      <section className="grid gap-3">
        <h2 className="text-sm font-medium text-muted-foreground">Segmentos</h2>
        {treino.segments.length === 0 ? (
          <p className="text-sm text-muted-foreground">Nenhum segmento ainda.</p>
        ) : (
          <ol className="grid gap-2">
            {treino.segments.map((s) => (
              <li
                key={s.id}
                className="flex items-center justify-between gap-3 rounded-lg border bg-card px-3 py-2"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium">{SEGMENT_KIND_LABEL[s.kind]}</p>
                  <p className="text-xs text-muted-foreground">
                    {s.duration_seconds != null
                      ? formatDuration(s.duration_seconds)
                      : `${s.distance_km} km`}
                  </p>
                </div>
                <RemoveSegmentButton workoutId={id} segmentId={s.id} />
              </li>
            ))}
          </ol>
        )}
      </section>

      <section className="grid gap-3">
        <h2 className="text-sm font-medium text-muted-foreground">Adicionar segmento</h2>
        <AddSegmentForm action={adicionar} />
      </section>

      <section className="border-t pt-6">
        <DeleteWorkoutButton workoutId={id} />
      </section>
    </div>
  );
}
