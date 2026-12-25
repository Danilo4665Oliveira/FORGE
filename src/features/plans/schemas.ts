import { z } from "zod";

export const dayOfWeekSchema = z
  .union([z.number(), z.string().regex(/^[0-6]$/).transform(Number)])
  .pipe(z.number().int().min(0).max(6))
  .nullish()
  .or(z.literal(""))
  .transform((day) => day === "" ? null : day ?? null);

export const planFormSchema = z.object({
  nome: z
    .string()
    .trim()
    .min(1, "Informe o nome da ficha.")
    .max(120, "O nome deve ter no máximo 120 caracteres."),
  notes: z.string().trim().max(1000).nullish(),
  dayOfWeek: dayOfWeekSchema,
});

function requiredNumber(schema: z.ZodType<number>) {
  return z.preprocess(
    (value) => typeof value === "string" && value.trim() === "" ? undefined : value ?? undefined,
    schema,
  );
}

const targetInteger = z.coerce.number({ error: "Informe um número válido." }).int();

export const exerciseTargetsSchema = z
  .object({
    targetSets: requiredNumber(targetInteger.min(1, "Mínimo 1 série.").max(20)),
    repsMin: requiredNumber(targetInteger.min(0).max(100)),
    repsMax: requiredNumber(targetInteger.min(0).max(100)),
    restSeconds: requiredNumber(targetInteger.min(0).max(1800)),
  })
  .refine((d) => d.repsMax >= d.repsMin, {
    message: "As repetições máximas devem ser ≥ às mínimas.",
    path: ["repsMax"],
  });

export const addExerciseSchema = exerciseTargetsSchema.safeExtend({
  exerciseId: z.string().uuid("Selecione um exercício."),
});

export type PlanFormInput = z.infer<typeof planFormSchema>;
export type PlanFormValues = z.input<typeof planFormSchema>;
export type AddExerciseInput = z.infer<typeof addExerciseSchema>;
// Valores do formulário antes da coerção (campos numéricos entram como texto).
export type AddExerciseFormValues = z.input<typeof addExerciseSchema>;
