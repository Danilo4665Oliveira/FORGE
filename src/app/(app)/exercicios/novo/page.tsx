import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ExerciseForm } from "@/features/exercises/components/exercise-form";

export const metadata: Metadata = { title: "Novo exercício" };

export default function NovoExercicioPage() {
  return (
    <div className="grid gap-6">
      <header className="grid gap-2">
        <Link
          href="/exercicios"
          className="inline-flex items-center gap-1 text-sm text-muted-foreground"
        >
          <ArrowLeft className="size-4" aria-hidden />
          Exercícios
        </Link>
        <h1 className="text-xl font-semibold">Novo exercício</h1>
        <p className="text-sm text-muted-foreground">
          Crie um exercício personalizado, visível só para você.
        </p>
      </header>
      <ExerciseForm />
    </div>
  );
}
