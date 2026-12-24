"use client";

import { useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SEGMENT_KINDS, SEGMENT_KIND_LABEL } from "@/types/workout";
import {
  segmentFormSchema,
  type SegmentFormInput,
  type SegmentFormValues,
} from "../schemas";
import type { ActionResult } from "../actions";

const campoClasses =
  "flex h-9 w-full rounded-lg border border-input bg-transparent px-3 py-1 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50";

const PADRAO: SegmentFormValues = {
  kind: "trabalho",
  mode: "tempo",
  minutos: 1,
  segundos: 0,
  distanceKm: 1,
};

export function AddSegmentForm({
  action,
}: {
  action: (prev: ActionResult | null, formData: FormData) => Promise<ActionResult>;
}) {
  const [pending, startTransition] = useTransition();
  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm<SegmentFormValues, unknown, SegmentFormInput>({
    resolver: zodResolver(segmentFormSchema),
    defaultValues: PADRAO,
  });
  // watch() do RHF não é memoizável pelo React Compiler; uso pontual e seguro.
  // eslint-disable-next-line react-hooks/incompatible-library
  const mode = watch("mode");

  function onSubmit(values: SegmentFormInput) {
    startTransition(async () => {
      const fd = new FormData();
      fd.set("kind", values.kind);
      fd.set("mode", values.mode);
      fd.set("minutos", String(values.minutos));
      fd.set("segundos", String(values.segundos));
      fd.set("distanceKm", String(values.distanceKm));
      const res = await action(null, fd);
      if (!res.ok) {
        toast.error(res.message);
        return;
      }
      toast.success("Segmento adicionado.");
      reset(PADRAO);
    });
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="grid gap-3 rounded-lg border p-3" noValidate>
      <div className="grid gap-2">
        <Label htmlFor="kind">Tipo</Label>
        <select id="kind" className={cn(campoClasses)} {...register("kind")}>
          {SEGMENT_KINDS.map((k) => (
            <option key={k} value={k}>
              {SEGMENT_KIND_LABEL[k]}
            </option>
          ))}
        </select>
      </div>

      <div className="flex gap-4 text-sm">
        <label className="flex items-center gap-2">
          <input type="radio" value="tempo" {...register("mode")} /> Por tempo
        </label>
        <label className="flex items-center gap-2">
          <input type="radio" value="distancia" {...register("mode")} /> Por distância
        </label>
      </div>

      {mode === "tempo" ? (
        <div className="grid gap-1">
          <Label>Duração</Label>
          <div className="flex items-center gap-2">
            <Input type="number" inputMode="numeric" aria-label="minutos" {...register("minutos")} />
            <span className="text-sm text-muted-foreground">min</span>
            <Input type="number" inputMode="numeric" aria-label="segundos" {...register("segundos")} />
            <span className="text-sm text-muted-foreground">s</span>
          </div>
          {errors.minutos && <p className="text-sm text-destructive">{errors.minutos.message}</p>}
        </div>
      ) : (
        <div className="grid gap-1">
          <Label htmlFor="distanceKm">Distância (km)</Label>
          <Input id="distanceKm" type="number" inputMode="decimal" step="0.1" {...register("distanceKm")} />
          {errors.distanceKm && (
            <p className="text-sm text-destructive">{errors.distanceKm.message}</p>
          )}
        </div>
      )}

      <Button type="submit" size="sm" variant="secondary" disabled={pending}>
        {pending ? "…" : "Adicionar segmento"}
      </Button>
    </form>
  );
}
