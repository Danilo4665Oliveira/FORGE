import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";
import { formatDateTimeBR, formatDuration, formatPace } from "@/lib/units";
import { listRuns } from "@/features/running/queries";
import { DeleteRunButton } from "@/features/running/components/delete-run-button";

export const metadata: Metadata = { title: "Corrida" };

export default function CorridaPage() {
  return (
    <div className="grid gap-6">
      <header className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold">Corrida</h1>
          <p className="text-sm text-muted-foreground">Registre suas corridas.</p>
        </div>
        <Link href="/corrida/nova" className={cn(buttonVariants({ size: "sm" }))}>
          <Plus className="size-4" aria-hidden />
          Nova
        </Link>
      </header>

      <Link
        href="/corrida/treinos"
        className="flex items-center justify-between rounded-lg border bg-card px-3 py-3 text-sm font-medium"
      >
        Treinos intervalados
        <ChevronRight className="size-4 text-muted-foreground" aria-hidden />
      </Link>

      <Suspense fallback={<p className="text-sm text-muted-foreground">Carregando…</p>}>
        <ListaCorridas />
      </Suspense>
    </div>
  );
}

async function ListaCorridas() {
  const corridas = await listRuns();

  if (corridas.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        Nenhuma corrida ainda. Registre a primeira no botão “Nova”.
      </p>
    );
  }

  return (
    <ul className="grid gap-2">
      {corridas.map((c) => (
        <li
          key={c.id}
          className="flex items-center justify-between gap-3 rounded-lg border bg-card px-3 py-3"
        >
          <div className="min-w-0">
            <p className="text-sm font-medium">
              {c.distance_km} km · {formatDuration(c.duration_seconds)}
            </p>
            <p className="text-xs text-muted-foreground">
              {formatPace(c.distance_km, c.duration_seconds)} · {formatDateTimeBR(c.started_at)}
            </p>
          </div>
          <DeleteRunButton id={c.id} />
        </li>
      ))}
    </ul>
  );
}
