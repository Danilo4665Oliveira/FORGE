import { z } from "zod";
import { SEGMENT_KINDS } from "@/types/workout";

export const workoutFormSchema = z.object({
  nome: z
    .string()
    .trim()
    .min(1, "Informe o nome do treino.")
    .max(120, "O nome deve ter no máximo 120 caracteres."),
  notes: z.string().trim().max(1000).optional().or(z.literal("")),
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

export type WorkoutFormInput = z.infer<typeof workoutFormSchema>;
export type SegmentFormInput = z.infer<typeof segmentFormSchema>;
export type SegmentFormValues = z.input<typeof segmentFormSchema>;
