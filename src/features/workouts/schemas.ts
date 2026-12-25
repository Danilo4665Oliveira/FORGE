import { z } from "zod";
import { SEGMENT_KINDS } from "@/types/workout";

export const workoutFormSchema = z.object({
  nome: z
    .string()
    .trim()
    .min(1, "Informe o nome do treino.")
    .max(120, "O nome deve ter no máximo 120 caracteres."),
  notes: z.string().trim().max(1000).nullish(),
});

export const segmentFormSchema = z
  .object({
    kind: z.enum(SEGMENT_KINDS, { message: "Selecione o tipo." }),
    mode: z.enum(["tempo", "distancia"]),
    minutos: z.coerce.number().int().min(0).max(180),
    segundos: z.coerce.number().int().min(0).max(59),
    distanceKm: z.coerce.number().min(0).max(100),
  })
  .superRefine((d, ctx) => {
    if (d.mode === "tempo" && d.minutos * 60 + d.segundos <= 0) {
      ctx.addIssue({ code: "custom", path: ["minutos"], message: "Informe a duração." });
    }
    if (d.mode === "distancia" && d.distanceKm <= 0) {
      ctx.addIssue({ code: "custom", path: ["distanceKm"], message: "Informe a distância." });
    }
  });

function minutes(label: string) {
  return z.coerce.number().int().min(0).max(180, `${label}: use até 180 minutos.`);
}

function seconds(label: string) {
  return z.coerce.number().int().min(0).max(59, `${label}: use de 0 a 59 segundos.`);
}

export const quickIntervalSchema = workoutFormSchema.pick({ nome: true }).extend({
  targetDistanceKm: z.preprocess(
    (value) => value === "" || value == null ? null : String(value).replace(",", "."),
    z.coerce.number().min(0.001).max(100).nullable(),
  ),
  workMinutes: minutes("Correr"),
  workSeconds: seconds("Correr"),
  restMinutes: minutes("Andar"),
  restSeconds: seconds("Andar"),
  repetitions: z.coerce.number().int().min(1, "Informe pelo menos uma repetição.").max(100),
  warmupMinutes: minutes("Aquecimento"),
  warmupSeconds: seconds("Aquecimento"),
  cooldownMinutes: minutes("Desaquecimento"),
  cooldownSeconds: seconds("Desaquecimento"),
  intent: z.enum(["executar", "editar"]),
}).superRefine((data, ctx) => {
  if (data.workMinutes === 0 && data.workSeconds === 0) {
    ctx.addIssue({ code: "custom", path: ["workMinutes"], message: "Informe o tempo para correr." });
  }
  if (data.restMinutes === 0 && data.restSeconds === 0) {
    ctx.addIssue({ code: "custom", path: ["restMinutes"], message: "Informe o tempo para andar." });
  }
}).transform((data) => ({
  ...data,
  workSeconds: data.workMinutes * 60 + data.workSeconds,
  restSeconds: data.restMinutes * 60 + data.restSeconds,
  warmupSeconds: data.warmupMinutes * 60 + data.warmupSeconds,
  cooldownSeconds: data.cooldownMinutes * 60 + data.cooldownSeconds,
}));

export type WorkoutFormInput = z.infer<typeof workoutFormSchema>;
export type SegmentFormInput = z.infer<typeof segmentFormSchema>;
export type SegmentFormValues = z.input<typeof segmentFormSchema>;
export type QuickIntervalInput = z.output<typeof quickIntervalSchema>;
export type QuickIntervalValues = z.input<typeof quickIntervalSchema>;
