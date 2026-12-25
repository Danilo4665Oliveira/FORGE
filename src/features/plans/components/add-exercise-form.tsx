"use client";

import { useId, useTransition } from "react";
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
  repsMin: 10,
  repsMax: 10,
  restSeconds: 60,
};

const restPresets = [[45, "45s"], [60, "1 min"], [90, "1:30"], [120, "2 min"]] as const;
const fields = [
  ["targetSets", "Séries"],
  ["restSeconds", "Descanso (s)"],
  ["repsMin", "Reps mín."],
  ["repsMax", "Reps máx."],
] as const;

export function AddExerciseForm({
  action,
  exercises,
  prescription,
}: {
  action: (prev: ActionResult | null, formData: FormData) => Promise<ActionResult>;
} & (
  | { exercises: Exercise[]; prescription?: never }
  | { exercises?: never; prescription: AddExerciseInput }
)) {
  const id = useId();
  const [pending, startTransition] = useTransition();
  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm<AddExerciseFormValues, unknown, AddExerciseInput>({
    resolver: zodResolver(addExerciseSchema),
    defaultValues: prescription ?? PADRAO,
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
      toast.success(prescription ? "Exercício salvo." : "Exercício adicionado.");
      reset(prescription ? values : PADRAO);
    });
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="grid gap-3" noValidate>
      {exercises ? (
        <div className="grid gap-2">
          <Label htmlFor={`${id}-exerciseId`}>Exercício</Label>
          <select id={`${id}-exerciseId`} defaultValue="" className={cn(campoClasses)} {...register("exerciseId")}>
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
      ) : <input type="hidden" {...register("exerciseId")} />}

      <div className="grid grid-cols-2 gap-3">
        {fields.map(([field, label]) => (
          <div key={field} className="grid gap-1">
            <Label htmlFor={`${id}-${field}`}>{label}</Label>
            <Input id={`${id}-${field}`} type="number" inputMode="numeric" {...register(field)} />
            {errors[field] && <p className="text-sm text-destructive">{errors[field].message}</p>}
          </div>
        ))}
      </div>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Descanso rápido">
        {restPresets.map(([seconds, label]) => (
          <Button key={seconds} type="button" variant="outline" size="sm"
            onClick={() => setValue("restSeconds", seconds, { shouldValidate: true })}>
            {label}
          </Button>
        ))}
      </div>

      <Button type="submit" disabled={pending} variant="secondary">
        {prescription
          ? (pending ? "Salvando…" : "Salvar metas")
          : (pending ? "Adicionando…" : "Adicionar exercício")}
      </Button>
    </form>
  );
}
