import type { MuscleGroup } from "./exercise";

export type StrengthSession = {
  id: string;
  user_id: string;
  plan_id: string | null;
  started_at: string;
  finished_at: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
};

export type SessionExercise = {
  id: string;
  user_id: string;
  session_id: string;
  exercise_id: string;
  position: number;
  created_at: string;
};

export type SetRow = {
  id: string;
  user_id: string;
  session_exercise_id: string;
  set_number: number;
  weight_kg: number | null;
  reps: number;
  completed_at: string;
  rest_seconds_taken: number | null;
  created_at: string;
};

export type SessionExerciseWithData = SessionExercise & {
  exercise: { name: string; muscle_group: MuscleGroup } | null;
  sets: SetRow[];
};

export type SessionWithExercises = StrengthSession & {
  exercises: SessionExerciseWithData[];
};
