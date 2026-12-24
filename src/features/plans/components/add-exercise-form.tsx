"use client";

import { useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Exercise } from "@/types/exercise";
import {
  addExerciseSchema,
  type AddExerciseFormValues,
  type AddExerciseInput,
} from "../schemas";
import type { ActionResult } from "../actions";

const campoClasses =
  "flex h-9 w-full rounded-lg border border-input bg-transparent px-3 py-1 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50";

const PADRAO: AddExerciseInput = {
  exerciseId: "",
  targetSets: 3,
  repsMin: 8,
  repsMax: 12,
  restSeconds: 90,
};

export function AddExerciseForm({
  action,
  exercises,
}: {
  action: (prev: ActionResult | null, formData: FormData) => Promise<ActionResult>;
  exercises: Exercise[];
}) {
  const [pending, startTransition] = useTransition();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<AddExerciseFormValues, unknown, AddExerciseInput>({
    resolver: zodResolver(addExerciseSchema),
    defaultValues: PADRAO,
  });

  function onSubmit(values: AddExerciseInput) {
    startTransition(async () => {
      const fd = new FormData();
      fd.set("exerciseId", values.exerciseId);
      fd.set("targetSets", String(values.targetSets));
      fd.set("repsMin", String(values.repsMin));
      fd.set("repsMax", String(values.repsMax));
      fd.set("restSeconds", String(values.restSeconds));
      const res = await action(null, fd);
      if (!res.ok) {
        toast.error(res.message);
        return;
      }
      toast.success("Exercício adicionado.");
      reset(PADRAO);
    });
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="grid gap-3" noValidate>
      <div className="grid gap-2">
        <Label htmlFor="exerciseId">Exercício</Label>
        <select id="exerciseId" defaultValue="" className={cn(campoClasses)} {...register("exerciseId")}>
          <option value="" disabled>
            Selecione…
          </option>
          {exercises.map((ex) => (
            <option key={ex.id} value={ex.id}>
              {ex.name} · {ex.muscle_group}
            </option>
          ))}
        </select>
        {errors.exerciseId && (
          <p className="text-sm text-destructive">{errors.exerciseId.message}</p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="grid gap-1">
          <Label htmlFor="targetSets">Séries</Label>
          <Input id="targetSets" type="number" inputMode="numeric" {...register("targetSets")} />
        </div>
        <div className="grid gap-1">
          <Label htmlFor="restSeconds">Descanso (s)</Label>
          <Input id="restSeconds" type="number" inputMode="numeric" {...register("restSeconds")} />
        </div>
        <div className="grid gap-1">
          <Label htmlFor="repsMin">Reps mín.</Label>
          <Input id="repsMin" type="number" inputMode="numeric" {...register("repsMin")} />
        </div>
        <div className="grid gap-1">
          <Label htmlFor="repsMax">Reps máx.</Label>
          <Input id="repsMax" type="number" inputMode="numeric" {...register("repsMax")} />
        </div>
      </div>
      {errors.repsMax && <p className="text-sm text-destructive">{errors.repsMax.message}</p>}

      <Button type="submit" disabled={pending} variant="secondary">
        {pending ? "Adicionando…" : "Adicionar exercício"}
      </Button>
    </form>
  );
}
