"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { Dumbbell, Footprints, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { formatDateTimeBR, formatDuration, formatPace } from "@/lib/units";
import { excluirCorrida } from "@/features/running/actions";
import { excluirSessao } from "@/features/sessions/actions";
import type { HistoryItem } from "../queries";

type Filtro = "tudo" | "strength" | "running";

const FILTROS: { id: Filtro; label: string }[] = [
  { id: "tudo", label: "Tudo" },
  { id: "strength", label: "Musculação" },
  { id: "running", label: "Corrida" },
];

export function HistoryView({ itens }: { itens: HistoryItem[] }) {
  const [filtro, setFiltro] = useState<Filtro>("tudo");
  const [pending, startTransition] = useTransition();

  const visiveis = itens.filter((i) => filtro === "tudo" || i.kind === filtro);

  function excluir(item: HistoryItem) {
    if (!confirm("Excluir este registro do histórico?")) return;
    startTransition(async () => {
      const res =
        item.kind === "strength"
          ? await excluirSessao(item.id)
          : await excluirCorrida(item.id);
      if (!res.ok) toast.error(res.message);
    });
  }

  return (
    <div className="grid gap-4">
      <div className="flex gap-2">
        {FILTROS.map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => setFiltro(f.id)}
            className={cn(
              "rounded-full border px-3 py-1 text-xs",
              filtro === f.id
                ? "border-primary bg-primary/15 text-primary"
                : "text-muted-foreground",
            )}
          >
            {f.label}
          </button>
        ))}
      </div>

      {visiveis.length === 0 ? (
        <p className="text-sm text-muted-foreground">Nenhum registro.</p>
      ) : (
        <ul className="grid gap-2">
          {visiveis.map((item) => (
            <li
              key={`${item.kind}-${item.id}`}
              className="flex items-center justify-between gap-3 rounded-lg border bg-card px-3 py-3"
            >
              {item.kind === "strength" ? (
                <Link href={`/musculacao/sessao/${item.id}`} className="flex min-w-0 items-center gap-3">
                  <Dumbbell className="size-5 shrink-0 text-primary" aria-hidden />
                  <div className="min-w-0">
                    <p className="text-sm font-medium">Musculação</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {item.exerciseCount}{" "}
                      {item.exerciseCount === 1 ? "exercício" : "exercícios"} ·{" "}
                      {formatDateTimeBR(item.date)}
                    </p>
                  </div>
                </Link>
              ) : (
                <div className="flex min-w-0 items-center gap-3">
                  <Footprints className="size-5 shrink-0 text-brand-accent" aria-hidden />
                  <div className="min-w-0">
                    <p className="text-sm font-medium">
                      Corrida{item.source === "interval" ? " · intervalado" : ""}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {item.distanceKm} km · {formatDuration(item.durationSeconds)} ·{" "}
                      {formatPace(item.distanceKm, item.durationSeconds)} ·{" "}
                      {formatDateTimeBR(item.date)}
                    </p>
                  </div>
                </div>
              )}
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                disabled={pending}
                aria-label="Excluir registro"
                onClick={() => excluir(item)}
              >
                <Trash2 className="size-4" aria-hidden />
              </Button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
