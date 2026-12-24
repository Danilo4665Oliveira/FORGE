import "server-only";
import { createClient } from "@/lib/supabase/server";
import type { RunningWorkout, RunningWorkoutSegment, WorkoutWithSegments } from "@/types/workout";

export type WorkoutSummary = RunningWorkout & { segment_count: number };

export async function listWorkouts(): Promise<WorkoutSummary[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("running_workouts")
    .select("*, running_workout_segments(count)")
    .order("created_at", { ascending: false });
  if (error) throw error;

  type Row = RunningWorkout & { running_workout_segments: { count: number }[] };
  return ((data ?? []) as Row[]).map((w) => ({
    ...w,
    segment_count: w.running_workout_segments?.[0]?.count ?? 0,
  }));
}

export async function getWorkout(id: string): Promise<WorkoutWithSegments | null> {
  const supabase = await createClient();

  const { data: workout, error: wErr } = await supabase
    .from("running_workouts")
    .select("*")
    .eq("id", id)
    .single();
  if (wErr) {
    if (wErr.code === "PGRST116") return null;
    throw wErr;
  }

  const { data: segs, error: sErr } = await supabase
    .from("running_workout_segments")
    .select("*")
    .eq("workout_id", id)
    .order("position", { ascending: true });
  if (sErr) throw sErr;

  return {
    ...(workout as RunningWorkout),
    segments: (segs ?? []) as RunningWorkoutSegment[],
  };
}
