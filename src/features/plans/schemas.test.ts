import { describe, expect, it } from "vitest";
import { addExerciseSchema, planFormSchema } from "./schemas";

describe("planFormSchema", () => {
  it("exige nome", () => {
    expect(planFormSchema.safeParse({ nome: "  " }).success).toBe(false);
  });
  it("aceita nome e observações", () => {
    expect(planFormSchema.safeParse({ nome: "Treino A", notes: "" }).success).toBe(true);
  });

  it.each([undefined, null, ""])("trata o dia vazio (%s) como sem dia definido", (dayOfWeek) => {
    expect(planFormSchema.parse({ nome: "Treino A", dayOfWeek }).dayOfWeek).toBeNull();
  });

  it.each([["0", 0], ["6", 6], [2, 2]])("aceita o dia %s", (dayOfWeek, expected) => {
    expect(planFormSchema.parse({ nome: "Treino A", dayOfWeek }).dayOfWeek).toBe(expected);
  });

  it.each([-1, 7, 1.5, "domingo", " ", false, ["1"]])("rejeita o dia inválido %s", (dayOfWeek) => {
    expect(planFormSchema.safeParse({ nome: "Treino A", dayOfWeek }).success).toBe(false);
  });
});

describe("addExerciseSchema", () => {
  const base = {
    exerciseId: "11111111-1111-4111-8111-111111111111",
    targetSets: "3",
    repsMin: "8",
    repsMax: "12",
    restSeconds: "90",
  };

  it("converte strings de formulário em números", () => {
    const r = addExerciseSchema.safeParse(base);
    expect(r.success).toBe(true);
    if (r.success) expect(r.data.targetSets).toBe(3);
  });

  it("rejeita exerciseId que não é uuid", () => {
    expect(addExerciseSchema.safeParse({ ...base, exerciseId: "abc" }).success).toBe(false);
  });

  it("rejeita reps máx menor que mín", () => {
    expect(addExerciseSchema.safeParse({ ...base, repsMin: "12", repsMax: "8" }).success).toBe(
      false,
    );
  });

  it("exige ao menos 1 série", () => {
    expect(addExerciseSchema.safeParse({ ...base, targetSets: "0" }).success).toBe(false);
  });

  it.each(["targetSets", "repsMin", "repsMax", "restSeconds"])("rejeita %s vazio ou ausente", (field) => {
    for (const value of ["", " ", null, undefined]) {
      const result = addExerciseSchema.safeParse({ ...base, repsMin: "0", [field]: value });
      expect(result.success).toBe(false);
      if (!result.success) expect(result.error.issues[0]?.path).toEqual([field]);
      if (!result.success) expect(result.error.issues[0]?.message).toBe("Informe um número válido.");
    }
  });

  it("mostra a mensagem em português para texto que não é um número", () => {
    const result = addExerciseSchema.safeParse({ ...base, restSeconds: "abc" });
    expect(result.error?.issues[0]?.message).toBe("Informe um número válido.");
  });

  it("aceita zero explícito para repetições e descanso", () => {
    expect(addExerciseSchema.parse({ ...base, repsMin: "0", repsMax: "0", restSeconds: "0" }))
      .toMatchObject({ repsMin: 0, repsMax: 0, restSeconds: 0 });
  });
});
