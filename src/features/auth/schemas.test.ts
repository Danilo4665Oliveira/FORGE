import { describe, expect, it } from "vitest";
import { cadastroSchema, loginSchema, redefinirSenhaSchema } from "./schemas";

describe("loginSchema", () => {
  it("normaliza o e-mail (trim + minúsculas)", () => {
    const r = loginSchema.parse({ email: "  Ana@Forge.TEST ", senha: "x" });
    expect(r.email).toBe("ana@forge.test");
  });

  it("rejeita e-mail inválido", () => {
    expect(loginSchema.safeParse({ email: "invalido", senha: "x" }).success).toBe(false);
  });
});

describe("cadastroSchema", () => {
  it("exige senha com no mínimo 8 caracteres", () => {
    const r = cadastroSchema.safeParse({
      email: "a@forge.test",
      senha: "1234567",
      confirmarSenha: "1234567",
    });
    expect(r.success).toBe(false);
  });

  it("rejeita quando as senhas não coincidem", () => {
    const r = cadastroSchema.safeParse({
      email: "a@forge.test",
      senha: "12345678",
      confirmarSenha: "87654321",
    });
    expect(r.success).toBe(false);
  });

  it("aceita um cadastro válido", () => {
    const r = cadastroSchema.safeParse({
      nome: "Ana",
      email: "a@forge.test",
      senha: "12345678",
      confirmarSenha: "12345678",
    });
    expect(r.success).toBe(true);
  });
});

describe("redefinirSenhaSchema", () => {
  it("exige confirmação coincidente", () => {
    expect(
      redefinirSenhaSchema.safeParse({ senha: "12345678", confirmarSenha: "99999999" }).success,
    ).toBe(false);
  });
});
