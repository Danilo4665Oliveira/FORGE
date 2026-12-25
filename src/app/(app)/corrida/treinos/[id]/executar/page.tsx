import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getWorkout } from "@/features/workouts/queries";
import { extractTargetDistanceKm } from "@/features/workouts/builder";
import { IntervalRunner } from "@/features/workouts/components/interval-runner";

export const metadata: Metadata = { title: "Executar treino" };

export default function ExecutarPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <div className="grid gap-6 pb-4">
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

  return (
    <>
      <Link
        href={`/corrida/treinos/${id}`}
        className="inline-flex items-center gap-1 text-sm text-muted-foreground"
      >
        <ArrowLeft className="size-4" aria-hidden />
        {treino.name}
      </Link>
      {treino.segments.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          Este treino não tem segmentos. Adicione antes de executar.
        </p>
      ) : (
        <IntervalRunner
          key={id}
          workoutId={id}
          workoutName={treino.name}
          targetDistanceKm={extractTargetDistanceKm(treino.notes)}
          segments={treino.segments}
        />
      )}
    </>
  );
}
