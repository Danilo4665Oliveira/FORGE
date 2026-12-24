import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";
import { listPlans } from "@/features/plans/queries";

export const metadata: Metadata = { title: "Fichas" };

export default function FichasPage() {
  return (
    <div className="grid gap-6">
      <header className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold">Fichas de treino</h1>
          <p className="text-sm text-muted-foreground">Monte e organize seus treinos.</p>
        </div>
        <Link href="/fichas/nova" className={cn(buttonVariants({ size: "sm" }))}>
          <Plus className="size-4" aria-hidden />
          Nova
        </Link>
      </header>

      <Suspense fallback={<p className="text-sm text-muted-foreground">Carregando…</p>}>
        <ListaFichas />
      </Suspense>
    </div>
  );
}

async function ListaFichas() {
  const fichas = await listPlans();

  if (fichas.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        Nenhuma ficha ainda. Crie a primeira no botão “Nova”.
      </p>
    );
  }

  return (
    <ul className="grid gap-2">
      {fichas.map((f) => (
        <li key={f.id}>
          <Link
            href={`/fichas/${f.id}`}
            className="flex items-center justify-between gap-3 rounded-lg border bg-card px-3 py-3"
          >
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">{f.name}</p>
              <p className="text-xs text-muted-foreground">
                {f.exercise_count} {f.exercise_count === 1 ? "exercício" : "exercícios"}
              </p>
            </div>
            <ChevronRight className="size-4 shrink-0 text-muted-foreground" aria-hidden />
          </Link>
        </li>
      ))}
    </ul>
  );
}
