import { describe, expect, it } from "vitest";
import { exerciseFormSchema } from "./schemas";

describe("exerciseFormSchema", () => {
  it("aceita um exercício válido", () => {
    const r = exerciseFormSchema.safeParse({
      nome: "Supino reto",
      muscleGroup: "Peito",
      equipment: "Barra",
      description: "",
    });
    expect(r.success).toBe(true);
  });

  it("exige nome", () => {
    const r = exerciseFormSchema.safeParse({ nome: "  ", muscleGroup: "Peito" });
    expect(r.success).toBe(false);
  });

  it("rejeita grupo muscular fora da lista", () => {
    const r = exerciseFormSchema.safeParse({ nome: "X", muscleGroup: "Inexistente" });
    expect(r.success).toBe(false);
  });

  it("aceita sem equipamento e sem observações", () => {
    const r = exerciseFormSchema.safeParse({ nome: "Prancha", muscleGroup: "Abdômen" });
    expect(r.success).toBe(true);
  });
});
