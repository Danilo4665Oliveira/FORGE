import "server-only";
import { createClient } from "@/lib/supabase/server";
import type { RunningSource } from "@/types/running";
import type { StrengthSession } from "@/types/session";
import type { RunningActivity } from "@/types/running";

export type HistoryItem =
  | {
      kind: "strength";
      id: string;
      date: string;
      exerciseCount: number;
    }
  | {
      kind: "running";
      id: string;
      date: string;
      distanceKm: number;
      durationSeconds: number;
      source: RunningSource;
    };

// Histórico unificado: sessões de musculação finalizadas + corridas,
// em ordem cronológica decrescente. RLS garante o isolamento.
export async function listHistory(): Promise<HistoryItem[]> {
  const supabase = await createClient();

  const [sessoes, corridas] = await Promise.all([
    supabase
      .from("strength_sessions")
      .select("*, session_exercises(count)")
      .not("finished_at", "is", null)
      .order("finished_at", { ascending: false }),
    supabase
      .from("running_activities")
      .select("*")
      .order("started_at", { ascending: false }),
  ]);

  if (sessoes.error) throw sessoes.error;
  if (corridas.error) throw corridas.error;

  type SessionRow = StrengthSession & { session_exercises: { count: number }[] };

  const itensSessao: HistoryItem[] = ((sessoes.data ?? []) as SessionRow[]).map((s) => ({
    kind: "strength",
    id: s.id,
    date: s.finished_at ?? s.started_at,
    exerciseCount: s.session_exercises?.[0]?.count ?? 0,
  }));

  const itensCorrida: HistoryItem[] = ((corridas.data ?? []) as RunningActivity[]).map((c) => ({
    kind: "running",
    id: c.id,
    date: c.started_at,
    distanceKm: c.distance_km,
    durationSeconds: c.duration_seconds,
    source: c.source,
  }));

  return [...itensSessao, ...itensCorrida].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
  );
}
