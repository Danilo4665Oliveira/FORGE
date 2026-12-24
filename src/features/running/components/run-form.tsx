"use client";

import { useEffect, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { criarCorrida } from "../actions";
import { runFormSchema, type RunFormInput, type RunFormValues } from "../schemas";

const campoClasses =
  "flex w-full rounded-lg border border-input bg-transparent px-3 py-2 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50";

function agoraLocal(): string {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
}

export function RunForm() {
  const [pending, startTransition] = useTransition();
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<RunFormValues, unknown, RunFormInput>({
    resolver: zodResolver(runFormSchema),
    defaultValues: { durationMin: 0, durationSec: 0, startedAt: "", notes: "" },
  });

  // Preenche a data/hora com o momento atual (no cliente, evita impureza no render).
  useEffect(() => {
    setValue("startedAt", agoraLocal());
  }, [setValue]);

  function onSubmit(values: RunFormInput) {
    startTransition(async () => {
      const fd = new FormData();
      fd.set("distanceKm", String(values.distanceKm));
      fd.set("durationMin", String(values.durationMin));
      fd.set("durationSec", String(values.durationSec));
      fd.set("startedAt", values.startedAt);
      if (values.notes) fd.set("notes", values.notes);
      const res = await criarCorrida(null, fd);
      if (res && !res.ok) toast.error(res.message);
    });
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4" noValidate>
      <div className="grid gap-2">
        <Label htmlFor="distanceKm">Distância (km)</Label>
        <Input id="distanceKm" type="number" inputMode="decimal" step="0.01" {...register("distanceKm")} />
        {errors.distanceKm && (
          <p className="text-sm text-destructive">{errors.distanceKm.message}</p>
        )}
      </div>

      <div className="grid gap-2">
        <Label>Duração</Label>
        <div className="flex items-center gap-2">
          <Input type="number" inputMode="numeric" aria-label="minutos" {...register("durationMin")} />
          <span className="text-sm text-muted-foreground">min</span>
          <Input type="number" inputMode="numeric" aria-label="segundos" {...register("durationSec")} />
          <span className="text-sm text-muted-foreground">s</span>
        </div>
        {errors.durationMin && (
          <p className="text-sm text-destructive">{errors.durationMin.message}</p>
        )}
      </div>

      <div className="grid gap-2">
        <Label htmlFor="startedAt">Data e hora</Label>
        <Input id="startedAt" type="datetime-local" {...register("startedAt")} />
        {errors.startedAt && (
          <p className="text-sm text-destructive">{errors.startedAt.message}</p>
        )}
      </div>

      <div className="grid gap-2">
        <Label htmlFor="notes">Observações (opcional)</Label>
        <textarea id="notes" rows={2} className={cn(campoClasses)} {...register("notes")} />
      </div>

      <Button type="submit" disabled={pending}>
        {pending ? "Salvando…" : "Salvar corrida"}
      </Button>
    </form>
  );
}
