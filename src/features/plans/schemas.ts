import { z } from "zod";

export const planFormSchema = z.object({
  nome: z
    .string()
    .trim()
    .min(1, "Informe o nome da ficha.")
    .max(120, "O nome deve ter no máximo 120 caracteres."),
  notes: z.string().trim().max(1000).optional().or(z.literal("")),
});

export const addExerciseSchema = z
  .object({
    exerciseId: z.string().uuid("Selecione um exercício."),
    targetSets: z.coerce.number().int().min(1, "Mínimo 1 série.").max(20),
    repsMin: z.coerce.number().int().min(0).max(100),
    repsMax: z.coerce.number().int().min(0).max(100),
    restSeconds: z.coerce.number().int().min(0).max(1800),
  })
  .refine((d) => d.repsMax >= d.repsMin, {
    message: "As repetições máximas devem ser ≥ às mínimas.",
    path: ["repsMax"],
  });

export type PlanFormInput = z.infer<typeof planFormSchema>;
export type AddExerciseInput = z.infer<typeof addExerciseSchema>;
// Valores do formulário antes da coerção (campos numéricos entram como texto).
export type AddExerciseFormValues = z.input<typeof addExerciseSchema>;
