"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { MUSCLE_GROUPS } from "@/types/exercise";
import { criarExercicio } from "../actions";
import { exerciseFormSchema, type ExerciseFormInput } from "../schemas";

const campoClasses =
  "flex h-9 w-full rounded-lg border border-input bg-transparent px-3 py-1 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50";

export function ExerciseForm() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ExerciseFormInput>({ resolver: zodResolver(exerciseFormSchema) });

  function onSubmit(values: ExerciseFormInput) {
    startTransition(async () => {
      const fd = new FormData();
      fd.set("nome", values.nome);
      fd.set("muscleGroup", values.muscleGroup);
      if (values.equipment) fd.set("equipment", values.equipment);
      if (values.description) fd.set("description", values.description);
      const res = await criarExercicio(null, fd);
      if (!res.ok) {
        toast.error(res.message);
        return;
      }
      toast.success("Exercício criado.");
      router.push("/exercicios");
    });
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4" noValidate>
      <div className="grid gap-2">
        <Label htmlFor="nome">Nome</Label>
        <Input id="nome" type="text" {...register("nome")} />
        {errors.nome && <p className="text-sm text-destructive">{errors.nome.message}</p>}
      </div>

      <div className="grid gap-2">
        <Label htmlFor="muscleGroup">Grupo muscular</Label>
        <select
          id="muscleGroup"
          defaultValue=""
          className={cn(campoClasses)}
          {...register("muscleGroup")}
        >
          <option value="" disabled>
            Selecione…
          </option>
          {MUSCLE_GROUPS.map((g) => (
            <option key={g} value={g}>
              {g}
            </option>
          ))}
        </select>
        {errors.muscleGroup && (
          <p className="text-sm text-destructive">{errors.muscleGroup.message}</p>
        )}
      </div>

      <div className="grid gap-2">
        <Label htmlFor="equipment">Equipamento (opcional)</Label>
        <Input id="equipment" type="text" {...register("equipment")} />
        {errors.equipment && (
          <p className="text-sm text-destructive">{errors.equipment.message}</p>
        )}
      </div>

      <div className="grid gap-2">
        <Label htmlFor="description">Observações (opcional)</Label>
        <textarea
          id="description"
          rows={3}
          className={cn(campoClasses, "h-auto py-2")}
          {...register("description")}
        />
        {errors.description && (
          <p className="text-sm text-destructive">{errors.description.message}</p>
        )}
      </div>

      <Button type="submit" disabled={pending} className="w-full">
        {pending ? "Salvando…" : "Salvar exercício"}
      </Button>
    </form>
  );
}
