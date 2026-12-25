import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { criarTreino } from "@/features/workouts/actions";
import { QuickIntervalBuilder } from "@/features/workouts/components/quick-interval-builder";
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
      <QuickIntervalBuilder />
      <details className="rounded-xl border bg-card p-4">
        <summary className="cursor-pointer text-sm font-medium">Criar um treino em branco</summary>
        <div className="mt-4">
          <WorkoutForm action={criarTreino} submitLabel="Criar treino" />
        </div>
      </details>
    </div>
  );
}
