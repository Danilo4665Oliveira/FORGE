"use client";

import { useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { planFormSchema, type PlanFormInput, type PlanFormValues } from "../schemas";
import { WEEKDAY_LABELS, WEEKDAYS_ORDER } from "../schedule";
import type { ActionResult } from "../actions";

const campoClasses =
  "flex w-full rounded-lg border border-input bg-transparent px-3 py-2 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50";

export function PlanForm({
  action,
  defaultValues,
  submitLabel,
}: {
  action: (prev: ActionResult | null, formData: FormData) => Promise<ActionResult>;
  defaultValues?: Partial<PlanFormInput>;
  submitLabel: string;
}) {
  const [pending, startTransition] = useTransition();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<PlanFormValues, unknown, PlanFormInput>({
    resolver: zodResolver(planFormSchema),
    defaultValues: {
      nome: defaultValues?.nome ?? "",
      notes: defaultValues?.notes ?? "",
      dayOfWeek: defaultValues?.dayOfWeek?.toString() ?? "",
    },
  });

  function onSubmit(values: PlanFormInput) {
    startTransition(async () => {
      const fd = new FormData();
      fd.set("nome", values.nome);
      if (values.notes) fd.set("notes", values.notes);
      if (values.dayOfWeek !== null) fd.set("dayOfWeek", String(values.dayOfWeek));
      const res = await action(null, fd);
      if (res && !res.ok) {
        toast.error(res.message);
        return;
      }
      if (res?.ok) toast.success("Ficha salva.");
    });
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4" noValidate>
      <div className="grid gap-2">
        <Label htmlFor="nome">Nome da ficha</Label>
        <Input id="nome" type="text" {...register("nome")} />
        {errors.nome && <p className="text-sm text-destructive">{errors.nome.message}</p>}
      </div>
      <div className="grid gap-2">
        <Label htmlFor="notes">Observações (opcional)</Label>
        <textarea id="notes" rows={2} className={cn(campoClasses)} {...register("notes")} />
        {errors.notes && <p className="text-sm text-destructive">{errors.notes.message}</p>}
      </div>
      <div className="grid gap-2">
        <Label htmlFor="dayOfWeek">Dia da semana (opcional)</Label>
        <select id="dayOfWeek" className={cn(campoClasses)} {...register("dayOfWeek")}>
          <option value="">Sem dia definido</option>
          {WEEKDAYS_ORDER.map((day) => (
            <option key={day} value={day}>{WEEKDAY_LABELS[day]}</option>
          ))}
        </select>
        {errors.dayOfWeek && <p className="text-sm text-destructive">{errors.dayOfWeek.message}</p>}
      </div>
      <Button type="submit" disabled={pending}>
        {pending ? "Salvando…" : submitLabel}
      </Button>
    </form>
  );
}
