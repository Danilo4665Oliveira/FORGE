import { describe, expect, it } from "vitest";
import { aggregateByMonth, monthKey, monthLabel, volumeOfSets } from "./compute";

describe("volumeOfSets", () => {
  it("soma carga × reps", () => {
    expect(
      volumeOfSets([
        { weight_kg: 60, reps: 10 },
        { weight_kg: 60, reps: 8 },
      ]),
    ).toBe(1080);
  });
  it("peso corporal (null) conta como 0 de carga", () => {
    expect(volumeOfSets([{ weight_kg: null, reps: 15 }])).toBe(0);
  });
});

describe("monthKey / monthLabel", () => {
  it("usa o fuso de São Paulo", () => {
    expect(monthKey("2026-12-15T12:00:00.000Z")).toBe("2026-12");
    expect(monthLabel("2026-12")).toBe("12/2026");
  });
});

describe("aggregateByMonth", () => {
  it("soma por mês e ordena cronologicamente", () => {
    const r = aggregateByMonth([
      { date: "2026-11-10T12:00:00Z", value: 2 },
      { date: "2026-12-05T12:00:00Z", value: 3 },
      { date: "2026-12-20T12:00:00Z", value: 4 },
    ]);
    expect(r).toEqual([
      { month: "2026-11", label: "11/2026", value: 2 },
      { month: "2026-12", label: "12/2026", value: 7 },
    ]);
  });
});
