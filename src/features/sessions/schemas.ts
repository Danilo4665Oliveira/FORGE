import { z } from "zod";

// Registro de uma série. Carga é opcional (peso corporal → null).
export const logSetSchema = z.object({
  weightKg: z
    .union([z.literal(""), z.coerce.number().min(0).max(9999)])
    .transform((v) => (v === "" ? null : v)),
  reps: z.coerce.number().int().min(0, "Reps inválidas.").max(1000),
});

export type LogSetInput = z.infer<typeof logSetSchema>;
export type LogSetFormValues = z.input<typeof logSetSchema>;
