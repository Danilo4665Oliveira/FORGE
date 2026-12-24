import { describe, expect, it } from "vitest";
import { runFormSchema } from "./schemas";

const base = {
  distanceKm: "5",
  durationMin: "25",
  durationSec: "30",
  startedAt: "2026-12-24T07:00",
  notes: "",
};

describe("runFormSchema", () => {
  it("aceita uma corrida válida e converte números", () => {
    const r = runFormSchema.safeParse(base);
    expect(r.success).toBe(true);
    if (r.success) {
      expect(r.data.distanceKm).toBe(5);
      expect(r.data.durationMin).toBe(25);
    }
  });

  it("rejeita distância zero ou negativa", () => {
    expect(runFormSchema.safeParse({ ...base, distanceKm: "0" }).success).toBe(false);
    expect(runFormSchema.safeParse({ ...base, distanceKm: "-3" }).success).toBe(false);
  });

  it("rejeita duração total zero", () => {
    expect(
      runFormSchema.safeParse({ ...base, durationMin: "0", durationSec: "0" }).success,
    ).toBe(false);
  });

  it("exige data", () => {
    expect(runFormSchema.safeParse({ ...base, startedAt: "" }).success).toBe(false);
  });
});
