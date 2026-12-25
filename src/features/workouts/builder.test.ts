import { describe, expect, it } from "vitest";
import { buildIntervalSegments, extractTargetDistanceKm, formatTargetDistanceNote, INTERVAL_PRESETS } from "./builder";
import { quickIntervalSchema } from "./schemas";

describe("montagem de intervalados", () => {
  it("gera os 24 trechos alternados do treino de 3 km", () => {
    const segments = buildIntervalSegments(INTERVAL_PRESETS[0]);
    expect(segments).toHaveLength(24);
    expect(segments.slice(0, 2)).toEqual([
      { kind: "trabalho", duration_seconds: 60, distance_km: null },
      { kind: "recuperacao", duration_seconds: 30, distance_km: null },
    ]);
    expect(segments.reduce((sum, segment) => sum + segment.duration_seconds, 0)).toBe(1080);
  });

  it("inclui aquecimento e desaquecimento na ordem, quando informados", () => {
    const segments = buildIntervalSegments({
      workSeconds: 40, restSeconds: 20, repetitions: 2, warmupSeconds: 120, cooldownSeconds: 90,
    });
    expect(segments.map((segment) => segment.kind)).toEqual([
      "aquecimento", "trabalho", "recuperacao", "trabalho", "recuperacao", "desaquecimento",
    ]);
    expect(segments.map((segment) => segment.duration_seconds)).toEqual([120, 40, 20, 40, 20, 90]);
  });

  it("não gera trechos vazios", () => {
    expect(buildIntervalSegments({ workSeconds: 0, restSeconds: 0, repetitions: 0 })).toEqual([]);
  });

  it("converte minutos e segundos e aceita os campos opcionais em branco", () => {
    expect(quickIntervalSchema.parse({
      nome: "Treino", targetDistanceKm: "", workMinutes: "1", workSeconds: "10",
      restMinutes: "0", restSeconds: "30", repetitions: "2", intent: "editar",
      warmupMinutes: "", warmupSeconds: "", cooldownMinutes: "", cooldownSeconds: "",
    })).toMatchObject({ workSeconds: 70, restSeconds: 30, repetitions: 2, targetDistanceKm: null, warmupSeconds: 0 });
  });

  it("rejeita fases sem duração e intenções inválidas", () => {
    const form = {
      nome: "Treino", workMinutes: "0", workSeconds: "0", restMinutes: "0", restSeconds: "30",
      repetitions: "2", warmupMinutes: "", warmupSeconds: "", cooldownMinutes: "", cooldownSeconds: "",
    };
    expect(quickIntervalSchema.safeParse({ ...form, intent: "editar" }).success).toBe(false);
    expect(quickIntervalSchema.safeParse({ ...form, workSeconds: "10", intent: "outro" }).success).toBe(false);
  });
});

describe("meta de distância em observações", () => {
  it("grava, atualiza e lê a meta sem apagar o texto", () => {
    expect(formatTargetDistanceNote(3)).toBe("Meta: 3 km");
    const updated = formatTargetDistanceNote(2.5, "Leve água.\nMeta: 3 km");
    expect(updated).toBe("Leve água.\nMeta: 2.5 km");
    expect(extractTargetDistanceKm(updated)).toBe(2.5);
    expect(extractTargetDistanceKm("Meta: 2,5 km")).toBe(2.5);
    expect(formatTargetDistanceNote(null, updated)).toBe("Leve água.");
  });

  it("ignora meta ausente ou inválida", () => {
    expect(extractTargetDistanceKm(null)).toBeNull();
    expect(extractTargetDistanceKm("Meta: 0 km")).toBeNull();
    expect(formatTargetDistanceNote(null)).toBeNull();
  });
});
