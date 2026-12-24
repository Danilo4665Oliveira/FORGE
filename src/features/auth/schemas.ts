import { z } from "zod";

// Política aprovada: senha com no mínimo 8 caracteres.
const senha = z
  .string()
  .min(8, "A senha deve ter pelo menos 8 caracteres.")
  .max(72, "A senha deve ter no máximo 72 caracteres.");

// Limpa (trim + minúsculas) antes de validar o formato, para não rejeitar
// e-mails com espaços acidentais nas bordas.
const email = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(z.email("E-mail inválido."));

export const loginSchema = z.object({
  email,
  senha: z.string().min(1, "Informe a senha."),
});

export const cadastroSchema = z
  .object({
    nome: z
      .string()
      .trim()
      .max(80, "O nome deve ter no máximo 80 caracteres.")
      .optional()
      .or(z.literal("")),
    email,
    senha,
    confirmarSenha: z.string(),
  })
  .refine((d) => d.senha === d.confirmarSenha, {
    message: "As senhas não coincidem.",
    path: ["confirmarSenha"],
  });

export const recuperarSenhaSchema = z.object({ email });

export const redefinirSenhaSchema = z
  .object({
    senha,
    confirmarSenha: z.string(),
  })
  .refine((d) => d.senha === d.confirmarSenha, {
    message: "As senhas não coincidem.",
    path: ["confirmarSenha"],
  });

export type LoginInput = z.infer<typeof loginSchema>;
export type CadastroInput = z.infer<typeof cadastroSchema>;
export type RecuperarSenhaInput = z.infer<typeof recuperarSenhaSchema>;
export type RedefinirSenhaInput = z.infer<typeof redefinirSenhaSchema>;
