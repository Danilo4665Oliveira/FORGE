"use client";

import { useTransition } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useRestStore } from "@/features/timers/rest-store";
import type { ActionResult } from "../actions";

const DESCANSO_PADRAO_S = 90;

type Campos = { weightKg: string; reps: string };

export function LogSetForm({
  action,
  exerciseName,
}: {
  action: (prev: ActionResult | null, formData: FormData) => Promise<ActionResult>;
  exerciseName: string;
}) {
  const [pending, startTransition] = useTransition();
  const startRest = useRestStore((s) => s.startRest);
  const { register, handleSubmit, reset } = useForm<Campos>({
    defaultValues: { weightKg: "", reps: "" },
  });

  function onSubmit(values: Campos) {
    startTransition(async () => {
      const fd = new FormData();
      fd.set("weightKg", values.weightKg);
      fd.set("reps", values.reps);
      const res = await action(null, fd);
      if (!res.ok) {
        toast.error(res.message);
        return;
      }
      // Inicia o descanso (cronômetro baseado em timestamp).
      startRest(DESCANSO_PADRAO_S, exerciseName);
      reset({ weightKg: values.weightKg, reps: "" });
    });
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex items-end gap-2">
      <div className="grid flex-1 gap-1">
        <label htmlFor={`peso-${exerciseName}`} className="text-xs text-muted-foreground">
          Carga (kg)
        </label>
        <Input
          id={`peso-${exerciseName}`}
          type="number"
          inputMode="decimal"
          step="0.5"
          placeholder="—"
          {...register("weightKg")}
        />
      </div>
      <div className="grid flex-1 gap-1">
        <label htmlFor={`reps-${exerciseName}`} className="text-xs text-muted-foreground">
          Reps
        </label>
        <Input
          id={`reps-${exerciseName}`}
          type="number"
          inputMode="numeric"
          required
          {...register("reps")}
        />
      </div>
      <Button type="submit" size="sm" disabled={pending}>
        {pending ? "…" : "Registrar"}
      </Button>
    </form>
  );
}
