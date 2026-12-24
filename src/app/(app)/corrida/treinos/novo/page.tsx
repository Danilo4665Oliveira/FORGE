import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { criarTreino } from "@/features/workouts/actions";
import { WorkoutForm } from "@/features/workouts/components/workout-form";

export const metadata: Metadata = { title: "Novo treino intervalado" };

export default function NovoTreinoPage() {
  return (
    <div className="grid gap-6">
      <header className="grid gap-2">
        <Link
          href="/corrida/treinos"
          className="inline-flex items-center gap-1 text-sm text-muted-foreground"
        >
          <ArrowLeft className="size-4" aria-hidden />
          Treinos
        </Link>
        <h1 className="text-xl font-semibold">Novo treino intervalado</h1>
      </header>
      <WorkoutForm action={criarTreino} submitLabel="Criar treino" />
    </div>
  );
}
