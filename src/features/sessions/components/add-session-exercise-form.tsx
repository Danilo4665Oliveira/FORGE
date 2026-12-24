"use client";

import { useTransition } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import type { Exercise } from "@/types/exercise";
import type { ActionResult } from "../actions";

const campoClasses =
  "flex h-9 w-full rounded-lg border border-input bg-transparent px-3 py-1 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50";

export function AddSessionExerciseForm({
  action,
  exercises,
}: {
  action: (prev: ActionResult | null, formData: FormData) => Promise<ActionResult>;
  exercises: Exercise[];
}) {
  const [pending, startTransition] = useTransition();
  const { register, handleSubmit, reset } = useForm<{ exerciseId: string }>({
    defaultValues: { exerciseId: "" },
  });

  function onSubmit(values: { exerciseId: string }) {
    startTransition(async () => {
      const fd = new FormData();
      fd.set("exerciseId", values.exerciseId);
      const res = await action(null, fd);
      if (!res.ok) {
        toast.error(res.message);
        return;
      }
      toast.success("Exercício adicionado.");
      reset({ exerciseId: "" });
    });
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex items-center gap-2">
      <select defaultValue="" className={cn(campoClasses, "flex-1")} {...register("exerciseId")}>
        <option value="" disabled>
          Adicionar exercício…
        </option>
        {exercises.map((ex) => (
          <option key={ex.id} value={ex.id}>
            {ex.name} · {ex.muscle_group}
          </option>
        ))}
      </select>
      <Button type="submit" size="sm" variant="secondary" disabled={pending}>
        {pending ? "…" : "Adicionar"}
      </Button>
    </form>
  );
}
