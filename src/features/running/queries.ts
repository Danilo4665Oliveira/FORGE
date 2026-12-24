import "server-only";
import { createClient } from "@/lib/supabase/server";
import type { RunningActivity } from "@/types/running";

export async function listRuns(): Promise<RunningActivity[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("running_activities")
    .select("*")
    .order("started_at", { ascending: false });
  if (error) throw error;
  return (data ?? []) as RunningActivity[];
}
