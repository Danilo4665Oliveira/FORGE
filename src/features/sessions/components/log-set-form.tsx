"use client";

import { useId, useTransition } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useRestStore } from "@/features/timers/rest-store";
import type { ActionResult } from "../actions";

type Campos = { weightKg: string; reps: string };

export function LogSetForm({
  action,
  exerciseName,
  restSeconds,
  defaultWeightKg,
  defaultReps,
}: {
  action: (prev: ActionResult | null, formData: FormData) => Promise<ActionResult>;
  exerciseName: string;
  restSeconds: number;
  defaultWeightKg: number | null;
  defaultReps: number | null;
}) {
  const id = useId();
  const [pending, startTransition] = useTransition();
  const startRest = useRestStore((s) => s.startRest);
  const clearRest = useRestStore((s) => s.clear);
  const { register, handleSubmit, reset } = useForm<Campos>({
    defaultValues: {
      weightKg: defaultWeightKg?.toString() ?? "",
      reps: defaultReps?.toString() ?? "",
    },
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
      if (restSeconds > 0) startRest(restSeconds, exerciseName);
      else clearRest();
      reset(values);
    });
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex items-end gap-2">
      <div className="grid flex-1 gap-1">
        <label htmlFor={`peso-${id}`} className="text-xs text-muted-foreground">
          Carga (kg)
        </label>
        <Input
          id={`peso-${id}`}
          type="number"
          inputMode="decimal"
          step="any"
          placeholder="—"
          {...register("weightKg")}
        />
      </div>
      <div className="grid flex-1 gap-1">
        <label htmlFor={`reps-${id}`} className="text-xs text-muted-foreground">
          Reps
        </label>
        <Input
          id={`reps-${id}`}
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
