import "server-only";
import { createClient } from "@/lib/supabase/server";
import { aggregateByMonth, volumeOfSets, type MonthPoint, type SetLike } from "./compute";

export type Stats = {
  totals: {
    treinos: number;
    volumeTotal: number;
    corridas: number;
    distanciaTotal: number;
  };
  strengthByMonth: MonthPoint[];
  runningByMonth: MonthPoint[];
};

export async function getStats(): Promise<Stats> {
  const supabase = await createClient();

  const [sessoes, corridas] = await Promise.all([
    supabase
      .from("strength_sessions")
      .select("finished_at, session_exercises(sets(weight_kg, reps))")
      .not("finished_at", "is", null),
    supabase.from("running_activities").select("started_at, distance_km, duration_seconds"),
  ]);

  if (sessoes.error) throw sessoes.error;
  if (corridas.error) throw corridas.error;

  type SessionRow = {
    finished_at: string | null;
    session_exercises: { sets: SetLike[] }[];
  };
  type RunRow = { started_at: string; distance_km: number; duration_seconds: number };

  const sessionRows = (sessoes.data ?? []) as SessionRow[];
  const runRows = (corridas.data ?? []) as RunRow[];

  const sessionVolumes = sessionRows.map((s) => {
    const sets = (s.session_exercises ?? []).flatMap((se) => se.sets ?? []);
    return { date: s.finished_at ?? "", value: volumeOfSets(sets) };
  });

  const volumeTotal = sessionVolumes.reduce((a, v) => a + v.value, 0);
  const distanciaTotal = runRows.reduce((a, r) => a + Number(r.distance_km), 0);

  return {
    totals: {
      treinos: sessionRows.length,
      volumeTotal: Math.round(volumeTotal),
      corridas: runRows.length,
      distanciaTotal: Math.round(distanciaTotal * 100) / 100,
    },
    strengthByMonth: aggregateByMonth(sessionVolumes.filter((v) => v.date)),
    runningByMonth: aggregateByMonth(
      runRows.map((r) => ({ date: r.started_at, value: Number(r.distance_km) })),
    ),
  };
}
