import { z } from "zod";
import { MUSCLE_GROUPS } from "@/types/exercise";

const opcional = (max: number) =>
  z.string().trim().max(max).optional().or(z.literal(""));

export const exerciseFormSchema = z.object({
  nome: z
    .string()
    .trim()
    .min(1, "Informe o nome do exercício.")
    .max(120, "O nome deve ter no máximo 120 caracteres."),
  muscleGroup: z.enum(MUSCLE_GROUPS, { message: "Selecione o grupo muscular." }),
  equipment: opcional(80),
  description: opcional(1000),
});

export type ExerciseFormInput = z.infer<typeof exerciseFormSchema>;
