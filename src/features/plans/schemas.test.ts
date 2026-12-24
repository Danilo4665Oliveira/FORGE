import { describe, expect, it } from "vitest";
import { addExerciseSchema, planFormSchema } from "./schemas";

describe("planFormSchema", () => {
  it("exige nome", () => {
    expect(planFormSchema.safeParse({ nome: "  " }).success).toBe(false);
  });
  it("aceita nome e observações", () => {
    expect(planFormSchema.safeParse({ nome: "Treino A", notes: "" }).success).toBe(true);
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
});
