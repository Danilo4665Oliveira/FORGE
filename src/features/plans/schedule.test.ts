import { describe, expect, it } from "vitest";
import {
  formatPlanPrescription,
  formatRestTime,
  getTodayDayOfWeek,
  groupPlansByWeekday,
  WEEKDAY_LABELS,
  WEEKDAYS_ORDER,
} from "./schedule";

describe("agenda semanal", () => {
  it("ordena os dias da segunda-feira até o domingo", () => {
    expect(WEEKDAYS_ORDER.map((day) => WEEKDAY_LABELS[day])).toEqual([
      "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado", "Domingo",
    ]);
  });

  it("calcula a virada do dia no fuso de São Paulo", () => {
    expect(getTodayDayOfWeek(new Date("2026-12-28T02:59:59Z"))).toBe(0);
    expect(getTodayDayOfWeek(new Date("2026-12-28T03:00:00Z"))).toBe(1);
  });

  it("preserva a ordem das fichas de um dia e separa as fichas sem dia", () => {
    const monday = { name: "A", day_of_week: 1 };
    const otherMonday = { name: "B", day_of_week: 1 };
    const sunday = { name: "C", day_of_week: 0 };
    const unscheduled = { name: "D", day_of_week: null };
    expect(groupPlansByWeekday([monday, sunday, unscheduled, otherMonday])).toEqual({
      byDay: { 0: [sunday], 1: [monday, otherMonday], 2: [], 3: [], 4: [], 5: [], 6: [] },
      unscheduled: [unscheduled],
    });
  });

  it("fornece uma lista vazia para cada dia quando não há fichas", () => {
    expect(groupPlansByWeekday([])).toEqual({
      byDay: { 0: [], 1: [], 2: [], 3: [], 4: [], 5: [], 6: [] },
      unscheduled: [],
    });
  });
});

describe("prescrição do treino", () => {
  it.each([
    [0, "Sem descanso"], [45, "45s"], [60, "1 min"], [90, "1 min 30s"], [120, "2 min"],
  ])("formata %i segundos de descanso", (seconds, label) => {
    expect(formatRestTime(seconds)).toBe(label);
  });

  it("distingue repetições fixas, faixas e exercícios sem descanso", () => {
    expect(formatPlanPrescription(3, 10, 10, 60)).toBe("3 × 10 · 1 min descanso");
    expect(formatPlanPrescription(3, 8, 12, 90)).toBe("3 × 8–12 · 1 min 30s descanso");
    expect(formatPlanPrescription(2, 15, 15, 0)).toBe("2 × 15 · sem descanso");
  });
});
