import type { MuscleGroup } from "./exercise";

export type WorkoutPlan = {
  id: string;
  user_id: string;
  name: string;
  notes: string | null;
  day_of_week: number | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

export type PlanExercise = {
  id: string;
  user_id: string;
  plan_id: string;
  exercise_id: string;
  position: number;
  target_sets: number;
  target_reps_min: number;
  target_reps_max: number;
  rest_seconds: number;
  created_at: string;
  updated_at: string;
};

// Item da ficha com os dados do exercício (join).
export type PlanExerciseWithExercise = PlanExercise & {
  exercise: { name: string; muscle_group: MuscleGroup } | null;
};

export type PlanWithExercises = WorkoutPlan & {
  exercises: PlanExerciseWithExercise[];
};
