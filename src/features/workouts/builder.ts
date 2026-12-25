import type { SegmentKind } from "@/types/workout";

export type IntervalConfig = {
  workSeconds: number;
  restSeconds: number;
  repetitions: number;
  warmupSeconds?: number;
  cooldownSeconds?: number;
};

type Preset = IntervalConfig & { name: string; targetDistanceKm: number };

export const INTERVAL_PRESETS = [
  { name: "3 km · 1 min correndo / 30 s andando", repetitions: 12, workSeconds: 60, restSeconds: 30, targetDistanceKm: 3 },
  { name: "5 km · 2 min correndo / 1 min andando", repetitions: 10, workSeconds: 120, restSeconds: 60, targetDistanceKm: 5 },
  { name: "Iniciante · 1 min correndo / 1 min andando", repetitions: 10, workSeconds: 60, restSeconds: 60, targetDistanceKm: 2.5 },
  { name: "Tiros rápidos · 30 s forte / 30 s leve", repetitions: 12, workSeconds: 30, restSeconds: 30, targetDistanceKm: 2 },
] as const satisfies readonly Preset[];

type BuiltSegment = { kind: SegmentKind; duration_seconds: number; distance_km: null };

export function buildIntervalSegments(config: IntervalConfig): BuiltSegment[] {
  const segments: BuiltSegment[] = [];
  function add(kind: SegmentKind, seconds = 0) {
    if (Number.isInteger(seconds) && seconds > 0) {
      segments.push({ kind, duration_seconds: seconds, distance_km: null });
    }
  }
  add("aquecimento", config.warmupSeconds);
  if (Number.isInteger(config.repetitions)) {
    for (let i = 0; i < config.repetitions; i++) {
      add("trabalho", config.workSeconds);
      add("recuperacao", config.restSeconds);
    }
  }
  add("desaquecimento", config.cooldownSeconds);
  return segments;
}

const targetLine = /(?:^|\r?\n)Meta: (\d+(?:[.,]\d+)?) km$/;

export function extractTargetDistanceKm(notes: string | null): number | null {
  const match = notes?.trim().match(targetLine);
  if (!match) return null;
  const distance = Number(match[1].replace(",", "."));
  return Number.isFinite(distance) && distance > 0 ? distance : null;
}

export function formatTargetDistanceNote(targetDistanceKm: number | null, notes?: string | null): string | null {
  const text = notes?.trim().replace(targetLine, "").trim();
  if (targetDistanceKm == null || !Number.isFinite(targetDistanceKm) || targetDistanceKm <= 0) {
    return text || null;
  }
  return [text, `Meta: ${targetDistanceKm} km`].filter(Boolean).join("\n");
}
