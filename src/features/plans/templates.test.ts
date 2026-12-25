import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { exerciseTargetsSchema } from "./schemas";
import { WEEKLY_TEMPLATES } from "./templates";

describe("modelos semanais", () => {
  it("oferece os três modelos com suas respectivas agendas", () => {
    expect(WEEKLY_TEMPLATES.map(({ id, name, days }) => [id, name, days.map((day) => day.dayOfWeek)])).toEqual([
      ["abc-3x", "ABC Clássico (3x/semana)", [1, 3, 5]],
      ["upper-lower-4x", "Upper / Lower (4x/semana)", [1, 2, 4, 5]],
      ["full-body-3x", "Full Body (3x/semana)", [1, 3, 5]],
    ]);
  });

  it("usa apenas exercícios do sistema e metas válidas em todos os dias", () => {
    const seed = readFileSync("supabase/migrations/20261224170308_seed_system_exercises.sql", "utf8");
    const names = new Set(Array.from(seed.matchAll(/\('system', '([^']+)'/g), (match) => match[1]));
    expect(names.size).toBe(16);

    for (const template of WEEKLY_TEMPLATES) {
      for (const day of template.days) {
        expect(day.exercises.length).toBeGreaterThan(0);
        for (const exercise of day.exercises) {
          expect(names.has(exercise.name)).toBe(true);
          expect(exerciseTargetsSchema.safeParse(exercise).success).toBe(true);
        }
      }
    }
  });

  it("prescreve supino inclinado 3 × 10 com 60s no treino ABC de segunda", () => {
    const monday = WEEKLY_TEMPLATES.find((template) => template.id === "abc-3x")?.days[0];
    expect(monday?.dayOfWeek).toBe(1);
    expect(monday?.exercises).toContainEqual({
      name: "Supino inclinado", targetSets: 3, repsMin: 10, repsMax: 10, restSeconds: 60,
    });
  });
});
