import "server-only";
import { createClient } from "@/lib/supabase/server";
import type {
  SessionExerciseWithData,
  SessionWithExercises,
  StrengthSession,
} from "@/types/session";

// Sessão ativa (sem finished_at) do usuário, se houver.
export async function getActiveSession(): Promise<StrengthSession | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("strength_sessions")
    .select("*")
    .is("finished_at", null)
    .order("started_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) throw error;
  return (data as StrengthSession | null) ?? null;
}

// Sessão com exercícios (em ordem) e as séries de cada um.
export async function getSession(id: string): Promise<SessionWithExercises | null> {
  const supabase = await createClient();

  const { data: session, error: sErr } = await supabase
    .from("strength_sessions")
    .select("*, plan:workout_plans(name, day_of_week)")
    .eq("id", id)
    .single();
  if (sErr) {
    if (sErr.code === "PGRST116") return null;
    throw sErr;
  }

  const { data: itens, error: iErr } = await supabase
    .from("session_exercises")
    .select("*, exercise:exercises(name, muscle_group), sets(*)")
    .eq("session_id", id)
    .order("position", { ascending: true });
  if (iErr) throw iErr;

  const exercises = ((itens ?? []) as SessionExerciseWithData[]).map((se) => ({
    ...se,
    sets: [...(se.sets ?? [])].sort((a, b) => a.set_number - b.set_number),
  }));

  return { ...(session as Omit<SessionWithExercises, "exercises">), exercises };
}
