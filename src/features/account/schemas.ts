import { z } from "zod";

export const profileFormSchema = z.object({
  nome: z.string().trim().max(80, "O nome deve ter no máximo 80 caracteres.").nullish(),
});

export type ProfileFormInput = z.infer<typeof profileFormSchema>;
