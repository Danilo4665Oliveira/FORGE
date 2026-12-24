export type RunningSource = "manual" | "interval";

export type RunningActivity = {
  id: string;
  user_id: string;
  running_workout_id: string | null;
  started_at: string;
  distance_km: number;
  duration_seconds: number;
  source: RunningSource;
  external_provider: string | null;
  external_id: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
};
