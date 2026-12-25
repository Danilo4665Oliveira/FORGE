import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Play, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";
import { listWorkouts } from "@/features/workouts/queries";

export const metadata: Metadata = { title: "Treinos intervalados" };

export default function TreinosPage() {
  return (
    <div className="grid gap-6">
      <Link href="/corrida" className="inline-flex items-center gap-1 text-sm text-muted-foreground">
        <ArrowLeft className="size-4" aria-hidden />
        Corrida
      </Link>
      <header className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold">Treinos intervalados</h1>
          <p className="text-sm text-muted-foreground">Monte e execute seus intervalados.</p>
        </div>
        <Link href="/corrida/treinos/novo" className={cn(buttonVariants({ size: "sm" }))}>
          <Plus className="size-4" aria-hidden />
          Novo
        </Link>
      </header>

      <Suspense fallback={<p className="text-sm text-muted-foreground">Carregando…</p>}>
        <ListaTreinos />
      </Suspense>
    </div>
  );
}

async function ListaTreinos() {
  const treinos = await listWorkouts();
  if (treinos.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        Nenhum treino ainda. Crie o primeiro no botão “Novo”.
      </p>
    );
  }
  return (
    <ul className="grid gap-2">
      {treinos.map((t) => (
        <li key={t.id} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border bg-card px-3 py-3">
          <div className="min-w-0">
            <p className="text-sm font-medium">{t.name}</p>
            <p className="text-xs text-muted-foreground">
              {t.segment_count} {t.segment_count === 1 ? "segmento" : "segmentos"}
            </p>
          </div>
          <div className="flex gap-2">
            <Link href={`/corrida/treinos/${t.id}`} className={cn(buttonVariants({ variant: "outline", size: "sm" }))}>Editar</Link>
            {t.segment_count > 0 && (
              <Link href={`/corrida/treinos/${t.id}/executar`} className={cn(buttonVariants({ size: "sm" }))}>
                <Play aria-hidden /> Executar
              </Link>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}
