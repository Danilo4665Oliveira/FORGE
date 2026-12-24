import { z } from "zod";

export const runFormSchema = z
  .object({
    distanceKm: z.coerce
      .number({ message: "Informe a distância." })
      .positive("A distância deve ser maior que zero.")
      .max(1000),
    durationMin: z.coerce.number().int().min(0).max(1440),
    durationSec: z.coerce.number().int().min(0).max(59),
    startedAt: z.string().min(1, "Informe a data e hora."),
    notes: z.string().trim().max(1000).optional().or(z.literal("")),
  })
  .refine((d) => d.durationMin * 60 + d.durationSec > 0, {
    message: "Informe a duração.",
    path: ["durationMin"],
  });

export type RunFormInput = z.infer<typeof runFormSchema>;
export type RunFormValues = z.input<typeof runFormSchema>;
