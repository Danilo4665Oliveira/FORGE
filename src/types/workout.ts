export const SEGMENT_KINDS = [
  "aquecimento",
  "trabalho",
  "recuperacao",
  "desaquecimento",
] as const;

export type SegmentKind = (typeof SEGMENT_KINDS)[number];

export const SEGMENT_KIND_LABEL: Record<SegmentKind, string> = {
  aquecimento: "Aquecimento",
  trabalho: "Trabalho",
  recuperacao: "Recuperação",
  desaquecimento: "Desaquecimento",
};

export type RunningWorkout = {
  id: string;
  user_id: string;
  name: string;
  notes: string | null;
  created_at: string;
  updated_at: string;
};

export type RunningWorkoutSegment = {
  id: string;
  user_id: string;
  workout_id: string;
  position: number;
  kind: SegmentKind;
  duration_seconds: number | null;
  distance_km: number | null;
  target_pace_seconds_per_km: number | null;
  created_at: string;
};

export type WorkoutWithSegments = RunningWorkout & {
  segments: RunningWorkoutSegment[];
};
